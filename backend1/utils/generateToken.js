// utils/generateToken.js
// Changes from original:
//   + generateAccessToken  — short-lived 15 min JWT (replaces old generateToken)
//   + generateRefreshToken — long-lived 7 day random token (NOT a JWT)
// The old generateToken export is kept as an alias so nothing else breaks.

const jwt    = require("jsonwebtoken");
const crypto = require("crypto");

// Short-lived access token — goes in Authorization header
const generateAccessToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
};

// Refresh token — a random 64-byte hex string, NOT a JWT
// We store a bcrypt hash of this in the DB; the raw value goes in the cookie
const generateRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// Kept for backward compat — old callers that import generateToken still work
const generateToken = generateAccessToken;

module.exports = { generateToken, generateAccessToken, generateRefreshToken };
