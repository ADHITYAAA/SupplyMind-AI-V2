import express from "express";

import {

    getSupplierNetwork,
    traceProduct,
    getShipmentDetail,
    getDocumentProvenance,
    getWarehouseStructure

} from "./graph.controller.js";

import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

/*
=========================================
Knowledge Graph Search Routes
(All Authenticated Roles)
=========================================
*/

router.get(
    "/suppliers/:supplierName/network",
    authMiddleware,
    getSupplierNetwork
);

router.get(
    "/products/:productId/trace",
    authMiddleware,
    traceProduct
);

router.get(
    "/shipments/:shipmentId",
    authMiddleware,
    getShipmentDetail
);

router.get(
    "/documents/:documentId/provenance",
    authMiddleware,
    getDocumentProvenance
);

router.get(
    "/warehouses/:warehouseId/structure",
    authMiddleware,
    getWarehouseStructure
);

export default router;
