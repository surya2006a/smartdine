// routes/settingsRoutes.js — NEW FILE

const express  = require("express");
const protect  = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/roleMiddleware");
const validateRequest = require("../middleware/validateRequest");

const {
    getSettings,
    updateSettings,
    addClosure,
    deleteClosure,
} = require("../controllers/settingsController");

const router = express.Router();

// Public — customers need this on homepage
router.get("/", getSettings);

// Owner only
router.put("/", protect, ownerOnly, updateSettings);
router.post("/closures", protect, ownerOnly, addClosure);
router.delete( "/closures/:closureId", protect, ownerOnly, deleteClosure);

module.exports = router;
