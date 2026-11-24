import express from "express";

import {
    signup,
    login,
    logout,
    updatePassword,
    updateToggle,
    me
} from "../controllers/UserController.js";

import { authMiddleware } from "../utils/jwt.js";
import {
    loginLimiter,
    signupLimiter,
    accountLimiter,
    passwordLimiter
} from "../utils/rateLimit.js";

const router = express.Router();

// Unauthenticated and expensive: both are rate limited per IP.
router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);
// Authenticated routes: keyed per user, not per IP.
// Logout stays unauthenticated (an expired token must still be able to clear
// the cookie), so its limiter falls back to keying by IP.
router.post("/logout", accountLimiter, logout);
router.patch("/password", authMiddleware, passwordLimiter, updatePassword);
router.patch("/theme", authMiddleware, accountLimiter, updateToggle);
router.get("/me", authMiddleware, accountLimiter, me);

export default router;