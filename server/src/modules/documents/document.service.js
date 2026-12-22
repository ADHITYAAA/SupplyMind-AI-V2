import path from "path";
import crypto from "crypto";
import fs from "fs/promises";

import documentRepository from "./document.repository.js";
import documentProcessingService from "../document-processing/document-processing.service.js";
import entityExtractionService from "../intelligence/entity-extraction/entity-extraction.service.js";
import embeddingService from "../intelligence/embeddings/embedding.service.js";
import vectorService from "../intelligence/embeddings/vector.service.js";
import notificationService from "../notifications/notification.service.js";
import documentSyncService from "./document-sync.service.js";
import graphBuilder from "../graph/graph.builder.js";
import graphService from "../graph/graph.service.js";
import { DELETE_DOCUMENT_NODE } from "../graph/queries/document.query.js";

import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS, USER_ROLES } from "../../common/constants/index.js";

class DocumentService {

    /*
    =====================================
    Upload Document
    =====================================
    */

    async uploadDocument(file, body, userId) {

        if (!file) {

            throw new ApiError(

                HTTP_STATUS.BAD_REQUEST,

                "Please upload a document."

            );

        }

        /*
        =====================================
        Duplicate Detection

        Hash The File's Actual Content
        (Not Just Its Name) Before Running
        Any Of The Expensive Pipeline Steps.
        If An Identical File Already Exists,
        Reject Immediately And Clean Up The
        Just-Saved Disk File
        =====================================
        */

        const fileBuffer = await fs.readFile(file.path);

        const fileHash =

            crypto
                .createHash("sha256")
                .update(fileBuffer)
                .digest("hex");

        const existingDocument =
            await documentRepository.findByFileHash(fileHash);

        if (existingDocument) {

            await fs.unlink(file.path).catch(() => {});

            const uploaderName =
                existingDocument.uploadedBy?.fullName || "someone";

            const uploadedDate =
                new Date(existingDocument.createdAt)
                    .toLocaleDateString();

            throw new ApiError(

                HTTP_STATUS.BAD_REQUEST,

                `This document was already uploaded by ${uploaderName} ` +
                `on ${uploadedDate} (${existingDocument.originalFileName}). ` +
                "View it in Documents instead of re-uploading."

            );

        }

        /*
        =====================================
        Create Document Record
        =====================================
        */

        const documentData = {

            originalFileName: file.originalname,

            storedFileName: file.filename,

            storagePath: file.path,

            mimeType: file.mimetype,

            fileExtension: path.extname(

                file.originalname

            ),

            fileSize: file.size,

            fileHash,

            documentType:

                body.documentType || "Other",

            uploadedBy: userId

        };

        const document =

            await documentRepository.create(

                documentData

            );

        /*
        =====================================
        Start Processing
        =====================================
        */

        await documentRepository.update(

            document._id,

            {

                uploadStatus: "Processing"

            }

        );

        /*
        =====================================
        Parse Uploaded Document
        =====================================
        */

        const processingResult =

            await documentProcessingService.processDocument(

                document

            );

        /*
        =====================================
        Extract Business Entities
        =====================================
        */

        let extractedEntities = {};

        let isGraphProcessed = false;

        let chunks = [];

        let isEmbedded = false;

        let isVectorIndexed = false;

        if (

            processingResult.success &&

            processingResult.extractedText

        ) {

            extractedEntities =

                await entityExtractionService.extract(

                    document.documentType,

                    processingResult.extractedText

                );

            /*
            =====================================
            Debug Graph Builder
            =====================================
            */

            console.log("\n====================================");
            console.log("DOCUMENT SERVICE");
            console.log("Calling Graph Builder...");
            console.log("Document Type :", document.documentType);
            console.log("Entities :", extractedEntities);
            console.log("====================================\n");

            try {

                await graphBuilder.build(

                    document.documentType,

                    extractedEntities,

                    document

                );

                isGraphProcessed = true;

                console.log("\n====================================");
                console.log("GRAPH BUILDER COMPLETED");
                console.log("====================================\n");

            }

            catch (error) {

                console.log("\n====================================");
                console.log("GRAPH BUILDER FAILED");
                console.log("====================================");
                console.error(error);
                console.log("====================================\n");

            }

            /*
            =====================================
            Sync Into Operational Database

            This Is What Makes The Upload Show
            Up On The Dashboard And CRUD Pages,
            Not Just In The Knowledge Graph
            =====================================
            */

            try {

                await documentSyncService.sync(

                    document.documentType,

                    extractedEntities,

                    userId

                );

            }

            catch (error) {

                console.log("\n====================================");
                console.log("DATABASE SYNC FAILED");
                console.log("====================================");
                console.error(error);
                console.log("====================================\n");

            }

            /*
            =====================================
            Multi-Type Document Detection

            A Single File Can Contain Both An
            Invoice And A Shipment Note (Or
            Similar Pairs). If The Same Text
            Also Matches A Second Type's Own
            Distinguishing Fields, Process
            That Type Too — Its Own Graph
            Nodes And Database Records, Same
            As If It Had Been Uploaded
            Separately
            =====================================
            */

            try {

                const secondary =

                    await entityExtractionService.detectSecondary(

                        document.documentType,

                        processingResult.extractedText

                    );

                if (secondary) {

                    console.log(

                        "\nSecond Document Type Detected On The " +
                        "Same Page :",
                        secondary.secondaryType

                    );

                    extractedEntities._secondaryDocument = {

                        documentType: secondary.secondaryType,
                        entities: secondary.secondaryEntities

                    };

                    try {

                        await graphBuilder.build(

                            secondary.secondaryType,

                            secondary.secondaryEntities,

                            document

                        );

                    }

                    catch (error) {

                        console.error(

                            "Secondary Graph Build Failed:",
                            error.message

                        );

                    }

                    try {

                        await documentSyncService.sync(

                            secondary.secondaryType,

                            secondary.secondaryEntities,

                            userId

                        );

                    }

                    catch (error) {

                        console.error(

                            "Secondary Database Sync Failed:",
                            error.message

                        );

                    }

                }

            }

            catch (error) {

                console.error(

                    "Secondary Type Detection Failed:",
                    error.message

                );

            }

            /*
            =====================================
            Generate Embeddings
            =====================================
            */

            try {

                chunks =

                    await embeddingService.embedDocument(

                        processingResult.extractedText

                    );

                isEmbedded = chunks.length > 0;

                console.log("\n====================================");
                console.log("EMBEDDING GENERATION COMPLETED");
                console.log("Chunks Embedded :", chunks.length);
                console.log("====================================\n");

            }

            catch (error) {

                console.log("\n====================================");
                console.log("EMBEDDING GENERATION FAILED");
                console.log("====================================");
                console.error(error);
                console.log("====================================\n");

            }

            /*
            =====================================
            Index Chunks In Qdrant
            =====================================
            */

            if (isEmbedded) {

                try {

                    await vectorService.upsertChunks(

                        document,

                        chunks

                    );

                    isVectorIndexed = true;

                    console.log("\n====================================");
                    console.log("VECTOR INDEXING COMPLETED");
                    console.log("====================================\n");

                }

                catch (error) {

                    console.log("\n====================================");
                    console.log("VECTOR INDEXING FAILED");
                    console.log("====================================");
                    console.error(error);
                    console.log("====================================\n");

                }

            }

        }

        /*
        =====================================
        Save Processing Result
        =====================================
        */

        let processedDocument;

        if (processingResult.success) {

            processedDocument =
                await documentRepository.update(

                    document._id,

                    {

                        uploadStatus: "Processed",

                        extractedText:

                            processingResult.extractedText,

                        extractedEntities,

                        parserUsed:

                            processingResult.parser,

                        processingMetadata:

                            processingResult.metadata,

                        isParsed: true,

                        isGraphProcessed,

                        chunks,

                        isEmbedded,

                        isVectorIndexed

                    }

                );

        }

        else {

            /*
            =====================================
            Processing Failed
            =====================================
            */

            processedDocument =
                await documentRepository.update(

                    document._id,

                    {

                        uploadStatus: "Failed"

                    }

                );

        }

        /*
        =====================================
        Notify Uploader
        =====================================
        */

        try {

            await notificationService.notify(

                userId,

                {

                    type: "Document Processed",

                    title:
                        processingResult.success ?
                            "Document Processed" :
                            "Document Processing Failed",

                    message:
                        processingResult.success ?
                            `${document.originalFileName} has been ` +
                            "processed and is ready to query." :
                            `${document.originalFileName} could not ` +
                            "be processed. Please check the file and " +
                            "try again.",

                    relatedEntityType: "Document",
                    relatedEntityId: document._id

                }

            );

        }

        catch (error) {

            console.error(

                "Failed To Send Document Processed Notification:",
                error.message

            );

        }

        /*
        =====================================
        Broadcast To The Team

        Every Document Is Shared Company
        Knowledge The Moment It's Processed —
        Admin And The 3 Manager Roles Should
        Know Regardless Of Whether New
        Business Records Were Created
        =====================================
        */

        try {

            console.log(

                "Broadcasting Document Uploaded Notification To " +
                "Admin / Supply Chain Manager / Procurement Officer / " +
                "Warehouse Manager..."

            );

            const broadcastResult =
                await notificationService.notifyRoles(

                    [

                        USER_ROLES.ADMIN,
                        USER_ROLES.SUPPLY_CHAIN_MANAGER,
                        USER_ROLES.PROCUREMENT_OFFICER,
                        USER_ROLES.WAREHOUSE_MANAGER

                    ],

                    {

                        type: "Document Uploaded",

                        title: "New Document Uploaded",

                        message:
                            `${document.originalFileName} ` +
                            `(${document.documentType}) was added to ` +
                            "the company knowledge base.",

                        relatedEntityType: "Document",
                        relatedEntityId: document._id

                    },

                    userId

                );

            console.log(

                "Broadcast Sent To",
                broadcastResult.length,
                "Recipient(s)"

            );

        }

        catch (error) {

            console.error(

                "Failed To Broadcast Document Uploaded Notification:",
                error.message

            );

        }

        return processedDocument;

    }

