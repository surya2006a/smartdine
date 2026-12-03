// routes/addressRoutes.js  — NEW FILE
// All routes require the customer to be logged in.

const express = require("express");
const protect = require("../middleware/authMiddleware");

const {
    getAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
} = require("../controllers/addressController");

const router = express.Router();

router.get("/",              protect, getAddresses);
router.post("/",             protect, addAddress);
router.put("/:addressId",    protect, updateAddress);
router.delete("/:addressId", protect, deleteAddress);

module.exports = router;
