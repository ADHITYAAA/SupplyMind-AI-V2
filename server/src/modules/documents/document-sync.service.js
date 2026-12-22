import Supplier from "../suppliers/supplier.model.js";
import Product from "../products/product.model.js";
import Warehouse from "../warehouses/warehouse.model.js";
import Inventory from "../inventories/inventory.model.js";
import PurchaseOrder from "../purchase-orders/purchase-order.model.js";
import Invoice from "../invoices/invoice.model.js";
import Shipment from "../shipments/shipment.model.js";

import supplierService from "../suppliers/supplier.service.js";
import productService from "../products/product.service.js";
import warehouseService from "../warehouses/warehouse.service.js";
import inventoryService from "../inventories/inventory.service.js";
import purchaseOrderService from "../purchase-orders/purchase-order.service.js";
import invoiceService from "../invoices/invoice.service.js";
import shipmentService from "../shipments/shipment.service.js";

/*
=====================================
Slugify A Name Into A Short,
Deterministic Code
(Same Input Always Produces The
Same Code, So Re-Processing A
Document Reuses The Same Records
Instead Of Creating Duplicates)
=====================================
*/

const slugify = (text) =>

    text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

const codeFrom = (prefix, text) =>

    `${prefix}-${slugify(text).toUpperCase().replace(/-/g, "").slice(0, 12)}`;

/*
=====================================
Parse "02-Aug-2026" Style Dates
Extracted By The Regex Extractors
=====================================
*/

const parseExtractedDate = (value) => {

    if (!value) {

        return undefined;

    }

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime()) ? undefined : parsed;

};

class DocumentSyncService {

    /*
    =====================================
    Sync Extracted Entities Into The
    Operational MongoDB Collections
    (Suppliers, Products, Inventory,
    Purchase Orders, Invoices, Shipments)

    This Is What Makes An Uploaded
    Document Show Up On The Dashboard
    And CRUD Pages, Not Just In The
    Knowledge Graph
    =====================================
    */

    async sync(documentType, entities, userId) {

        try {

            if (documentType === "Invoice") {

                return await this.syncFromInvoice(entities, userId);

            }

            if (documentType === "Shipment") {

                return await this.syncFromShipment(entities, userId);

            }

            if (documentType === "Purchase Order") {

                return await this.syncFromPurchaseOrder(entities, userId);

            }

            if (documentType === "Supplier Contract") {

                return await this.syncFromSupplierContract(entities, userId);

            }

            console.log(

                "Document Sync: No Sync Rule For Type",
                documentType

            );

            return null;

        }

        catch (error) {

            console.error(

                "Document Sync Failed:",
                error.message

            );

            return null;

        }

    }

    /*
    =====================================
    Find Or Create Supplier By Name

    Email/Phone/Company Are Required
    By The Schema But Never Appear On
    An Invoice, So We Synthesize
    Deterministic Placeholders
    =====================================
    */

    async ensureSupplier(supplierName, userId) {

        if (!supplierName) {

            return null;

        }

        const existing = await Supplier.findOne({ supplierName });

        if (existing) {

            return existing;

        }

        const slug = slugify(supplierName);

        return await supplierService.createSupplier(

            {

                supplierName,
                supplierCode: codeFrom("SUP", supplierName),
                companyName: supplierName,
                email: `auto+${slug}@supplymind.generated`,
                phone: "Not Provided",
                category: "General",
                status: "Active"

            },

            userId

        );

    }

    /*
    =====================================
    Find Or Create Warehouse By Name
    =====================================
    */

    async ensureWarehouse(warehouseName, userId) {

        if (!warehouseName) {

            return null;

        }

        const existing = await Warehouse.findOne({ warehouseName });

        if (existing) {

            return existing;

        }

        return await warehouseService.createWarehouse(

            {

                warehouseName,
                warehouseCode: codeFrom("WH", warehouseName),
                capacity: {

                    maximum: 100000,
                    unit: "Pallet"

                },
                status: "Active"

            },

            userId

        );

    }

    /*
    =====================================
    Find Or Create Product By
    Extracted Product Code
    =====================================
    */

