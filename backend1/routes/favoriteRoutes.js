const express = require("express");

const protect = require("../middleware/authMiddleware");
const {customerOnly,} = require("../middleware/roleMiddleware");

const {
    addFavorite,
    removeFavorite,
    getFavorites,
    checkFavorite,
} = require("../controllers/favoriteController");

const router = express.Router();

router.get(
    "/",
    protect,
    customerOnly,
    getFavorites
);

router.get(
    "/check/:foodId",
    protect,
    customerOnly,
    checkFavorite
);

router.post(
    "/:foodId",
    protect,
    customerOnly,
    addFavorite
);

router.delete(
    "/:foodId",
    protect,
    customerOnly,
    removeFavorite
);

module.exports = router;