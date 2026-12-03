// controllers/settingsController.js — NEW FILE

const RestaurantSettings = require("../models/RestaurantSettings");

// ─── Helper: get or seed the single settings document ─────────────────────────
const getOrCreateSettings = async () => {
    let settings = await RestaurantSettings.findOne();
    if (!settings) {
        settings = await RestaurantSettings.create({});
    }
    return settings;
};

// ─── GET /api/settings ────────────────────────────────────────────────────────
// Public — customers need this to know if restaurant is open,
// and which order types are available.
const getSettings = async (req, res) => {
    try {
        const settings = await getOrCreateSettings();

        // Check if today falls in a closure period
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const activeClosure = settings.closures.find((c) => {
            const start = new Date(c.startDate);
            const end   = new Date(c.endDate);
            start.setHours(0, 0, 0, 0);
            end.setHours(23, 59, 59, 999);
            return today >= start && today <= end;
        });

        res.status(200).json({
            restaurantName:      settings.restaurantName,
            isOpen:              settings.isOpen && !activeClosure,
            closureReason:       activeClosure ? activeClosure.reason || "Holiday" : null,
            deliveryEnabled:     settings.deliveryEnabled,
            dineInEnabled:       settings.dineInEnabled,
            defaultPrepTime:     settings.defaultPrepTime,
            defaultDeliveryTime: settings.defaultDeliveryTime,
            deliveryRadius:      settings.deliveryRadius,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── PUT /api/settings ────────────────────────────────────────────────────────
// Owner only — update any settings field
const updateSettings = async (req, res) => {
    try {
        const settings = await getOrCreateSettings();

        const fields = [
            "restaurantName", "isOpen", "deliveryEnabled",
            "dineInEnabled", "defaultPrepTime", "defaultDeliveryTime", "deliveryRadius",
        ];

        fields.forEach((field) => {
            if (req.body[field] !== undefined) {
                settings[field] = req.body[field];
            }
        });

        await settings.save();

        res.status(200).json(settings);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── POST /api/settings/closures ─────────────────────────────────────────────
// Owner adds a holiday / closure date or range
const addClosure = async (req, res) => {
    try {
        const { startDate, endDate, reason } = req.body;

        const start = new Date(startDate);
        const end   = new Date(endDate);

        if (end < start) {
            return res.status(400).json({ message: "endDate cannot be before startDate" });
        }

        const settings = await getOrCreateSettings();

        settings.closures.push({ startDate: start, endDate: end, reason: reason || "" });
        await settings.save();

        res.status(201).json(settings.closures);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE /api/settings/closures/:closureId ─────────────────────────────────
const deleteClosure = async (req, res) => {
    try {
        const settings = await getOrCreateSettings();
        const closure  = settings.closures.id(req.params.closureId);

        if (!closure) {
            return res.status(404).json({ message: "Closure not found" });
        }

        closure.deleteOne();
        await settings.save();

        res.status(200).json(settings.closures);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getSettings, updateSettings, addClosure, deleteClosure };
