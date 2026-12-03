const express = require("express");
const protect = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/roleMiddleware");
const { uploadCategoryImage } = require("../middleware/cloudinaryUpload");

const {
    createCategory,
    getCategories,
    getAllCategories,
    updateCategory,
    deleteCategory,
} = require("../controllers/categoryController");

const router = express.Router();


// Customer/public route
// Only active categories containing available foods
router.get("/", getCategories);


// Owner route
// All categories including inactive/empty
router.get(
    "/manage",
    protect,
    ownerOnly,
    getAllCategories
);


// Create category
router.post(
    "/",
    protect,
    ownerOnly,
    uploadCategoryImage.single("image"),
    createCategory
);


// Update category
router.put(
    "/:id",
    protect,
    ownerOnly,
    uploadCategoryImage.single("image"),
    updateCategory
);


// Delete category
router.delete(
    "/:id",
    protect,
    ownerOnly,
    deleteCategory
);


module.exports = router;