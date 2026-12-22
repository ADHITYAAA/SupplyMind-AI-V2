import RegexUtils from "../regex.utils.js";

class InvoiceExtractor {

    /*
    =====================================
    Extract Invoice Information
    =====================================
    */

    async extract(text) {

        const entities = {

            documentType: "Invoice",

            invoiceNumber: null,

            supplierName: null,

            purchaseOrder: null,

            warehouse: null,

            rack: null,

            shelf: null,

            shipmentId: null,

            invoiceDate: null,

            dueDate: null,

            totalAmount: null,

            products: [],

            /*
            =====================================
            Inventory Extraction
            =====================================
            */

            inventory: {

                totalItems: 0,

                totalQuantity: 0,

                uniqueProducts: 0,

                lowStockProducts: [],

                duplicateProducts: [],

                productMap: {}

            }

        };

        /*
        =====================================
        Invoice Number
        =====================================
        */

        entities.invoiceNumber = RegexUtils.find(

            /Invoice\s+Number\s*:?\s*([A-Z0-9\-\/]+)/i,

            text

        );

        /*
        =====================================
        Supplier Name
        =====================================
        */

        entities.supplierName = RegexUtils.find(

            /Supplier\s*:?\s*(.*?)\s+(?:Warehouse|Rack|Shelf|Invoice\s*Date|Purchase\s*Order|Shipment|Total)/i,

            text

        );

        /*
        =====================================
        Purchase Order
        =====================================
        */

        entities.purchaseOrder = RegexUtils.find(

            /(?:PO\s*Number|Purchase\s*Order(?:\s*Number)?)\s*:?\s*([A-Z0-9\-\/]+)/i,

            text

        );

        /*
        =====================================
        Warehouse
        =====================================
        */

        entities.warehouse = RegexUtils.find(

            /Warehouse\s*:?\s*(.*?)\s+Rack/i,

            text

        );

        /*
        =====================================
        Rack
        =====================================
        */

        entities.rack = RegexUtils.find(

            /Rack\s*:?\s*(.*?)\s+Shelf/i,

            text

        );

        /*
        =====================================
        Shelf
        =====================================
        */

        entities.shelf = RegexUtils.find(

            /Shelf\s*:?\s*(.*?)\s+Shipment/i,

            text

        );

        /*
        =====================================
        Shipment ID
        =====================================
        */

        entities.shipmentId = RegexUtils.find(

            /Shipment\s*ID\s*:?\s*([A-Z0-9\-\/]+)/i,

            text

        );

        /*
        =====================================
        Invoice Date
        =====================================
        */

        entities.invoiceDate = RegexUtils.find(

            /Invoice\s*Date\s*:?\s*([0-9]{2}-[A-Za-z]{3}-[0-9]{4})/i,

            text

        );

        /*
        =====================================
        Due Date
        =====================================
        */

        entities.dueDate = RegexUtils.find(

            /Due\s*Date\s*:?\s*([0-9]{2}-[A-Za-z]{3}-[0-9]{4})/i,

            text

        );

        /*
        =====================================
        Total Amount
        =====================================
        */

        const totals = [

            ...text.matchAll(

                /Total[^0-9]*([\d,]+\.\d{2}|[\d,]+)/gi

            )

        ];

        if (totals.length > 0) {

            /*
            =====================================
            The Regex Match Is Raw Text Like
            "19,050" — Strip The Thousands
            Comma And Convert To A Real Number
            So Every Downstream Consumer (Mongo
            Schema Casting, Arithmetic In The
            Document-Sync Service, Etc.) Gets
            An Actual Number, Not A String That
            Happens To Look Like One
            =====================================
            */

            entities.totalAmount =

                parseFloat(

                    totals[totals.length - 1][1]

                        .replace(/,/g, "")

                );

        }
                /*
        =====================================
        Extract Products
        =====================================
        */

        const productRegex =
            /(PRD-\d+)\s+(.+?)\s+(\d+)\s+(\d+)/g;

        let match;

        while (
            (match = productRegex.exec(text)) !== null
        ) {

            const product = {

                productId: match[1],

                productName: match[2].trim(),

                quantity: Number(match[3]),

                unitPrice: Number(match[4])

            };

            entities.products.push(product);

            /*
            =====================================
            Inventory Mapping
            =====================================
            */

            if (
                !entities.inventory.productMap[
                    product.productId
                ]
            ) {

                entities.inventory.productMap[
                    product.productId
                ] = {

                    productId: product.productId,

                    productName: product.productName,

                    quantity: 0,

                    occurrences: 0,

                    unitPrice: product.unitPrice

                };

            }

            entities.inventory.productMap[
                product.productId
            ].quantity += product.quantity;

            entities.inventory.productMap[
                product.productId
            ].occurrences++;

        }

        /*
        =====================================
        Build Inventory Statistics
        =====================================
        */

        const inventoryProducts = Object.values(

            entities.inventory.productMap

        );

        entities.inventory.uniqueProducts =
            inventoryProducts.length;

        entities.inventory.totalItems =
            inventoryProducts.length;

        entities.inventory.totalQuantity =
            inventoryProducts.reduce(

                (sum, product) =>

                    sum + product.quantity,

                0

            );

        /*
        =====================================
        Duplicate Products
        =====================================
        */

        for (const product of inventoryProducts) {

            if (product.occurrences > 1) {

                entities.inventory.duplicateProducts.push({

                    productId: product.productId,

                    productName: product.productName,

                    quantity: product.quantity,

                    occurrences: product.occurrences

                });

            }

        }
                /*
        =====================================
        Low Stock Detection
        =====================================
        */

        const LOW_STOCK_THRESHOLD = 10;

        for (const product of inventoryProducts) {

            if (product.quantity <= LOW_STOCK_THRESHOLD) {

                entities.inventory.lowStockProducts.push({

                    productId: product.productId,

                    productName: product.productName,

                    quantity: product.quantity,

                    unitPrice: product.unitPrice

                });

            }

        }

        /*
        =====================================
        Convert Inventory Map to Array
        =====================================
        */

        entities.inventory.products = inventoryProducts;

        delete entities.inventory.productMap;

        /*
        =====================================
        Attach Inventory Data To Products
        (Required By Graph Inventory Builder)
        =====================================
        */

        for (const item of entities.products) {

            const aggregate =
                inventoryProducts.find(
                    (product) =>
                        product.productId === item.productId
                );

            if (!aggregate) {

                continue;

            }

            item.inventoryId = `INV-${item.productId}`;
            item.currentStock = aggregate.quantity;
            item.availableStock = aggregate.quantity;
            item.reservedStock = 0;
            item.damagedStock = 0;
            item.reorderLevel = LOW_STOCK_THRESHOLD;
            item.batchNumber = null;
            item.expiryDate = null;

        }

        /*
        =====================================
        Inventory Summary
        =====================================
        */

        entities.inventory.summary = {

            totalItems: entities.inventory.totalItems,

            uniqueProducts: entities.inventory.uniqueProducts,

            totalQuantity: entities.inventory.totalQuantity,

            duplicateProductCount:
                entities.inventory.duplicateProducts.length,

            lowStockProductCount:
                entities.inventory.lowStockProducts.length

        };

        /*
        =====================================
        Inventory Value
        =====================================
        */

        entities.inventory.totalInventoryValue =
            inventoryProducts.reduce(

                (sum, product) =>

                    sum +
                    (
                        Number(product.quantity) *
                        Number(product.unitPrice)
                    ),

                0

            );

        /*
        =====================================
        Sort Products by Quantity
        =====================================
        */

        entities.inventory.products.sort(

            (a, b) => b.quantity - a.quantity

        );
                /*
        =====================================
        Debug
        =====================================
        */

        console.log("\n========== INVOICE ENTITIES ==========");
        console.log(entities);

        console.log("\n========== INVENTORY SUMMARY ==========");
        console.log({
            totalItems: entities.inventory.totalItems,
            uniqueProducts: entities.inventory.uniqueProducts,
            totalQuantity: entities.inventory.totalQuantity,
            totalInventoryValue:
                entities.inventory.totalInventoryValue,
            duplicateProducts:
                entities.inventory.duplicateProducts.length,
            lowStockProducts:
                entities.inventory.lowStockProducts.length
        });

        console.log(
            "======================================\n"
        );

        return entities;

    }

}

export default new InvoiceExtractor();