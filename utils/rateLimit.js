import { rateLimit, ipKeyGenerator } from "express-rate-limit";

const tooManyRequests = (message) => (req, res) =>
    res.status(429).json({ status: false, message });

export const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: tooManyRequests(
        "Too many login attempts. Please try again in a few minutes."
    )
});

const keyByUser = (req) => req.user?.id ?? ipKeyGenerator(req.ip);

export const accountLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 120,
    keyGenerator: keyByUser,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: tooManyRequests(
        "Too many requests. Please slow down and try again."
    )
});

export const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    keyGenerator: keyByUser,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: tooManyRequests(
        "Too many password change attempts. Please try again later."
    )
});

export const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: tooManyRequests(
        "Too many accounts created from this network. Please try again later."
    )
});
