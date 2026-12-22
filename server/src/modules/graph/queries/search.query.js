/*
=====================================
Supplier Network
=====================================
*/

export const GET_SUPPLIER_NETWORK = `

MATCH (supplier:Supplier { name: $supplierName })

OPTIONAL MATCH (supplier)-[:ISSUED]->(invoice:Invoice)
OPTIONAL MATCH (invoice)-[:REFERS_TO]->(purchaseOrder:PurchaseOrder)
OPTIONAL MATCH (purchaseOrder)-[:CONTAINS]->(product:Product)
OPTIONAL MATCH (supplier)-[:SHIPPED]->(shipment:Shipment)

OPTIONAL MATCH (supplier)-[:SUPPLIES]->(directPO:PurchaseOrder)
OPTIONAL MATCH (directPO)-[:CONTAINS]->(directProduct:Product)

RETURN

    supplier,
    collect(DISTINCT invoice) AS invoices,
    collect(DISTINCT purchaseOrder) AS purchaseOrders,
    collect(DISTINCT product) AS products,
    collect(DISTINCT shipment) AS shipments,
    collect(DISTINCT directPO) AS directPurchaseOrders,
    collect(DISTINCT directProduct) AS directProducts

`;

/*
=====================================
Product Trace
(Full Supply Chain Path For One Product)
=====================================
*/

export const TRACE_PRODUCT = `

MATCH (product:Product { productId: $productId })

OPTIONAL MATCH (purchaseOrder:PurchaseOrder)-[:CONTAINS]->(product)
OPTIONAL MATCH (invoice:Invoice)-[:REFERS_TO]->(purchaseOrder)
OPTIONAL MATCH (supplier:Supplier)-[:ISSUED]->(invoice)
OPTIONAL MATCH (product)-[:STORED_IN]->(shelf:Shelf)
OPTIONAL MATCH (rack:Rack)-[:HAS_SHELF]->(shelf)
OPTIONAL MATCH (warehouse:Warehouse)-[:HAS_RACK]->(rack)
OPTIONAL MATCH (inventory:Inventory)-[:FOR_PRODUCT]->(product)

RETURN

    product,
    supplier,
    invoice,
    purchaseOrder,
    shelf,
    rack,
    warehouse,
    collect(DISTINCT inventory) AS inventory

`;

/*
=====================================
Shipment Detail
=====================================
*/

export const GET_SHIPMENT_DETAIL = `

MATCH (shipment:Shipment { shipmentId: $shipmentId })

OPTIONAL MATCH (supplier:Supplier)-[:SHIPPED]->(shipment)
OPTIONAL MATCH (shipment)-[:DELIVERED_TO]->(warehouse:Warehouse)
OPTIONAL MATCH (invoice:Invoice)-[:SHIPPED_VIA]->(shipment)
OPTIONAL MATCH (document:Document)-[:GENERATED]->(shipment)

RETURN

    shipment,
    supplier,
    warehouse,
    collect(DISTINCT invoice) AS invoices,
    collect(DISTINCT document) AS documents

`;

/*
=====================================
Document Provenance
=====================================
*/

export const GET_DOCUMENT_PROVENANCE = `

MATCH (document:Document { documentId: $documentId })

OPTIONAL MATCH (document)-[:GENERATED]->(entity)

RETURN

    document,
    collect(DISTINCT entity) AS generatedEntities

`;

/*
=====================================
Invoice Context
(Used By GraphRAG To Expand A
Document Match Into Its Structured
Relationships)
=====================================
*/

export const GET_INVOICE_CONTEXT = `

MATCH (invoice:Invoice { invoiceNumber: $invoiceNumber })

OPTIONAL MATCH (supplier:Supplier)-[:ISSUED]->(invoice)
OPTIONAL MATCH (invoice)-[:REFERS_TO]->(purchaseOrder:PurchaseOrder)
OPTIONAL MATCH (purchaseOrder)-[:CONTAINS]->(product:Product)
OPTIONAL MATCH (invoice)-[:SHIPPED_VIA]->(shipment:Shipment)

RETURN

    invoice,
    supplier,
    purchaseOrder,
    collect(DISTINCT product) AS products,
    shipment

`;

/*
=====================================
Warehouse Structure
=====================================
*/

export const GET_WAREHOUSE_STRUCTURE = `

MATCH (warehouse:Warehouse)

WHERE toUpper(warehouse.name) = toUpper($warehouseName)
   OR warehouse.warehouseId = $warehouseId

OPTIONAL MATCH (warehouse)-[:HAS_RACK]->(rack:Rack)
OPTIONAL MATCH (rack)-[:HAS_SHELF]->(shelf:Shelf)
OPTIONAL MATCH (product:Product)-[:STORED_IN]->(shelf)
OPTIONAL MATCH (shelf)-[:HAS_INVENTORY]->(inventory:Inventory)

RETURN

    warehouse,
    rack,
    shelf,
    product,
    inventory

ORDER BY rack.name, shelf.name

`;
