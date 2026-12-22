import express from "express";

import { semanticSearch } from "./search.controller.js";

import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

/*
=========================================
Semantic Search
(All Authenticated Roles)
=========================================
*/

router.post(
    "/semantic",
    authMiddleware,
    semanticSearch
);

export default router;
