/*
=====================================
Create Inventory
=====================================
*/

export const CREATE_INVENTORY = `

MERGE (inventory:Inventory {

    inventoryId: $inventoryId

})

ON CREATE SET

    inventory.currentStock = $currentStock,
    inventory.availableStock = $availableStock,
    inventory.reservedStock = $reservedStock,
    inventory.damagedStock = $damagedStock,
    inventory.reorderLevel = $reorderLevel,
    inventory.batchNumber = $batchNumber,
    inventory.expiryDate = $expiryDate

RETURN inventory

`;


/*
=====================================
Shelf -> Inventory
=====================================
*/

export const LINK_SHELF_TO_INVENTORY = `

MATCH (shelf:Shelf {

    shelfId: $shelfId

})

MATCH (inventory:Inventory {

    inventoryId: $inventoryId

})

MERGE (shelf)-[:HAS_INVENTORY]->(inventory)

RETURN shelf, inventory

`;


/*
=====================================
Inventory -> Product
=====================================
*/

export const LINK_INVENTORY_TO_PRODUCT = `

MATCH (inventory:Inventory {

    inventoryId: $inventoryId

})

MATCH (product:Product {

    productId: $productId

})

MERGE (inventory)-[:FOR_PRODUCT]->(product)

RETURN inventory, product

`;