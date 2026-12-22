import inventoryRepository from "./inventory.repository.js";
import productRepository from "../products/product.repository.js";
import warehouseRepository from "../warehouses/warehouse.repository.js";
import binRepository from "../warehouse-bins/bin.repository.js";
import notificationService from "../notifications/notification.service.js";

import ApiError from "../../common/errors/ApiError.js";
import { HTTP_STATUS, USER_ROLES } from "../../common/constants/index.js";

class InventoryService {

    /*
    =====================================
    Create Inventory
    =====================================
    */

    async createInventory(inventoryData, userId) {

        /*
        =====================================
        Check Product Exists
        =====================================
        */

        const product = await productRepository.findById(
            inventoryData.product
        );

        if (!product) {

            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Product not found."
            );

        }

        /*
        =====================================
        Check Warehouse Exists
        =====================================
        */

        const warehouse = await warehouseRepository.findById(
            inventoryData.warehouse
        );

        if (!warehouse) {

            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Warehouse not found."
            );

        }

        /*
        =====================================
        Validate Bin (Optional)
        =====================================
        */

        if (inventoryData.bin) {

            const hierarchy = await binRepository.findHierarchy(

                inventoryData.bin

            );

            if (!hierarchy) {

                throw new ApiError(

                    HTTP_STATUS.NOT_FOUND,

                    "Bin not found."

                );

            }

            /*
            =====================================
            Validate Bin Belongs To Warehouse
            =====================================
            */

            if (

                hierarchy.warehouse.toString() !==

                inventoryData.warehouse

            ) {

                throw new ApiError(

                    HTTP_STATUS.BAD_REQUEST,

                    "Selected bin does not belong to the selected warehouse."

                );

            }

        }

        /*
        =====================================
        Prevent Duplicate Inventory
        =====================================
        */

        const existingInventory =
            await inventoryRepository.findByProductWarehouseAndBin(

                inventoryData.product,

                inventoryData.warehouse,

                inventoryData.bin || null

            );

        if (existingInventory) {

            throw new ApiError(

                HTTP_STATUS.BAD_REQUEST,

                "Inventory already exists for this product at this location."

            );

        }

        /*
        =====================================
        Auto Calculate Available Stock
        =====================================
        */

        inventoryData.availableStock =

            inventoryData.currentStock -

            inventoryData.reservedStock;

        /*
        =====================================
        Auto Calculate Stock Status
        =====================================
        */

        if (inventoryData.currentStock <= 0) {

            inventoryData.stockStatus = "Out Of Stock";

        }

        else if (

            inventoryData.currentStock <=

            inventoryData.reorderLevel

        ) {

            inventoryData.stockStatus = "Low Stock";

        }

        else {

            inventoryData.stockStatus = "In Stock";

        }

        /*
        =====================================
        Audit
        =====================================
        */

        inventoryData.createdBy = userId;

        inventoryData.lastStockUpdate = new Date();

        return await inventoryRepository.create(
            inventoryData
        );

    }

    /*
    =====================================
    Get Inventory By ID
    =====================================
    */

    async findInventoryById(inventoryId) {

        const inventory =
            await inventoryRepository.findById(
                inventoryId
            );

        if (!inventory) {

            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Inventory not found."
            );

        }

        return inventory;

    }

    /*
    =====================================
    Get All Inventories
    =====================================
    */

    async findAllInventories(query) {

        const page = Number(query.page) || 1;

        const limit = Number(query.limit) || 10;

        const filters = {

            product: query.product,

            warehouse: query.warehouse,

            bin: query.bin,

            stockStatus: query.stockStatus

        };

        return await inventoryRepository.findAll(

            filters,

            page,

            limit

        );

    }

    /*
    =====================================
    Update Inventory
    =====================================
    */

    async updateInventory(

        inventoryId,

        inventoryData

    ) {

        const existingInventory =
            await inventoryRepository.findById(
                inventoryId
            );

        if (!existingInventory) {

            throw new ApiError(
                HTTP_STATUS.NOT_FOUND,
                "Inventory not found."
            );

        }

        /*
        =====================================
        Validate Bin (Optional)
        =====================================
        */

        if (inventoryData.bin) {

            const hierarchy = await binRepository.findHierarchy(

                inventoryData.bin

            );

            if (!hierarchy) {

                throw new ApiError(

                    HTTP_STATUS.NOT_FOUND,

                    "Bin not found."

                );

            }

            const warehouseId =

                inventoryData.warehouse ??

                existingInventory.warehouse._id.toString();

            if (

                hierarchy.warehouse.toString() !==

                warehouseId

            ) {

                throw new ApiError(

                    HTTP_STATUS.BAD_REQUEST,

                    "Selected bin does not belong to the selected warehouse."

                );

            }

        }
                /*
        =====================================
        Auto Calculate Available Stock
        =====================================
        */

        const currentStock =

            inventoryData.currentStock ??

            existingInventory.currentStock;

        const reservedStock =

            inventoryData.reservedStock ??

            existingInventory.reservedStock;

        inventoryData.availableStock =

            currentStock -

            reservedStock;

        /*
        =====================================
        Auto Calculate Stock Status
        =====================================
        */

        const reorderLevel =

            inventoryData.reorderLevel ??

            existingInventory.reorderLevel;

        if (currentStock <= 0) {

            inventoryData.stockStatus = "Out Of Stock";

        }

        else if (

            currentStock <= reorderLevel

        ) {

            inventoryData.stockStatus = "Low Stock";

        }

        else {

            inventoryData.stockStatus = "In Stock";

        }

        /*
        =====================================
        Audit
        =====================================
        */

        inventoryData.lastStockUpdate = new Date();

        const inventory = await inventoryRepository.update(

            inventoryId,

            inventoryData

        );

        if (!inventory) {

            throw new ApiError(

                HTTP_STATUS.NOT_FOUND,

                "Inventory not found."

            );

        }

        /*
        =====================================
        Notify On Low / Out Of Stock
        (Only On Transition Into That
        State — Not Every Update)
        =====================================
        */

        if (

            existingInventory.stockStatus !==
                inventoryData.stockStatus &&

            (

                inventoryData.stockStatus === "Low Stock" ||
                inventoryData.stockStatus === "Out Of Stock"

            )

        ) {

            try {

                const productName =
                    existingInventory.product ?
                        existingInventory.product.productName :
                        "A product";

                await notificationService.notifyRoles(

                    [

                        USER_ROLES.ADMIN,
                        USER_ROLES.WAREHOUSE_MANAGER,
                        USER_ROLES.SUPPLY_CHAIN_MANAGER

                    ],

                    {

                        type: "Low Stock",

                        title:
                            inventoryData.stockStatus ===
                                "Out Of Stock" ?
                                "Out Of Stock" :
                                "Low Stock Alert",

                        message:
                            `${productName} is now ` +
                            `${inventoryData.stockStatus} ` +
                            `(current stock: ${currentStock}).`,

                        relatedEntityType: "Inventory",
                        relatedEntityId: inventory._id

                    }

                );

            }

            catch (error) {

                console.error(

                    "Failed To Send Low Stock Notification:",
                    error.message

                );

            }

        }

        return inventory;

    }

    /*
    =====================================
    Delete Inventory
    =====================================
    */

    async deleteInventory(inventoryId) {

        const inventory =
            await inventoryRepository.delete(
                inventoryId
            );

        if (!inventory) {

            throw new ApiError(

                HTTP_STATUS.NOT_FOUND,

                "Inventory not found."

            );

        }

        return inventory;

    }

}

export default new InventoryService();