    /*
    =====================================
    Get Document By ID
    =====================================
    */

    async findDocumentById(documentId) {

        const document =

            await documentRepository.findById(

                documentId

            );

        if (!document) {

            throw new ApiError(

                HTTP_STATUS.NOT_FOUND,

                "Document not found."

            );

        }

        return document;

    }

    /*
    =====================================
    Get All Documents
    =====================================
    */

    async findAllDocuments(query) {

        const page =

            Number(query.page) || 1;

        const limit =

            Number(query.limit) || 10;

        const filters = {

            documentType:

                query.documentType,

            uploadStatus:

                query.uploadStatus,

            uploadedBy:

                query.uploadedBy,

            fileExtension:

                query.fileExtension ?
                    query.fileExtension.split(",") :
                    undefined,

            excludeFileExtensions:

                query.excludeFileExtensions ?
                    query.excludeFileExtensions.split(",") :
                    undefined,

            dateFrom:

                query.dateFrom,

            dateTo:

                query.dateTo

        };

        return await documentRepository.findAll(

            filters,

            page,

            limit

        );

    }

    /*
    =====================================
    Update Document
    =====================================
    */

    async updateDocument(

        documentId,

        documentData

    ) {

        const existingDocument =

            await documentRepository.findById(

                documentId

            );

        if (!existingDocument) {

            throw new ApiError(

                HTTP_STATUS.NOT_FOUND,

                "Document not found."

            );

        }

        return await documentRepository.update(

            documentId,

            documentData

        );

    }

