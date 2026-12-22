import Inventory from "../inventories/inventory.model.js";
import PurchaseOrder from "../purchase-orders/purchase-order.model.js";
import Supplier from "../suppliers/supplier.model.js";

class ReportsRepository {

    /*
    =====================================
    Inventory Report Rows
    =====================================
    */

    async getInventoryReportRows() {

        const inventories =

            await Inventory.find()

                .populate("product", "productName productCode")

                .populate("warehouse", "warehouseName warehouseCode")

                .lean();

        return inventories.map((item) => ({

            productName:
                item.product ?
                    item.product.productName :
                    "Unknown Product",

            productCode:
                item.product ?
                    item.product.productCode :
                    "-",

            warehouseName:
                item.warehouse ?
                    item.warehouse.warehouseName :
                    "Unknown Warehouse",

            currentStock: item.currentStock,
            reservedStock: item.reservedStock,
            availableStock: item.availableStock,
            reorderLevel: item.reorderLevel,
            stockStatus: item.stockStatus

        }));

    }

    /*
    =====================================
    Procurement Report Rows
    =====================================
    */

    async getProcurementReportRows() {

        const purchaseOrders =

            await PurchaseOrder.find()

                .populate("supplier", "supplierName supplierCode")

                .sort({ createdAt: -1 })

                .lean();

        return purchaseOrders.map((po) => ({

            poNumber: po.poNumber,

            supplierName:
                po.supplier ?
                    po.supplier.supplierName :
                    "Unknown Supplier",

            status: po.status,

            orderDate: po.orderDate,

            expectedDeliveryDate: po.expectedDeliveryDate,

            totalAmount: po.totalAmount

        }));

    }

    /*
    =====================================
    Supplier Report Rows
    =====================================
    */

    async getSupplierReportRows() {

        const suppliers =

            await Supplier.find()

                .sort({ createdAt: -1 })

                .lean();

        return suppliers.map((supplier) => ({

            supplierName: supplier.supplierName,
            supplierCode: supplier.supplierCode,
            email: supplier.email,
            phone: supplier.phone,
            status: supplier.status,
            createdAt: supplier.createdAt

        }));

    }

}

export default new ReportsRepository();
