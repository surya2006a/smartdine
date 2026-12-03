// controllers/addressController.js  — NEW FILE
// Manages the addresses sub-array on the User document.
// Max 3 addresses per user enforced here.

const User = require("../models/User");

// ─── GET /api/addresses ───────────────────────────────────────────────────────
const getAddresses = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("addresses");

        res.status(200).json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── POST /api/addresses ──────────────────────────────────────────────────────
const addAddress = async (req, res) => {
    try {
        const { label, address, city, state, pincode } = req.body;

        const user = await User.findById(req.user._id);

        if (user.addresses.length >= 3) {
            return res.status(400).json({
                message: "You can save a maximum of 3 addresses. Please delete one before adding a new one.",
            });
        }

        user.addresses.push({ label, address, city, state, pincode });

        await user.save({ validateModifiedOnly: true });

        res.status(201).json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── PUT /api/addresses/:addressId ───────────────────────────────────────────
const updateAddress = async (req, res) => {
    try {
        const { addressId } = req.params;
        const { label, address, city, state, pincode } = req.body;

        const user = await User.findById(req.user._id);

        const addr = user.addresses.id(addressId);

        if (!addr) {
            return res.status(404).json({ message: "Address not found" });
        }

        if (label)   addr.label   = label;
        if (address) addr.address = address;
        if (city)    addr.city    = city;
        if (state)   addr.state   = state;
        if (pincode) addr.pincode = pincode;

        await user.save({ validateModifiedOnly: true });

        res.status(200).json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ─── DELETE /api/addresses/:addressId ────────────────────────────────────────
const deleteAddress = async (req, res) => {
    try {
        const { addressId } = req.params;

        const user = await User.findById(req.user._id);

        const addr = user.addresses.id(addressId);

        if (!addr) {
            return res.status(404).json({ message: "Address not found" });
        }

        // Mongoose subdocument remove method
        addr.deleteOne();

        await user.save({ validateModifiedOnly: true });

        res.status(200).json(user.addresses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
};
