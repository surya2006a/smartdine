// controllers/authController.js
// Changes from previous version:
//   + loginUser now issues access token (15m) + refresh token (HttpOnly cookie)
//   + registerUser same — issues both tokens on signup
//   + refreshToken  — new endpoint, rotates refresh token
//   + logoutUser    — new endpoint, revokes current device refresh token
//   + getProfile    — new endpoint, returns current user profile
//   + updateProfile — new endpoint, supports profilePicture via Cloudinary
// forgotPassword and resetPassword are UNCHANGED.

const jwt      = require("jsonwebtoken");
const bcrypt   = require("bcryptjs");
const User     = require("../models/User");
const { generateAccessToken, generateRefreshToken } = require("../utils/generateToken");
const sendEmail = require("../utils/sendEmail");
const generateOtp = () => {return Math.floor(100000 + Math.random() * 900000).toString();};

// ─── Cookie options ───────────────────────────────────────────────────────────
const REFRESH_COOKIE_OPTIONS = {
    httpOnly:  true,                                    // JS cannot read this cookie
    secure:    process.env.NODE_ENV === "production",  // HTTPS only in prod
    sameSite:  "strict",
    maxAge:    7 * 24 * 60 * 60 * 1000,               // 7 days in ms
};

// ─── Helper: hash refresh token before storing ────────────────────────────────
const hashToken = async (token) => {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(token, salt);
};

// ─── Helper: set both tokens and send response ────────────────────────────────
const sendTokenResponse = async (user, statusCode, res) => {
    const accessToken  = generateAccessToken(user._id);
    const refreshToken = generateRefreshToken();

    // Hash and store the refresh token on the user document
    const hashedRefresh = await hashToken(refreshToken);
    user.refreshTokens.push(hashedRefresh);

    // Keep max 5 sessions (oldest dropped automatically)
    if (user.refreshTokens.length > 5) {
        user.refreshTokens = user.refreshTokens.slice(-5);
    }

    await user.save({ validateModifiedOnly: true });

    // Put refresh token in HttpOnly cookie
    res.cookie("refreshToken", refreshToken, REFRESH_COOKIE_OPTIONS);

    res.status(statusCode).json({
        _id:            user._id,
        name:           user.name,
        email:          user.email,
        phone:          user.phone,
        role:           user.role,
        profilePicture: user.profilePicture,
        loyaltyPoints:  user.loyaltyPoints,
        accessToken,    // frontend stores this in memory (not localStorage)
    });
};

// ─── Register ─────────────────────────────────────────────────────────────────
const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body;

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ message: "User already exists" });
        }

        const otp = generateOtp();

        const user = await User.create({
            name,
            email,
            password,
            phone,
            emailOtp: otp,
            emailOtpExpire: new Date(Date.now() + 10 * 60 * 1000),
        });

        await sendEmail({
            to: user.email,
            subject: `Verify Your Email ${Date.now()}`,
            text: `Your verification OTP is: ${otp}\n\nThis OTP expires in 10 minutes.`,
        });

        res.status(201).json({
            message: "Registration successful. Please verify your email.",
        });

        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Login ────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: "Invalid credentials" });

        const match = await user.matchPassword(password);
        if (!match) return res.status(401).json({ message: "Invalid credentials" });
        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email first",
            });
        }

        await sendTokenResponse(user, 200, res);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Refresh Token ────────────────────────────────────────────────────────────
// POST /api/auth/refresh-token
// Reads the refresh token from HttpOnly cookie, validates it, issues new pair.
const refreshToken = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (!token) {
            return res.status(401).json({ message: "No refresh token" });
        }

        // Find user who has a matching refresh token hash
        const users = await User.find({ refreshTokens: { $exists: true, $not: { $size: 0 } } });

        let matchedUser = null;
        let matchedIndex = -1;

        for (const u of users) {
            for (let i = 0; i < u.refreshTokens.length; i++) {
                const isMatch = await bcrypt.compare(token, u.refreshTokens[i]);
                if (isMatch) {
                    matchedUser  = u;
                    matchedIndex = i;
                    break;
                }
            }
            if (matchedUser) break;
        }

        if (!matchedUser) {
            return res.status(401).json({ message: "Invalid refresh token" });
        }

        // Token rotation — remove old, add new
        matchedUser.refreshTokens.splice(matchedIndex, 1);

        // Clear old cookie before sendTokenResponse sets new one
        res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);

        await sendTokenResponse(matchedUser, 200, res);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Logout ───────────────────────────────────────────────────────────────────
