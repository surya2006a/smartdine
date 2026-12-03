//const rateLimit = require("express-rate-limit");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");

const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        message: "Too many registration attempts. Please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,

    keyGenerator: (req) =>
        req.body.email?.toLowerCase() || ipKeyGenerator(req),

    message: {
        message: "Too many login attempts. Please try again later."
    },

    standardHeaders: true,
    legacyHeaders: false,
});

const forgotPasswordLimiter = rateLimit({
    windowMs: 20 * 60 * 1000,
    max: 3,
    keyGenerator: (req) =>
        req.body.email?.toLowerCase() || ipKeyGenerator(req),
    message: {
        message: "Too many password reset requests. Please try again in about 20 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const resetPasswordLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    message: {
        message: "Too many reset attempts. Please try again later."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

const couponValidationLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 3,

    keyGenerator: (req) =>
        req.user?._id?.toString() || ipKeyGenerator(req),

    message: {
        message: "Too many coupon validation requests. Please try again later."
    },

    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = {
    registerLimiter,
    loginLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
    couponValidationLimiter,
};