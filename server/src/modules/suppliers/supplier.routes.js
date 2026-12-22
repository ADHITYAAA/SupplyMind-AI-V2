import express from "express";

import {
    createSupplier,
    getAllSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier
} from "./supplier.controller.js";

import authMiddleware from "../auth/auth.middleware.js";
import roleMiddleware from "../auth/role.middleware.js";

const router = express.Router();

/*
=========================================
Protected Supplier Routes
=========================================
*/

// Create Supplier (Admin, Supply Chain Manager, Procurement Officer)
router.post(
    "/",
    authMiddleware,
    roleMiddleware("Admin", "Supply Chain Manager", "Procurement Officer"),
    createSupplier
);

// Get All Suppliers (Authenticated Users)
router.get(
    "/",
    authMiddleware,
    getAllSuppliers
);

// Get Supplier By ID (Authenticated Users)
router.get(
    "/:id",
    authMiddleware,
    getSupplierById
);

// Update Supplier (Admin, Supply Chain Manager, Procurement Officer)
router.put(
    "/:id",
    authMiddleware,
    roleMiddleware("Admin", "Supply Chain Manager", "Procurement Officer"),
    updateSupplier
);

// Delete Supplier (Admin Only)
router.delete(
    "/:id",
    authMiddleware,
    roleMiddleware("Admin"),
    deleteSupplier
);

export default router;