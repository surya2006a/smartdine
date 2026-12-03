// models/RestaurantSettings.js — NEW FILE
// Single document — always fetched with findOne().
// On first boot, the settingsController seeds a default document.

const mongoose = require("mongoose");

const closureDateSchema = new mongoose.Schema(
    {
        // For a single day:  startDate === endDate
        // For a range:       startDate < endDate
        startDate: { type: Date, required: true },
        endDate:   { type: Date, required: true },
        reason:    { type: String, default: "" },
    },
    { _id: true }
);

const settingsSchema = new mongoose.Schema(
    {
        restaurantName:      { type: String, default: "Our Restaurant" },

        // Manual open/close toggle (owner flips this anytime)
        isOpen:              { type: Boolean, default: true },

        // Feature toggles
        deliveryEnabled:     { type: Boolean, default: true },
        dineInEnabled:       { type: Boolean, default: true },

        // Operational defaults shown to customers
        defaultPrepTime:     { type: Number, default: 20 },   // minutes
        defaultDeliveryTime: { type: Number, default: 40 },   // minutes
        deliveryRadius:      { type: Number, default: 10 },   // km

        // Holiday / closure date ranges
        closures:            { type: [closureDateSchema], default: [] },
    },
    { timestamps: true }
);

module.exports = mongoose.model("RestaurantSettings", settingsSchema);
