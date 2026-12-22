import graphService from "../graph.service.js";

import supplierBuilder from "./supplier.builder.js";
import warehouseBuilder from "./warehouse.builder.js";

import {

    CREATE_SHIPMENT,
    ENSURE_SHIPMENT,
    LINK_SUPPLIER_TO_SHIPMENT,
    LINK_SHIPMENT_TO_WAREHOUSE,
    LINK_INVOICE_TO_SHIPMENT

} from "../queries/shipment.query.js";

class ShipmentBuilder {

    /*
    =====================================
    Build Shipment
    (From A Dedicated Shipment Document)
    =====================================
    */

    async build(entities) {

        if (!entities.shipmentId) {

            console.log("Shipment Not Found");

            return;

        }

        console.log("\n====== SHIPMENT BUILDER ======");

        console.log("Shipment ID :", entities.shipmentId);

        /*
        =====================================
        Create Shipment
        =====================================
        */

        await graphService.execute(

            CREATE_SHIPMENT,

            {

                shipmentId: entities.shipmentId,
                carrier: entities.carrier,
                warehouseCode: entities.warehouseCode,
                dispatchDate: entities.dispatchDate,
                expectedDelivery: entities.expectedDelivery,
                status: entities.status

            }

        );

        /*
        =====================================
        Link Supplier (Source) -> Shipment
        =====================================
        */

        if (entities.source) {

            await supplierBuilder.build({

                supplierName: entities.source

            });

            await graphService.execute(

                LINK_SUPPLIER_TO_SHIPMENT,

                {

                    supplierName: entities.source,
                    shipmentId: entities.shipmentId

                }

            );

        }

        /*
        =====================================
        Link Shipment -> Warehouse (Destination)
        =====================================
        */

        if (entities.destination) {

            await warehouseBuilder.build({

                warehouse: entities.destination

            });

            const warehouseId =
                entities.destination
                    .replace(/\s+/g, "_")
                    .toUpperCase();

            await graphService.execute(

                LINK_SHIPMENT_TO_WAREHOUSE,

                {

                    shipmentId: entities.shipmentId,
                    warehouseId

                }

            );

        }

        console.log("==============================\n");

    }

    /*
    =====================================
    Link From Invoice
    (Invoice References A Shipment ID
    Before The Shipment Document Arrives)
    =====================================
    */

    async linkFromInvoice(entities) {

        if (

            !entities.shipmentId ||
            !entities.invoiceNumber

        ) {

            return;

        }

        console.log("\n====== SHIPMENT LINK (FROM INVOICE) ======");

        console.log("Shipment ID :", entities.shipmentId);

        await graphService.execute(

            ENSURE_SHIPMENT,

            {

                shipmentId: entities.shipmentId

            }

        );

        await graphService.execute(

            LINK_INVOICE_TO_SHIPMENT,

            {

                invoiceNumber: entities.invoiceNumber,
                shipmentId: entities.shipmentId

            }

        );

        console.log("==========================================\n");

    }

}

export default new ShipmentBuilder();
