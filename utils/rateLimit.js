import { rateLimit, ipKeyGenerator } from "express-rate-limit";

/**
 * Rate limiters for the auth service.
 *
 * The public ones (login, signup) are keyed by IP with express-rate-limit's
 * default key generator, which groups IPv6 addresses by /56 subnet so rotating
 * through your own addresses does not bypass the limit. The authenticated ones
 * run after authMiddleware and are keyed by user id, so people sharing a
 * network do not throttle each other.
 *
 * Behind nginx/Cloudflare (not the case today) the app must set
 * `app.set("trust proxy", 1)`; without it every request looks like the proxy
 * and one user can throttle everyone. express-rate-limit logs
 * ERR_ERL_PERMISSIVE_TRUST_PROXY / ERR_ERL_UNEXPECTED_X_FORWARDED_FOR when the
 * configuration is wrong, so watch the logs after deploying.
 *
 * Counters live in memory: they reset on restart and are per process. That is
 * fine for a single server; running several instances would need a shared
 * store (Redis) so the limits are enforced across them.
 */

// Same envelope every other failure in this service uses, plus 429 + Retry-After.
const tooManyRequests = (message) => (req, res) =>
    res.status(429).json({ status: false, message });

/** 10 attempts per 15 minutes per IP: slows password guessing without locking
 *  out someone who simply mistyped a few times. */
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

/** Baseline for every authenticated call: /me, /theme, /logout. Generous
 *  enough for the app's normal use, tight enough to stop scripted hammering. */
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

/** Password change verifies the current password with bcrypt, so a stolen
 *  session could otherwise be used to guess it at full speed. */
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

/** 10 accounts per hour per IP: stops scripted mass signup. */
export const signupLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: tooManyRequests(
        "Too many accounts created from this network. Please try again later."
    )
});
