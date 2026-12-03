// middleware/restaurantOpen.js — NEW FILE
// Drop this middleware on the placeOrder route.
// Checks: manual isOpen flag + holiday closures.

const RestaurantSettings = require("../models/RestaurantSettings");

const restaurantOpen = async (req, res, next) => {
    try {
        const settings = await RestaurantSettings.findOne();

        // If no settings document exists yet, default to open
        if (!settings) return next();

        // 1. Manual closed toggle
        if (!settings.isOpen) {
            return res.status(503).json({
                message: "The restaurant is currently closed. Please check back later.",
                isOpen: false,
            });
        }

        // 2. Holiday / closure check
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const isClosed = settings.closures.some((closure) => {
            const start = new Date(closure.startDate);
            const end   = new Date(closure.endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            return today >= start && today <= end;
        });

        if (isClosed) {
            return res.status(503).json({
                message: "The restaurant is closed today. We'll be back soon!",
                isOpen: false,
            });
        }

        next();
    } catch (error) {
        next(error);
    }
};

module.exports = restaurantOpen;
