import express from "express";
import ApiResponse from "../common/responses/ApiResponse.js";

import userRoutes from "../modules/users/user.routes.js";
import authRoutes from "../modules/auth/auth.routes.js";
import supplierRoutes from "../modules/suppliers/supplier.routes.js";
import productRoutes from "../modules/products/product.routes.js";
import warehouseRoutes from "../modules/warehouses/warehouse.routes.js";
import inventoryRoutes from "../modules/inventories/inventory.routes.js";
import shipmentRoutes from "../modules/shipments/shipment.routes.js";
import purchaseOrderRoutes from "../modules/purchase-orders/purchase-order.routes.js";
import zoneRoutes from "../modules/warehouse-zones/zone.routes.js";
import rackRoutes from "../modules/warehouse-racks/rack.routes.js";
import shelfRoutes from "../modules/warehouse-shelves/shelf.routes.js";
import binRoutes from "../modules/warehouse-bins/bin.routes.js";
import invoiceRoutes from "../modules/invoices/invoice.routes.js";
import dashboardRoutes from "../modules/dashboard/dashboard.routes.js";
import documentRoutes from "../modules/documents/document.routes.js";
import graphRoutes from "../modules/graph/graph.routes.js";
import searchRoutes from "../modules/search/search.routes.js";
import ragRoutes from "../modules/rag/rag.routes.js";
import copilotRoutes from "../modules/copilot/copilot.routes.js";
import reportsRoutes from "../modules/reports/reports.routes.js";
import notificationRoutes from "../modules/notifications/notification.routes.js";

const router = express.Router();

/*
=========================================
Health Check
=========================================
*/

router.get("/", (req, res) => {

    return res.status(200).json(

        new ApiResponse(
            200,
            "SupplyMind AI Backend is running successfully 🚀",
            {
                version: "1.0.0",
                status: "Healthy"
            }
        )

    );

});

/*
=========================================
Application Routes
=========================================
*/

router.use("/users", userRoutes);

router.use("/auth", authRoutes);

router.use("/suppliers", supplierRoutes);

router.use("/products", productRoutes);

router.use("/warehouses", warehouseRoutes);

router.use("/inventories", inventoryRoutes);

router.use("/shipments", shipmentRoutes);

router.use("/purchase-orders", purchaseOrderRoutes);

router.use("/warehouse-zones", zoneRoutes);

router.use("/warehouse-racks", rackRoutes);

router.use("/warehouse-shelves", shelfRoutes);

router.use("/warehouse-bins", binRoutes);

router.use("/invoices", invoiceRoutes);

router.use("/dashboard", dashboardRoutes);

router.use("/documents", documentRoutes);

router.use("/graph", graphRoutes);

router.use("/search", searchRoutes);

router.use("/rag", ragRoutes);

router.use("/copilot", copilotRoutes);

router.use("/reports", reportsRoutes);

router.use("/notifications", notificationRoutes);

export default router;