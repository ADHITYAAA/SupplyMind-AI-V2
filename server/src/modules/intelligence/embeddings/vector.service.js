import { randomUUID } from "crypto";

import {

    getVectorClient,
    ensureCollection,
    COLLECTION_NAME

} from "../../../config/vectorDB.js";

import embeddingService from "./embedding.service.js";

class VectorService {

    /*
    =====================================
    Upsert A Document's Embedded Chunks
    Into Qdrant

    Existing Points For This Document
    Are Deleted First So Re-Processing
    A Document Doesn't Create Duplicates
    =====================================
    */

    async upsertChunks(document, chunks) {

        if (!chunks || chunks.length === 0) {

            console.log("No Chunks To Index");

            return;

        }

        await ensureCollection();

        const client = getVectorClient();

        const documentId = document._id.toString();

        console.log("\n====== VECTOR SERVICE ======");

        console.log("Indexing Document :", documentId);

        console.log("Chunks :", chunks.length);

        /*
        =====================================
        Remove Any Previous Points
        For This Document
        =====================================
        */

        await client.delete(COLLECTION_NAME, {

            wait: true,

            filter: {

                must: [

                    {

                        key: "documentId",
                        match: { value: documentId }

                    }

                ]

            }

        });

        /*
        =====================================
        Upsert New Points
        =====================================
        */

        const points = chunks.map((chunk) => ({

            id: randomUUID(),

            vector: chunk.embedding,

            payload: {

                documentId,
                documentType: document.documentType,
                originalFileName: document.originalFileName,
                chunkIndex: chunk.chunkIndex,
                text: chunk.text

            }

        }));

        await client.upsert(COLLECTION_NAME, {

            wait: true,
            points

        });

        console.log("Indexed Successfully");

        console.log("==============================\n");

    }

    /*
    =====================================
    Remove All Points For A Document
    =====================================
    */

    async deleteDocument(documentId) {

        await ensureCollection();

        const client = getVectorClient();

        await client.delete(COLLECTION_NAME, {

            wait: true,

            filter: {

                must: [

                    {

                        key: "documentId",
                        match: { value: documentId.toString() }

                    }

                ]

            }

        });

    }

    /*
    =====================================
    Semantic Search

    documentType (Optional) Scopes The
    Search To One Document Type
    =====================================
    */

    async search(queryText, { limit = 5, documentType = null } = {}) {

        await ensureCollection();

        const client = getVectorClient();

        const queryVector =
            await embeddingService.embedQuery(queryText);

        const filter =
            documentType ?

                {

                    must: [

                        {

                            key: "documentType",
                            match: { value: documentType }

                        }

                    ]

                } :

                undefined;

        const result = await client.query(

            COLLECTION_NAME,

            {

                query: queryVector,
                limit,
                filter,
                with_payload: true

            }

        );

        return result.points.map((point) => ({

            score: point.score,
            documentId: point.payload.documentId,
            documentType: point.payload.documentType,
            originalFileName: point.payload.originalFileName,
            chunkIndex: point.payload.chunkIndex,
            text: point.payload.text

        }));

    }

}

export default new VectorService();