    async ensureProduct(item, supplierId, userId) {

        if (!item.productId) {

            return null;

        }

        const existing = await Product.findOne({

            productCode: item.productId

        });

        if (existing) {

            return existing;

        }

        return await productService.createProduct(

            {

                productName: item.productName || item.productId,
                productCode: item.productId,
                category: "General",
                supplier: supplierId,
                costPrice: item.unitPrice || 0,
                sellingPrice: item.unitPrice || 0,
                unit: "Piece",
                minimumStock: item.reorderLevel || 10,
                maximumStock: 1000,
                status: "Active"

            },

            userId

        );

    }

    /*
    =====================================
    Find Or Update Inventory For A
    Product + Warehouse Pair
    =====================================
    */

    async ensureInventory(product, warehouse, item, userId) {

        if (!product || !warehouse) {

            return null;

        }

        const existing = await Inventory.findOne({

            product: product._id,
            warehouse: warehouse._id,
            bin: null

        });

        const inventoryData = {

            product: product._id,
            warehouse: warehouse._id,
            currentStock: item.currentStock ?? item.quantity ?? 0,
            reservedStock: item.reservedStock ?? 0,
            reorderLevel: item.reorderLevel ?? 20,
            safetyStock: 10,
            maximumStock: 1000

        };

        if (existing) {

            return await inventoryService.updateInventory(

                existing._id,

                inventoryData

            );

        }

        return await inventoryService.createInventory(

            inventoryData,

            userId

        );

    }

    /*
    =====================================
    Sync From An Invoice Document
    =====================================
    */

    async syncFromInvoice(entities, userId) {

        if (!entities.invoiceNumber) {

            return null;

        }

        console.log("\n====== DOCUMENT SYNC (INVOICE) ======");

        const supplier = await this.ensureSupplier(

            entities.supplierName,
            userId

        );

        const warehouse = await this.ensureWarehouse(

            entities.warehouse,
            userId

        );

        const products = [];

        for (const item of entities.products || []) {

            const product = await this.ensureProduct(

                item,
                supplier?._id,
                userId

            );

            if (product && warehouse) {

                await this.ensureInventory(

                    product,
                    warehouse,
                    item,
                    userId

                );

            }

            if (product) {

                products.push({ product, item });

            }

        }

        /*
        =====================================
        Purchase Order
        =====================================
        */

        let purchaseOrder = null;

        if (

            entities.purchaseOrder &&
            supplier &&
            warehouse &&
            products.length > 0

        ) {

            purchaseOrder =
                await PurchaseOrder.findOne({

                    poNumber: entities.purchaseOrder

                });

            if (!purchaseOrder) {

                purchaseOrder =
                    await purchaseOrderService.createPurchaseOrder(

                        {

                            poNumber: entities.purchaseOrder,
                            supplier: supplier._id,
                            warehouse: warehouse._id,
                            orderDate:
                                parseExtractedDate(entities.invoiceDate),
                            items: products.map(({ product, item }) => ({

                                product: product._id,
                                quantity: item.quantity || 1,
                                unitPrice: item.unitPrice || 0

                            }))

                        },

                        userId

                    );

            }

        }

        /*
        =====================================
        Invoice
        =====================================
        */

        let invoice = null;

        if (supplier && purchaseOrder) {

            invoice = await Invoice.findOne({

                invoiceNumber: entities.invoiceNumber

            });

            if (!invoice) {

                /*
                =====================================
                Defensive Coercion — entities.totalAmount
                Should Already Be A Clean Number From
                The Extractor, But Guard Here Too In
                Case A Comma-Formatted String ("19,050")
                Or Any Other Non-Numeric Value Ever
                Reaches This Point From Any Source.
                A Bad/Unparseable Value Falls Through
                To The Line-Item Sum Instead Of Crashing
                Mongoose's Number Cast
                =====================================
                */

                const extractedTotal =

                    typeof entities.totalAmount === "number" &&
                    !Number.isNaN(entities.totalAmount) ?

                        entities.totalAmount :

                        parseFloat(

                            String(entities.totalAmount || "")

                                .replace(/,/g, "")

                        );

                const lineItemTotal =

                    products.reduce(

                        (sum, { item }) =>
                            sum + (item.quantity || 0) * (item.unitPrice || 0),

                        0

                    );

                const subtotal =

                    Number.isFinite(extractedTotal) ?

                        extractedTotal :

                        lineItemTotal;

                invoice = await invoiceService.createInvoice(

                    {

                        invoiceNumber: entities.invoiceNumber,
                        purchaseOrder: purchaseOrder._id,
                        supplier: supplier._id,
                        subtotal,
                        taxAmount: 0,
                        discountAmount: 0,
                        invoiceDate:
                            parseExtractedDate(entities.invoiceDate) ||
                            new Date(),
                        dueDate:
                            parseExtractedDate(entities.dueDate) ||
                            new Date()

                    },

                    userId

                );

            }

        }

        /*
        =====================================
        Shipment (Lightweight — Just
        Ensures It Exists If Referenced)
        =====================================
        */

        let shipment = null;

        if (entities.shipmentId && supplier && warehouse) {

            shipment = await Shipment.findOne({

                shipmentNumber: entities.shipmentId

            });

            if (!shipment && products.length > 0) {

                shipment = await shipmentService.createShipment(

                    {

                        shipmentNumber: entities.shipmentId,
                        supplier: supplier._id,
                        warehouse: warehouse._id,
                        status: "Pending",
                        items: products.map(({ product, item }) => ({

                            product: product._id,
                            quantity: item.quantity || 1

                        }))

                    },

                    userId

                );

            }

        }

        console.log("Synced :", {

            supplier: supplier?.supplierName,
            warehouse: warehouse?.warehouseName,
            products: products.length,
            purchaseOrder: purchaseOrder?.poNumber,
            invoice: invoice?.invoiceNumber,
            shipment: shipment?.shipmentNumber

        });

        console.log("======================================\n");

        return { supplier, warehouse, products, purchaseOrder, invoice, shipment };

    }

