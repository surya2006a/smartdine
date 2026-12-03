const express    = require("express");
const protect    = require("../middleware/authMiddleware");
const validateRequest = require("../middleware/validateRequest");
const { uploadProfileImage } = require("../middleware/cloudinaryUpload");

const {
    registerLimiter,
    loginLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
} = require("../middleware/rateLimiter");

const {
    registerValidator,
    loginValidator,
    forgotPasswordValidator,
    resetPasswordValidator,
} = require("../validators/authValidator");

const {
    registerUser,
    loginUser,
    verifyEmail,
    resendOtp,
    refreshToken,
    logoutUser,
    getProfile,
    updateProfile,
    forgotPassword,
    resetPassword,
} = require("../controllers/authController");

const router = express.Router();

// ── Existing routes (unchanged) ───────────────────────────────────────────────
router.post("/register",              registerLimiter,       registerValidator,       validateRequest, registerUser);
router.post("/verify-email", verifyEmail);
router.post("/resend-otp", resendOtp);
router.post("/login",                 loginLimiter,          loginValidator,          validateRequest, loginUser);
router.post("/forgot-password",       forgotPasswordLimiter, forgotPasswordValidator, validateRequest, forgotPassword);
router.post("/reset-password/:token", resetPasswordLimiter,  resetPasswordValidator,  validateRequest, resetPassword);

// ── New routes ────────────────────────────────────────────────────────────────
router.post("/refresh-token", refreshToken);
router.post("/logout",        protect, logoutUser);
router.get( "/profile",       protect, getProfile);
router.put( "/profile",       protect, uploadProfileImage.single("profilePicture"), updateProfile);

module.exports = router;
