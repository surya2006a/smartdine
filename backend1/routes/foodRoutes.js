const express  = require("express");
const protect  = require("../middleware/authMiddleware");
const { ownerOnly } = require("../middleware/roleMiddleware");
const { uploadFoodImage } = require("../middleware/cloudinaryUpload"); // replaces uploadMiddleware

const {
    createFood,
    getFoods,
    getFoodById,
    updateFood,
    deleteFood,
} = require("../controllers/foodController");

const router = express.Router();

router.get("/",    getFoods);
router.get("/:id", getFoodById);

router.post(
    "/",
    protect,
    ownerOnly,
    uploadFoodImage.single("image"),   // Cloudinary
    createFood
);

router.put(
    "/:id",
    protect,
    ownerOnly,
    uploadFoodImage.single("image"),   // Cloudinary
    updateFood
);

router.delete("/:id", protect, ownerOnly, deleteFood);

module.exports = router;
