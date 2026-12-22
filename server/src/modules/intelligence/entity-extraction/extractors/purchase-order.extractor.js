import RegexUtils from "../regex.utils.js";

/*
=====================================
Purchase Order Extractor

Expected Document Format (Label-Value
Pairs, Same Style As Invoice/Shipment):

PO Number              PO-XXXX
Supplier               <name>
Warehouse              <name>
Order Date             DD-MMM-YYYY
Expected Delivery Date DD-MMM-YYYY

Products
Product ID   Product Name   Qty   Unit Price
PRD-XXXX     ...            ##    ##
=====================================
*/

class PurchaseOrderExtractor {

    async extract(text) {

        const entities = {

            documentType: "Purchase Order",

            poNumber: null,

            supplierName: null,

            warehouse: null,

            orderDate: null,

            expectedDeliveryDate: null,

            products: [],

            rawText: text

        };

        /*
        =====================================
        PO Number
        =====================================
        */

        entities.poNumber = RegexUtils.find(

            /PO\s*Number\s*:?\s*([A-Z0-9\-\/]+)/i,

            text

        );

        /*
        =====================================
        Supplier
        =====================================
        */

        entities.supplierName = RegexUtils.find(

            /Supplier\s*:?\s*(.*?)\s+(?:Warehouse|Order\s*Date|Expected|Products|Total)/i,

            text

        );

        /*
        =====================================
        Warehouse
        =====================================
        */

        entities.warehouse = RegexUtils.find(

            /Warehouse\s*:?\s*(.*?)\s+(?:Order\s*Date|Expected|Products|Total)/i,

            text

        );

        /*
        =====================================
        Order Date
        =====================================
        */

        entities.orderDate = RegexUtils.find(

            /Order\s*Date\s*:?\s*([0-9]{1,2}-[A-Za-z]{3}-[0-9]{4})/i,

            text

        );

        /*
        =====================================
        Expected Delivery Date
        =====================================
        */

        entities.expectedDeliveryDate = RegexUtils.find(

            /Expected\s*Delivery\s*Date\s*:?\s*([0-9]{1,2}-[A-Za-z]{3}-[0-9]{4})/i,

            text

        );

        /*
        =====================================
        Products
        (Same Table Pattern As The Invoice
        Extractor, So A PO's Product Table
        Parses The Same Way)
        =====================================
        */

        const productRegex =
            /(PRD-\d+)\s+(.+?)\s+(\d+)\s+(\d+)/g;

        let match;

        while (

            (match = productRegex.exec(text)) !== null

        ) {

            entities.products.push({

                productId: match[1],

                productName: match[2].trim(),

                quantity: Number(match[3]),

                unitPrice: Number(match[4])

            });

        }

        return entities;

    }

}

export default new PurchaseOrderExtractor();