    /*
    =====================================
    Sync From A Standalone Purchase
    Order Document (Not Derived From
    An Invoice — This Is The Request
    Stage, Before Any Bill Exists)
    =====================================
    */

    async syncFromPurchaseOrder(entities, userId) {

        console.log("\n====== DOCUMENT SYNC (PURCHASE ORDER) ======");

        try {

            const supplier = await this.ensureSupplier(

                entities.supplierName,
                userId

            );

            const warehouse = await this.ensureWarehouse(

                entities.warehouse,
                userId

            );

            const products = [];

            for (const item of entities.products || []) {

                const product = await this.ensureProduct(

                    item,
                    supplier?._id,
                    userId

                );

                if (product && warehouse) {

                    await this.ensureInventory(

                        product,
                        warehouse,
                        item,
                        userId

                    );

                }

                if (product) {

                    products.push({ product, item });

                }

            }

            let purchaseOrder = null;

            if (

                entities.poNumber &&
                supplier &&
                warehouse &&
                products.length > 0

            ) {

                purchaseOrder = await PurchaseOrder.findOne({

                    poNumber: entities.poNumber

                });

                if (!purchaseOrder) {

                    purchaseOrder =
                        await purchaseOrderService.createPurchaseOrder(

                            {

                                poNumber: entities.poNumber,
                                supplier: supplier._id,
                                warehouse: warehouse._id,

                                orderDate:
                                    parseExtractedDate(entities.orderDate),

                                expectedDeliveryDate:
                                    parseExtractedDate(
                                        entities.expectedDeliveryDate
                                    ),

                                items: products.map(({ product, item }) => ({

                                    product: product._id,
                                    quantity: item.quantity || 1,
                                    unitPrice: item.unitPrice || 0

                                }))

                            },

                            userId

                        );

                    console.log("Purchase Order Synced :", entities.poNumber);

                }

                else {

                    console.log(

                        "Purchase Order Already Exists :",
                        entities.poNumber

                    );

                }

            }

            else {

                console.log(

                    "Purchase Order Sync Skipped — Missing Required Data " +
                    "(supplier, warehouse, or products)"

                );

            }

            return { supplier, warehouse, products, purchaseOrder };

        }

        catch (error) {

            console.error("Document Sync Failed:", error.message);

            return null;

        }

    }

