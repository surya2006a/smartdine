const { body } = require("express-validator");

const validateCouponValidator = [
    body("code")
        .trim()
        .notEmpty()
        .withMessage("Coupon code is required"),

    body("orderTotal")
        .isFloat({ min: 0 })
        .withMessage("Order total must be a valid amount"),
];

module.exports = {
    validateCouponValidator,
};