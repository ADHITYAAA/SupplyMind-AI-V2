import express from "express";

import {
    loginUser,
    getCurrentUser
} from "./auth.controller.js";

import authMiddleware from "./auth.middleware.js";
import { loginRateLimiter } from "../../middleware/rate-limit.middleware.js";
import { validateLogin } from "../../middleware/validate.middleware.js";

const router = express.Router();

/*
=========================================
Authentication Routes
=========================================
*/

// Public Route
router.post("/login", loginRateLimiter, validateLogin, loginUser);

// Protected Route
router.get(
    "/me",
    authMiddleware,
    getCurrentUser
);

export default router;