    /*
    =====================================
    Sync From A Supplier Contract
    Document

    Unlike Invoice/Shipment/PO, A
    Contract Doesn't Create A New
    Transactional Record — It Enriches
    The Existing (Or Newly Created)
    Supplier With Its Contract Terms
    =====================================
    */

    async syncFromSupplierContract(entities, userId) {

        console.log("\n====== DOCUMENT SYNC (SUPPLIER CONTRACT) ======");

        try {

            const supplier = await this.ensureSupplier(

                entities.supplierName,
                userId

            );

            if (!supplier) {

                console.log(

                    "Supplier Contract Sync Skipped — No Supplier Name " +
                    "Extracted"

                );

                return null;

            }

            await supplierService.updateSupplier(

                supplier._id,

                {

                    contractTerms: {

                        product: entities.productName,
                        paymentTerms: entities.paymentTerms,
                        deliveryPeriod: entities.deliveryPeriod,
                        penaltyClause: entities.penaltyClause,

                        startDate:
                            parseExtractedDate(entities.contractStartDate),

                        endDate:
                            parseExtractedDate(entities.contractEndDate)

                    }

                }

            );

            console.log(

                "Supplier Contract Terms Synced For :",
                entities.supplierName

            );

            return { supplier };

        }

        catch (error) {

            console.error("Document Sync Failed:", error.message);

            return null;

        }

    }

    /*
    =====================================
    Sync From A Shipment Document
    =====================================
    */

    async syncFromShipment(entities, userId) {

        if (!entities.shipmentId) {

            return null;

        }

        console.log("\n====== DOCUMENT SYNC (SHIPMENT) ======");

        const supplier = await this.ensureSupplier(

            entities.source,
            userId

        );

        const warehouse = await this.ensureWarehouse(

            entities.destination,
            userId

        );

        let shipment =
            await Shipment.findOne({

                shipmentNumber: entities.shipmentId

            });

        if (!shipment && supplier && warehouse) {

            /*
            =====================================
            Created Directly Via The Model,
            Not shipmentService.createShipment() —
            That Method Requires At Least One
            Line Item, But A Shipment Document
            Only Carries Tracking Metadata
            (Its Products Were Already Itemized
            On The Invoice)
            =====================================
            */

            shipment = await Shipment.create({

                shipmentNumber: entities.shipmentId,
                supplier: supplier._id,
                warehouse: warehouse._id,
                carrier: entities.carrier,
                shipmentDate:
                    parseExtractedDate(entities.dispatchDate),
                estimatedDeliveryDate:
                    parseExtractedDate(entities.expectedDelivery),
                status: entities.status || "Pending",
                items: [],
                createdBy: userId

            });

        }

        else if (shipment) {

            /*
            =====================================
            The Shipment Record Already Exists
            (Almost Always Because The Invoice
            Sync Creates A Bare Placeholder The
            Moment It Sees A Shipment ID
            Reference). Fill In Every Real
            Shipment-Specific Field This
            Extraction Found — Carrier And
            Dates Included — Not Just Status.

            Only Overwrite A Field If This
            Extraction Actually Found A Value
            For It, So We Never Blank Out Data
            That Was Already There From Another
            Source
            =====================================
            */

            const updates = {};

            if (entities.status) {

                updates.status = entities.status;

            }

            if (entities.carrier) {

                updates.carrier = entities.carrier;

            }

            if (entities.dispatchDate) {

                updates.shipmentDate =
                    parseExtractedDate(entities.dispatchDate);

            }

            if (entities.expectedDelivery) {

                updates.estimatedDeliveryDate =
                    parseExtractedDate(entities.expectedDelivery);

            }

            if (Object.keys(updates).length > 0) {

                shipment = await shipmentService.updateShipment(

                    shipment._id,

                    updates

                );

            }

        }

        console.log("Synced :", {

            supplier: supplier?.supplierName,
            warehouse: warehouse?.warehouseName,
            shipment: shipment?.shipmentNumber

        });

        console.log("=======================================\n");

        return { supplier, warehouse, shipment };

    }

}

export default new DocumentSyncService();
