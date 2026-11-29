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

router.post("/signup", signupLimiter, signup);
router.post("/login", loginLimiter, login);

router.post("/logout", accountLimiter, logout);
router.patch("/password", authMiddleware, passwordLimiter, updatePassword);
router.patch("/theme", authMiddleware, accountLimiter, updateToggle);
router.get("/me", authMiddleware, accountLimiter, me);

export default router;
