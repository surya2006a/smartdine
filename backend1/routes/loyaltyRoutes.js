// routes/loyaltyRoutes.js — NEW FILE

const express  = require("express");
const protect  = require("../middleware/authMiddleware");
const { customerOnly } = require("../middleware/roleMiddleware");
const { getBalance, getHistory } = require("../controllers/loyaltyController");

const router = express.Router();

router.get("/balance", protect, customerOnly, getBalance);
router.get("/history", protect, customerOnly, getHistory);

module.exports = router;
