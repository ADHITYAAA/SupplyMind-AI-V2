import RegexUtils from "../regex.utils.js";

class ShipmentExtractor {

    /*
    =====================================
    Extract Shipment Information
    =====================================
    */

    async extract(text) {

        const entities = {

            documentType: "Shipment",
            shipmentId: null,
            carrier: null,
            source: null,
            destination: null,
            warehouseCode: null,
            dispatchDate: null,
            expectedDelivery: null,
            status: null

        };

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
        Carrier
        =====================================
        */

        entities.carrier = RegexUtils.find(
            /Carrier\s*:?\s*(.*?)\s+(?:Source|Destination)/i,
            text
        );

        /*
        =====================================
        Source (Supplier)
        =====================================
        */

        entities.source = RegexUtils.find(
            /Source\s*:?\s*(.*?)\s+Destination/i,
            text
        );

        /*
        =====================================
        Destination (Warehouse)
        =====================================
        */

        entities.destination = RegexUtils.find(
            /Destination\s*:?\s*(.*?)\s+Warehouse\s*ID/i,
            text
        );

        /*
        =====================================
        Warehouse Code
        =====================================
        */

        entities.warehouseCode = RegexUtils.find(
            /Warehouse\s*ID\s*:?\s*([A-Z0-9\-\/]+)/i,
            text
        );

        /*
        =====================================
        Dispatch Date
        =====================================
        */

        entities.dispatchDate = RegexUtils.find(
            /Dispatch\s*Date\s*:?\s*([0-9]{2}-[A-Za-z]{3}-[0-9]{4})/i,
            text
        );

        /*
        =====================================
        Expected Delivery
        =====================================
        */

        entities.expectedDelivery = RegexUtils.find(
            /Expected\s*Delivery\s*:?\s*([0-9]{2}-[A-Za-z]{3}-[0-9]{4})/i,
            text
        );

        /*
        =====================================
        Status
        =====================================
        */

        entities.status = RegexUtils.find(
            /Status\s*:?\s*(Pending|In\s*Transit|Delivered|Cancelled)/i,
            text
        );

        /*
        =====================================
        Debug
        =====================================
        */

        console.log("\n========== SHIPMENT ENTITIES ==========");
        console.log(entities);
        console.log("========================================\n");

        return entities;

    }

}

export default new ShipmentExtractor();
