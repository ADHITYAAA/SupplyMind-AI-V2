import supplierBuilder from "./builders/supplier.builder.js";
import invoiceBuilder from "./builders/invoice.builder.js";
import purchaseOrderBuilder from "./builders/purchase-order.builder.js";
import productBuilder from "./builders/product.builder.js";
import warehouseBuilder from "./builders/warehouse.builder.js";
import rackBuilder from "./builders/rack.builder.js";
import shelfBuilder from "./builders/shelf.builder.js";
import inventoryBuilder from "./builders/inventory.builder.js";
import shipmentBuilder from "./builders/shipment.builder.js";
import documentBuilder from "./builders/document.builder.js";

class GraphBuilder {

    async build(documentType, entities, document = null) {

        console.log("\n==============================");
        console.log("GRAPH BUILDER");
        console.log("Document Type:", documentType);
        console.log("Entities:", entities);
        console.log("==============================\n");

        switch (documentType) {

            case "Invoice":

                console.log("Building Supplier...");
                await supplierBuilder.build(entities);

                console.log("Building Invoice...");
                await invoiceBuilder.build(entities);

                console.log("Building Purchase Order...");
                await purchaseOrderBuilder.build(entities);

                console.log("Building Products...");
                await productBuilder.build(entities);

                console.log("Building Warehouse...");
                await warehouseBuilder.build(entities);

                console.log("Building Rack...");
                await rackBuilder.build(entities);

                console.log("Building Shelf...");
                await shelfBuilder.build(entities);

                /*
                =====================================
                Inventory
                =====================================
                */

                console.log("Building Inventory...");
                await inventoryBuilder.build(entities);

                /*
                =====================================
                Shipment
                (Invoice May Reference A Shipment ID
                Before The Shipment Document Arrives)
                =====================================
                */

                console.log("Linking Shipment...");
                await shipmentBuilder.linkFromInvoice(entities);

                break;

            case "Shipment":

                console.log("Building Shipment...");
                await shipmentBuilder.build(entities);

                break;

            case "Purchase Order":

                console.log("Building Supplier...");
                await supplierBuilder.build(entities);

                console.log("Building Purchase Order (Standalone)...");
                await purchaseOrderBuilder.buildStandalone(entities);

                console.log("Building Products...");
                await productBuilder.build({

                    ...entities,

                    /*
                    The Shared Product Builder Links
                    Products To A PO Via
                    entities.purchaseOrder — Alias The
                    Standalone Extractor's poNumber
                    Field So It Can Be Reused As-Is
                    */

                    purchaseOrder: entities.poNumber

                });

                /*
                =====================================
                Warehouse (Destination)

                A Standalone PO Names A Destination
                Warehouse But — Unlike An Invoice —
                Doesn't Specify A Rack/Shelf, Since
                The Goods Haven't Actually Been
                Received And Shelved Yet. Building
                Just The Warehouse Node Here Was
                Previously Missing Entirely, Which
                Is Why These Warehouses Never
                Showed Up In Warehouse Structure
                Lookups
                =====================================
                */

                console.log("Building Warehouse...");
                await warehouseBuilder.build(entities);

                break;

            case "Supplier Contract":

                console.log("Building Supplier Contract Terms...");
                await supplierBuilder.buildWithContractTerms(entities);

                break;

            default:

                console.log("No Builder Found");

                break;

        }

        /*
        =====================================
        Document Provenance
        (Runs For Every Document Type)
        =====================================
        */

        console.log("Building Document...");
        await documentBuilder.build(documentType, entities, document);

        console.log("\n====================================");
        console.log("GRAPH BUILDER COMPLETED");
        console.log("====================================\n");

    }

}

export default new GraphBuilder();
