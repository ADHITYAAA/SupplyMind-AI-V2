/*
=====================================
Document
=====================================
*/

export const CREATE_DOCUMENT = `

MERGE (document:Document {

    documentId: $documentId

})

ON CREATE SET

    document.originalFileName = $originalFileName,
    document.documentType = $documentType,
    document.uploadedBy = $uploadedBy,
    document.uploadedAt = $uploadedAt

RETURN document

`;

/*
=====================================
Document -> Invoice
=====================================
*/

export const LINK_DOCUMENT_TO_INVOICE = `

MATCH (document:Document {

    documentId: $documentId

})

MATCH (invoice:Invoice {

    invoiceNumber: $invoiceNumber

})

MERGE (document)-[:GENERATED]->(invoice)

RETURN document, invoice

`;

/*
=====================================
Document -> Shipment
=====================================
*/

export const LINK_DOCUMENT_TO_SHIPMENT = `

MATCH (document:Document {

    documentId: $documentId

})

MATCH (shipment:Shipment {

    shipmentId: $shipmentId

})

MERGE (document)-[:GENERATED]->(shipment)

RETURN document, shipment

`;

export const LINK_DOCUMENT_TO_PURCHASE_ORDER = `

MATCH (document:Document {

    documentId: $documentId

})

MATCH (purchaseOrder:PurchaseOrder {

    poNumber: $poNumber

})

MERGE (document)-[:GENERATED]->(purchaseOrder)

RETURN document, purchaseOrder

`;

export const LINK_DOCUMENT_TO_SUPPLIER = `

MATCH (document:Document {

    documentId: $documentId

})

MATCH (supplier:Supplier {

    name: $supplierName

})

MERGE (document)-[:GENERATED]->(supplier)

RETURN document, supplier

`;

export const DELETE_DOCUMENT_NODE = `

MATCH (document:Document {

    documentId: $documentId

})

DETACH DELETE document

`;
