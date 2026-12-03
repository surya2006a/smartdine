// routes/analyticsRoutes.js — NEW FILE

const express  = require("express");
const protect  = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/roleMiddleware");
const { getAnalytics } = require("../controllers/analyticsController");

const router = express.Router();

// GET /api/analytics?startDate=2024-01-01&endDate=2024-01-31
router.get("/", protect, ownerOnly, getAnalytics);

module.exports = router;
