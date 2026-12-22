import express from "express";

import { ask } from "./copilot.controller.js";

import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

/*
=========================================
AI Procurement Copilot
(All Authenticated Roles)
=========================================
*/

router.post(
    "/ask",
    authMiddleware,
    ask
);

export default router;
