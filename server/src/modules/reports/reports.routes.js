import express from "express";

import { downloadReport } from "./reports.controller.js";

import authMiddleware from "../auth/auth.middleware.js";
import roleMiddleware from "../auth/role.middleware.js";

import { USER_ROLES } from "../../common/constants/index.js";

const router = express.Router();

/*
=========================================
Download Report
(?format=pdf|excel — Defaults To PDF)

/api/reports/inventory
/api/reports/procurement
/api/reports/supplier
=========================================
*/

router.get(

    "/:type",

    authMiddleware,

    roleMiddleware(

        USER_ROLES.ADMIN,
        USER_ROLES.SUPPLY_CHAIN_MANAGER,
        USER_ROLES.PROCUREMENT_OFFICER,
        USER_ROLES.WAREHOUSE_MANAGER

    ),

    downloadReport

);

export default router;
