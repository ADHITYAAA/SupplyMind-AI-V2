import graphService from "../graph.service.js";

import {

    CREATE_PURCHASE_ORDER,
    LINK_INVOICE_TO_PURCHASE_ORDER,
    LINK_SUPPLIER_TO_PURCHASE_ORDER

} from "../queries/purchase-order.query.js";

class PurchaseOrderBuilder {

    async build(entities) {

        if (!entities.purchaseOrder) {

            console.log("Purchase Order Not Found");

            return;

        }

        console.log("\n====== PURCHASE ORDER BUILDER ======");
        console.log("PO Number :", entities.purchaseOrder);

        await graphService.execute(

            CREATE_PURCHASE_ORDER,

            {

                poNumber: entities.purchaseOrder

            }

        );

        await graphService.execute(

            LINK_INVOICE_TO_PURCHASE_ORDER,

            {

                invoiceNumber: entities.invoiceNumber,

                poNumber: entities.purchaseOrder

            }

        );

    }

    /*
    =====================================
    Standalone Build

    For A Purchase Order Uploaded As Its
    Own Document (Not Derived From An
    Invoice) — Creates The PO Node And
    Links It Directly To Its Supplier,
    Without Touching Invoice Linking
    (There Is No Invoice Yet)
    =====================================
    */

    async buildStandalone(entities) {

        if (!entities.poNumber) {

            console.log("Purchase Order Not Found");

            return;

        }

        console.log("\n====== PURCHASE ORDER BUILDER (STANDALONE) ======");
        console.log("PO Number :", entities.poNumber);

        await graphService.execute(

            CREATE_PURCHASE_ORDER,

            {

                poNumber: entities.poNumber

            }

        );

        if (entities.supplierName) {

            await graphService.execute(

                LINK_SUPPLIER_TO_PURCHASE_ORDER,

                {

                    supplierName: entities.supplierName,
                    poNumber: entities.poNumber

                }

            );

        }

    }

}

export default new PurchaseOrderBuilder();