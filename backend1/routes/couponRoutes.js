// routes/couponRoutes.js  — NEW FILE

const express = require("express");
const protect = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
    couponValidationLimiter,
} = require("../middleware/rateLimiter");

const {
    validateCouponValidator,
} = require("../validators/couponValidator");

const {
    ownerOnly,
    customerOnly,
} = require("../middleware/roleMiddleware");

const {
    createCoupon,
    getAllCoupons,
    getAvailableCoupons,
    updateCoupon,
    deleteCoupon,
    validateCoupon,
} = require("../controllers/couponController");

const router = express.Router();

// Owner — full CRUD
router.post("/",    protect, ownerOnly,    createCoupon);
router.get("/",     protect, ownerOnly,    getAllCoupons);
router.get("/available",protect,customerOnly,getAvailableCoupons);
router.put("/:id",  protect, ownerOnly,    updateCoupon);
router.delete("/:id", protect, ownerOnly,  deleteCoupon);

// Customer — validate a coupon before checkout (no DB write)
router.post(
    "/validate",
    protect,
    customerOnly,
    couponValidationLimiter,
    validateCouponValidator,
    validateRequest,
    validateCoupon
);

module.exports = router;
