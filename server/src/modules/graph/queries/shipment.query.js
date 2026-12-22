/*
=====================================
Shipment
=====================================
*/

export const CREATE_SHIPMENT = `

MERGE (shipment:Shipment {

    shipmentId: $shipmentId

})

ON CREATE SET

    shipment.carrier = $carrier,
    shipment.warehouseCode = $warehouseCode,
    shipment.dispatchDate = $dispatchDate,
    shipment.expectedDelivery = $expectedDelivery,
    shipment.status = $status

ON MATCH SET

    shipment.carrier = coalesce($carrier, shipment.carrier),
    shipment.warehouseCode = coalesce($warehouseCode, shipment.warehouseCode),
    shipment.dispatchDate = coalesce($dispatchDate, shipment.dispatchDate),
    shipment.expectedDelivery = coalesce($expectedDelivery, shipment.expectedDelivery),
    shipment.status = coalesce($status, shipment.status)

RETURN shipment

`;

/*
=====================================
Ensure Shipment Exists
(Used When Only An Invoice References
A Shipment ID, With No Other Details)
=====================================
*/

export const ENSURE_SHIPMENT = `

MERGE (shipment:Shipment {

    shipmentId: $shipmentId

})

RETURN shipment

`;

/*
=====================================
Supplier -> Shipment
=====================================
*/

export const LINK_SUPPLIER_TO_SHIPMENT = `

MATCH (supplier:Supplier {

    name: $supplierName

})

MATCH (shipment:Shipment {

    shipmentId: $shipmentId

})

MERGE (supplier)-[:SHIPPED]->(shipment)

RETURN supplier, shipment

`;

/*
=====================================
Shipment -> Warehouse
=====================================
*/

export const LINK_SHIPMENT_TO_WAREHOUSE = `

MATCH (shipment:Shipment {

    shipmentId: $shipmentId

})

MATCH (warehouse:Warehouse {

    warehouseId: $warehouseId

})

MERGE (shipment)-[:DELIVERED_TO]->(warehouse)

RETURN shipment, warehouse

`;

/*
=====================================
Invoice -> Shipment
=====================================
*/

export const LINK_INVOICE_TO_SHIPMENT = `

MATCH (invoice:Invoice {

    invoiceNumber: $invoiceNumber

})

MATCH (shipment:Shipment {

    shipmentId: $shipmentId

})

MERGE (invoice)-[:SHIPPED_VIA]->(shipment)

RETURN invoice, shipment

`;
