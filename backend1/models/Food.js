// models/Food.js
// Changes from your original:
//   - price: added min: 0 so negative prices are rejected by Mongoose itself
//   - name, description, category: added trim + minlength so empty strings fail
//   - image: kept as-is (optional, filled by Multer)
//   - isAvailable: unchanged

const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Food name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
        },

        description: {
            type: String,
            required: [true, "Description is required"],
            trim: true,
            minlength: [5, "Description must be at least 5 characters"],
        },

        price: {
            type: Number,
            required: [true, "Price is required"],
            min: [0, "Price cannot be negative"],
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: [true, "Category is required"],
        },
        foodType: {
            type: String,
            enum: ["Veg", "Non-Veg", "Egg"],
            required: [true, "Food type is required"],
        },
        addOns: [
        {
            name: {
                type: String,
                required: true,
                trim: true,
            },
            price: {
                type: Number,
                required: true,
                min: 0,
            },
        },
    ],

        image: {
            type: String,
            default: "",
        },
        imagePublicId: {
           type: String,
            default: "",
        },

        isAvailable: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Food", foodSchema);
