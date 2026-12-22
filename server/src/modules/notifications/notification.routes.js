import express from "express";

import {

    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead

} from "./notification.controller.js";

import authMiddleware from "../auth/auth.middleware.js";

const router = express.Router();

/*
=========================================
Notification Routes
(Every Route Is Scoped To req.user —
Authenticated Users Only See Their Own)
=========================================
*/

router.get(
    "/",
    authMiddleware,
    getMyNotifications
);

router.get(
    "/unread-count",
    authMiddleware,
    getUnreadCount
);

router.patch(
    "/read-all",
    authMiddleware,
    markAllAsRead
);

router.patch(
    "/:id/read",
    authMiddleware,
    markAsRead
);

export default router;
