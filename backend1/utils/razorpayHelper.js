// utils/razorpayHelper.js
// Razorpay setup and HMAC signature verification.
const Razorpay = require("razorpay");
const crypto = require("crypto");

const hasRazorpayKeys = Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
const razorpay = hasRazorpayKeys ? new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
}) : null;

if (!hasRazorpayKeys) {
    console.warn("Razorpay is disabled: add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable payments.");
}

const verifyRazorpaySignature = (razorpay_order_id, razorpay_payment_id, razorpay_signature) => {
    if (!hasRazorpayKeys || !razorpay_signature) return false;
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(body).digest("hex");
    const expectedBuffer = Buffer.from(expected);
    const signatureBuffer = Buffer.from(razorpay_signature);
    return expectedBuffer.length === signatureBuffer.length && crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
};

module.exports = { razorpay, verifyRazorpaySignature };
