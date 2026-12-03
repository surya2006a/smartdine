const User = require("../models/User");
const Food = require("../models/Food");

// POST /api/favorites/:foodId
const addFavorite = async (req, res) => {
    try {
        const { foodId } = req.params;
        const mongoose = require("mongoose");

        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                message: "Invalid food id",
            });
        }
        const food = await Food.findById(foodId);

        if (!food) {
            return res.status(404).json({
                message: "Food not found",
            });
        }

        const user = await User.findById(req.user._id);

        const alreadyFavorite = user.favorites.some(
            (id) => id.toString() === foodId
        );

        if (alreadyFavorite) {
            return res.status(400).json({
                message: "Food already in favorites",
            });
        }

        user.favorites.push(foodId);

        await user.save();

        res.status(200).json({
            message: "Added to favorites",
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// DELETE /api/favorites/:foodId
const removeFavorite = async (req, res) => {
    try {
        const { foodId } = req.params;

        const user = await User.findById(req.user._id);

        user.favorites = user.favorites.filter(
            (id) => id.toString() !== foodId
        );

        await user.save();

        res.status(200).json({
            message: "Removed from favorites",
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// GET /api/favorites
// GET /api/favorites
const getFavorites = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: "favorites",
                populate: {
                    path: "category",
                    select: "name image isActive",
                },
            });

        res.status(200).json(user.favorites);
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

// GET /api/favorites/check/:foodId
const checkFavorite = async (req, res) => {
    try {
        const { foodId } = req.params;

        const user = await User.findById(req.user._id);

        const isFavorite = user.favorites.some(
            (id) => id.toString() === foodId
        );

        res.status(200).json({
            isFavorite,
        });
    } catch (error) {
        res.status(500).json({
            message: error.message,
        });
    }
};

module.exports = {
    addFavorite,
    removeFavorite,
    getFavorites,
    checkFavorite,
};