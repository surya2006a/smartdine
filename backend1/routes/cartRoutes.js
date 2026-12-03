const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
  addToCart,
  getCart,
  updateQuantity,
  removeFromCart,
} = require("../controllers/cartController");

const router = express.Router();

router.post("/", protect, addToCart);
router.get("/", protect, getCart);
router.put("/items/:itemId", protect, updateQuantity);
router.delete("/items/:itemId", protect, removeFromCart);

module.exports = router;