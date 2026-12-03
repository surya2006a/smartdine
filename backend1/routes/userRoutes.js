const express = require("express");
const protect = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/roleMiddleware");

const {
    getAllUsers,
    getUserById,
} = require("../controllers/userController");

const router = express.Router();

router.get("/", protect, ownerOnly, getAllUsers);
router.get("/:id", protect, ownerOnly, getUserById);

module.exports = router;