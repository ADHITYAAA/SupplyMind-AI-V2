import Supplier from "../../suppliers/supplier.model.js";
import Product from "../../products/product.model.js";
import Warehouse from "../../warehouses/warehouse.model.js";
import PurchaseOrder from "../../purchase-orders/purchase-order.model.js";
import Invoice from "../../invoices/invoice.model.js";
import Shipment from "../../shipments/shipment.model.js";

/*
=====================================
Keyword Signals That A Question Is
Asking About The COMPLETE Picture
(Totals, Counts, Comparisons, Lists)
Rather Than One Specific Document

Semantic Search Only Ever Returns A
Small Sample Of Chunks — Fine For
"Tell Me About Supplier X", Actively
Wrong For "What's My Combined Total"
=====================================
*/

const AGGREGATE_SIGNALS = [

    "total", "all", "every", "combined", "sum", "how many",
    "count", "most", "least", "highest", "lowest", "biggest",
    "smallest", "cheapest", "expensive", "compare", "list",
    "average", "overall"

];

class BusinessQueryService {

    /*
    =====================================
    Does This Question Need The
    Complete Picture, Not A Sample?
    =====================================
    */

    isAggregateQuestion(question) {

        const lower = question.toLowerCase();

        return AGGREGATE_SIGNALS.some(

            (signal) => lower.includes(signal)

        );

    }

    /*
    =====================================
    Pull The Complete, Exact Picture
    Directly From MongoDB

    This Is Deliberately Cheap —
    Counts, Sums, And Short Lists,
    Not Full Document Dumps — So It
    Stays Fast Even As A Fallback
    Data Source Alongside Vector Search
    =====================================
    */

    async gatherCompleteData() {

        const [

            supplierCount,
            productCount,
            warehouses,
            purchaseOrders,
            invoices,
            shipments

        ] = await Promise.all([

            Supplier.countDocuments(),

            Product.countDocuments(),

            Warehouse.find()
                .select("warehouseName warehouseCode")
                .lean(),

            PurchaseOrder.find()
                .populate("supplier", "supplierName")
                .select("poNumber supplier totalAmount status")
                .lean(),

            Invoice.find()
                .populate("supplier", "supplierName")
                .select("invoiceNumber supplier totalAmount paymentStatus")
                .lean(),

            Shipment.find()
                .populate("warehouse", "warehouseName")
                .populate("supplier", "supplierName")
                .select("shipmentNumber warehouse supplier status")
                .lean()

        ]);

        const invoiceTotal =

            invoices.reduce(

                (sum, inv) => sum + (inv.totalAmount || 0),

                0

            );

        const poTotal =

            purchaseOrders.reduce(

                (sum, po) => sum + (po.totalAmount || 0),

                0

            );

        const highestPO =

            purchaseOrders.reduce(

                (max, po) =>
                    !max || (po.totalAmount || 0) > (max.totalAmount || 0) ?
                        po :
                        max,

                null

            );

        const highestInvoice =

            invoices.reduce(

                (max, inv) =>
                    !max || (inv.totalAmount || 0) > (max.totalAmount || 0) ?
                        inv :
                        max,

                null

            );

        return {

            supplierCount,
            productCount,

            warehouseCount: warehouses.length,
            warehouseNames:
                warehouses.map((w) => w.warehouseName),

            purchaseOrderCount: purchaseOrders.length,
            purchaseOrderTotal: poTotal,
            purchaseOrders:
                purchaseOrders.map((po) => ({

                    poNumber: po.poNumber,
                    supplier: po.supplier?.supplierName,
                    totalAmount: po.totalAmount,
                    status: po.status

                })),

            highestPurchaseOrder:
                highestPO && {

                    poNumber: highestPO.poNumber,
                    supplier: highestPO.supplier?.supplierName,
                    totalAmount: highestPO.totalAmount

                },

            invoiceCount: invoices.length,
            invoiceTotal,
            invoices:
                invoices.map((inv) => ({

                    invoiceNumber: inv.invoiceNumber,
                    supplier: inv.supplier?.supplierName,
                    totalAmount: inv.totalAmount,
                    paymentStatus: inv.paymentStatus

                })),

            highestInvoice:
                highestInvoice && {

                    invoiceNumber: highestInvoice.invoiceNumber,
                    supplier: highestInvoice.supplier?.supplierName,
                    totalAmount: highestInvoice.totalAmount

                },

            shipmentCount: shipments.length,
            shipments:
                shipments.map((s) => ({

                    shipmentNumber: s.shipmentNumber,
                    supplier: s.supplier?.supplierName,
                    warehouse: s.warehouse?.warehouseName,
                    status: s.status

                }))

        };

    }

    /*
    =====================================
    Format As A Clearly-Labeled,
    Authoritative Block For The
    LLM Prompt
    =====================================
    */

    formatForPrompt(data) {

        return [

            "Complete Company Records (exact, from the database — " +
            "not a sample; use these for any total, count, or comparison):",

            `- ${data.supplierCount} total suppliers`,
            `- ${data.productCount} total products`,
            `- ${data.warehouseCount} total warehouses: ${data.warehouseNames.join(", ") || "none"}`,

            `- ${data.purchaseOrderCount} total purchase orders, combined value $${data.purchaseOrderTotal.toLocaleString()}`,
            data.highestPurchaseOrder &&
                `  Highest purchase order: ${data.highestPurchaseOrder.poNumber} ` +
                `(${data.highestPurchaseOrder.supplier}) at $${data.highestPurchaseOrder.totalAmount.toLocaleString()}`,
            `  All purchase orders: ${JSON.stringify(data.purchaseOrders)}`,

            `- ${data.invoiceCount} total invoices, combined value $${data.invoiceTotal.toLocaleString()}`,
            data.highestInvoice &&
                `  Highest invoice: ${data.highestInvoice.invoiceNumber} ` +
                `(${data.highestInvoice.supplier}) at $${data.highestInvoice.totalAmount.toLocaleString()}`,
            `  All invoices: ${JSON.stringify(data.invoices)}`,

            `- ${data.shipmentCount} total shipments: ${JSON.stringify(data.shipments)}`

        ]

            .filter(Boolean)

            .join("\n");

    }

}

export default new BusinessQueryService();
