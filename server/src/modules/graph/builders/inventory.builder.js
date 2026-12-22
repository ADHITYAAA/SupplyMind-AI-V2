import graphService from "../graph.service.js";

import {

    CREATE_INVENTORY,
    LINK_SHELF_TO_INVENTORY,
    LINK_INVENTORY_TO_PRODUCT

} from "../queries/inventory.query.js";

class InventoryBuilder {

    async build(entities) {

        if (

            !entities.products ||

            entities.products.length === 0

        ) {

            console.log("Inventory Not Found");

            return;

        }

        console.log("\n====== INVENTORY BUILDER ======");

        const shelfId =

            entities.shelf

                .replace(/\s+/g, "_")

                .toUpperCase();

        for (

            const product of entities.products

        ) {

            if (

                !product.inventoryId

            ) {

                continue;

            }

            console.log(

                "Creating Inventory :",

                product.inventoryId

            );

            /*
            =====================================
            Create Inventory
            =====================================
            */

            await graphService.execute(

                CREATE_INVENTORY,

                {

                    inventoryId:

                        product.inventoryId,

                    currentStock:

                        product.currentStock,

                    availableStock:

                        product.availableStock,

                    reservedStock:

                        product.reservedStock,

                    damagedStock:

                        product.damagedStock,

                    reorderLevel:

                        product.reorderLevel,

                    batchNumber:

                        product.batchNumber,

                    expiryDate:

                        product.expiryDate

                }

            );

            /*
            =====================================
            Shelf -> Inventory
            =====================================
            */

            await graphService.execute(

                LINK_SHELF_TO_INVENTORY,

                {

                    shelfId,

                    inventoryId:

                        product.inventoryId

                }

            );

            /*
            =====================================
            Inventory -> Product
            =====================================
            */

            await graphService.execute(

                LINK_INVENTORY_TO_PRODUCT,

                {

                    inventoryId:

                        product.inventoryId,

                    productId:

                        product.productId

                }

            );

        }

    }

}

export default new InventoryBuilder();