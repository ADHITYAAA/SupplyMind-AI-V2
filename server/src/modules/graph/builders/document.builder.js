import graphService from "../graph.service.js";

import {

    CREATE_DOCUMENT,
    LINK_DOCUMENT_TO_INVOICE,
    LINK_DOCUMENT_TO_SHIPMENT,
    LINK_DOCUMENT_TO_PURCHASE_ORDER,
    LINK_DOCUMENT_TO_SUPPLIER

} from "../queries/document.query.js";

class DocumentBuilder {

    /*
    =====================================
    Build Document Node
    And Link It To Whatever Business
    Entity It Produced
    =====================================
    */

    async build(documentType, entities, document) {

        if (!document || !document._id) {

            console.log("No Source Document — Skipping Document Graph");

            return;

        }

        console.log("\n====== DOCUMENT BUILDER ======");

        console.log("Document :", document.originalFileName);

        /*
        =====================================
        Create Document Node
        =====================================
        */

        await graphService.execute(

            CREATE_DOCUMENT,

            {

                documentId: document._id.toString(),
                originalFileName: document.originalFileName,
                documentType: document.documentType,
                uploadedBy:
                    document.uploadedBy ?
                        document.uploadedBy.toString() :
                        null,
                uploadedAt:
                    document.createdAt ?
                        document.createdAt.toISOString() :
                        null

            }

        );

        /*
        =====================================
        Link To Generated Entity
        =====================================
        */

        switch (documentType) {

            case "Invoice":

                if (entities.invoiceNumber) {

                    await graphService.execute(

                        LINK_DOCUMENT_TO_INVOICE,

                        {

                            documentId: document._id.toString(),
                            invoiceNumber: entities.invoiceNumber

                        }

                    );

                }

                break;

            case "Shipment":

                if (entities.shipmentId) {

                    await graphService.execute(

                        LINK_DOCUMENT_TO_SHIPMENT,

                        {

                            documentId: document._id.toString(),
                            shipmentId: entities.shipmentId

                        }

                    );

                }

                break;

            case "Purchase Order":

                if (entities.poNumber) {

                    await graphService.execute(

                        LINK_DOCUMENT_TO_PURCHASE_ORDER,

                        {

                            documentId: document._id.toString(),
                            poNumber: entities.poNumber

                        }

                    );

                }

                break;

            case "Supplier Contract":

                if (entities.supplierName) {

                    await graphService.execute(

                        LINK_DOCUMENT_TO_SUPPLIER,

                        {

                            documentId: document._id.toString(),
                            supplierName: entities.supplierName

                        }

                    );

                }

                break;

            default:

                console.log(

                    "No Document Link Rule For Type :",
                    documentType

                );

                break;

        }

        console.log("==============================\n");

    }

}

export default new DocumentBuilder();
