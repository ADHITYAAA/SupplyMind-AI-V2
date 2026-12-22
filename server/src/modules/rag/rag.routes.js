import express from "express";

import { getContext } from "./rag.controller.js";

import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

/*
=========================================
GraphRAG Routes
(All Authenticated Roles)
=========================================
*/

router.post(
    "/context",
    authMiddleware,
    getContext
);

export default router;
