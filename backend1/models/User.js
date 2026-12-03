// models/User.js
// Changes from previous version:
//   + profilePicture field (Cloudinary URL)
//   + loyaltyPoints field (default 0)
//   + refreshTokens array (stores hashed refresh tokens for multi-device support with single-device logout)
// Everything else is UNCHANGED.

const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const addressSchema = new mongoose.Schema(
    {
        label:   { type: String, required: [true, "Address label is required"], trim: true },
        address: { type: String, required: [true, "Street address is required"], trim: true },
        city:    { type: String, required: [true, "City is required"], trim: true },
        state:   { type: String, required: [true, "State is required"], trim: true },
        pincode: { type: String, required: [true, "Pincode is required"], trim: true },
    },
    { _id: true }
);

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
        },

        email: {
            type: String,
            required: true,
            unique: true,
        },

        password: {
            type: String,
            required: true,
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            unique: true,
            trim: true,
        },

        // NEW — Cloudinary URL, empty string means no picture set
        profilePicture: {
            type: String,
            default: "",
        },

        addresses: {
            type: [addressSchema],
            default: [],
        },

        role: {
            type: String,
            enum: ["customer", "owner"],
            default: "customer",
        },

        // NEW — loyalty points balance
        loyaltyPoints: {
            type: Number,
            default: 0,
            min: 0,
        },
        usedCoupons: {
            type: [String],
            default: [],
        },

        // NEW — stores hashed refresh tokens (one per device/session)
        // When user logs out from a device, that token is removed from this array
        refreshTokens: {
            type: [String],
            default: [],
        },

        // NEW — saved food items (array of Food ObjectIds)
        favorites: {
            type: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Food",
            }],
            default: [],
        },
        isVerified: {
            type: Boolean,
            default: false,
        },

        emailOtp: {
            type: String,
            default: null,
        },

        emailOtpExpire: {
            type: Date,
            default: null,
        },
        resetPasswordToken:  { type: String, default: null },
        resetPasswordExpire: { type: Date,   default: null },
    },
    { timestamps: true }
);

// UNCHANGED
userSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    const salt    = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

// UNCHANGED
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model("User", userSchema);