// POST /api/auth/logout
// Revokes only the current device's refresh token.
const logoutUser = async (req, res) => {
    try {
        const token = req.cookies.refreshToken;

        if (token) {
            const user = await User.findById(req.user._id);

            // Remove matching hashed token
            const newTokens = [];
            for (const hashed of user.refreshTokens) {
                const isMatch = await bcrypt.compare(token, hashed);
                if (!isMatch) newTokens.push(hashed);
            }
            user.refreshTokens = newTokens;
            await user.save({ validateModifiedOnly: true });
        }

        res.clearCookie("refreshToken", REFRESH_COOKIE_OPTIONS);
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Get Profile ──────────────────────────────────────────────────────────────
// GET /api/auth/profile  (protected)
const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select(
            "-password -refreshTokens -resetPasswordToken -resetPasswordExpire"
        );
        res.status(200).json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Update Profile ───────────────────────────────────────────────────────────
// PUT /api/auth/profile  (protected)
// Supports: name, phone, profilePicture (via Cloudinary upload)
const updateProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (req.body.name)  user.name  = req.body.name;
        if (req.body.phone) user.phone = req.body.phone;

        // If a new profile picture was uploaded via Cloudinary middleware
        if (req.file) {
            user.profilePicture = req.file.path;  // Cloudinary URL
        }

        await user.save({ validateModifiedOnly: true });

        res.status(200).json({
            _id:            user._id,
            name:           user.name,
            email:          user.email,
            phone:          user.phone,
            profilePicture: user.profilePicture,
            loyaltyPoints:  user.loyaltyPoints,
            role:           user.role,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Forgot Password (UNCHANGED) ─────────────────────────────────────────────
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(200).json({
                message: "If that email exists, a reset link has been sent",
            });
        }

        const secret     = process.env.JWT_SECRET + user.password;
        const resetToken = jwt.sign({ id: user._id }, secret, { expiresIn: "15m" });

        user.resetPasswordToken  = resetToken;
        user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000);
        await user.save({ validateModifiedOnly: true });

        const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

        await sendEmail({
            to:      user.email,
            subject: `Password Reset Request ${Date.now()}`,
            text:    `You requested a password reset.\n\nReset Link:\n${resetUrl}\n\nThis link expires in 15 minutes.`,
        });

        res.status(200).json({
            message: "If that email exists, a reset link has been sent",
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── Reset Password (UNCHANGED) ──────────────────────────────────────────────
const resetPassword = async (req, res) => {
    try {
        const { token }    = req.params;
        const { password } = req.body;

        if (!password || password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }

        let decoded;
        try { decoded = jwt.decode(token); } catch { return res.status(400).json({ message: "Invalid token" }); }

        if (!decoded || !decoded.id) return res.status(400).json({ message: "Invalid token" });

        const user = await User.findById(decoded.id);
        if (!user) return res.status(400).json({ message: "Invalid token" });

        if (!user.resetPasswordToken || user.resetPasswordToken !== token)
            return res.status(400).json({ message: "Invalid or already used token" });

        if (user.resetPasswordExpire < new Date())
            return res.status(400).json({ message: "Reset token has expired" });

        const secret = process.env.JWT_SECRET + user.password;
        try { jwt.verify(token, secret); } catch { return res.status(400).json({ message: "Invalid or expired token" }); }

        user.password            = password;
        user.resetPasswordToken  = null;
        user.resetPasswordExpire = null;
        await user.save({ validateModifiedOnly: true });

        res.status(200).json({ message: "Password reset successful" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//EMAIL VERIFICATION

const verifyEmail = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (
            !user.emailOtp ||
            user.emailOtp !== otp
        ) {
            return res.status(400).json({
                message: "Invalid OTP",
            });
        }

        if (user.emailOtpExpire < new Date()) {
            return res.status(400).json({
                message: "OTP has expired",
            });
        }

        user.isVerified = true;
        user.emailOtp = null;
        user.emailOtpExpire = null;

        await user.save({ validateModifiedOnly: true });

        res.status(200).json({
            message: "Email verified successfully",
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};


//VERIFICATION OTP

const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({
                message: "User not found",
            });
        }

        if (user.isVerified) {
            return res.status(400).json({
                message: "Email already verified",
            });
        }

        const otp = generateOtp();

        user.emailOtp = otp;
        user.emailOtpExpire = new Date(
            Date.now() + 10 * 60 * 1000
        );

        await user.save({ validateModifiedOnly: true });

        await sendEmail({
            to: user.email,
            subject: "Verify Your Email",
            text: `Your verification OTP is: ${otp}\n\nThis OTP expires in 10 minutes.`,
        });

        res.status(200).json({
            message: "OTP sent successfully",
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};


module.exports = {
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
};