    /*
    =====================================
    Delete Document
    =====================================
    */

    async deleteDocument(documentId) {

        const existingDocument =

            await documentRepository.findById(

                documentId

            );

        if (!existingDocument) {

            throw new ApiError(

                HTTP_STATUS.NOT_FOUND,

                "Document not found."

            );

        }

        /*
        =====================================
        Clean Up Vector Index
        =====================================
        */

        try {

            await vectorService.deleteDocument(

                documentId

            );

        }

        catch (error) {

            console.error(

                "Failed To Remove Vector Index For Document:",
                error.message

            );

        }

        /*
        =====================================
        Clean Up Graph Document Node

        Only Removes The Document Node
        Itself (And Its Own Relationships)
        — Never The Supplier/Product/
        Invoice/Shipment Nodes It Points
        To, Since Those May Be Shared By
        Other Documents Still In The
        System. This Prevents Deleting
        One Document From Silently
        Breaking Another Document's Graph
        =====================================
        */

        try {

            await graphService.execute(

                DELETE_DOCUMENT_NODE,

                {

                    documentId: documentId.toString()

                }

            );

            console.log(

                "Graph Document Node Removed :",
                documentId

            );

        }

        catch (error) {

            console.error(

                "Failed To Remove Graph Document Node:",
                error.message

            );

        }

        return await documentRepository.delete(

            documentId

        );

    }

}

export default new DocumentService();