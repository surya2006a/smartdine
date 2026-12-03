const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            trim: true,
            minlength: [2, "Category name must be at least 2 characters"],
            maxlength: [50, "Category name cannot exceed 50 characters"],
        },

        normalizedName: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },

        image: {
            type: String,
            default: "",
        },

        imagePublicId: {
            type: String,
            default: "",
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        sortOrder: {
            type: Number,
            default: 0,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

categorySchema.pre("validate", function () {
    if (this.name) {
        this.name = this.name.trim();
        this.normalizedName = this.name.toLowerCase();
    }
});

module.exports = mongoose.model("Category", categorySchema);