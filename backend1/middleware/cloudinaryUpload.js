// middleware/cloudinaryUpload.js — NEW FILE
// Replaces uploadMiddleware.js for Cloudinary storage.
// Uses multer-storage-cloudinary so the API stays identical —
// routes still call upload.single("image"), nothing else changes.
//
// Install: npm install cloudinary multer-storage-cloudinary
//
// Add to .env:
//   CLOUDINARY_CLOUD_NAME=your_cloud_name
//   CLOUDINARY_API_KEY=your_api_key
//   CLOUDINARY_API_SECRET=your_api_secret

const multer      = require("multer");
const cloudinary  = require("cloudinary").v2;
const { CloudinaryStorage } = require("multer-storage-cloudinary");
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
// ─── Food image storage ───────────────────────────────────────────────────────
const foodStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder:         "food-delivery/foods",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 800, height: 600, crop: "limit", quality: "auto" }],
    },
});
// ─── Category image storage ───────────────────────────────────────────────────
const categoryStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: "food-delivery/categories",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [
            {
                width: 600,
                height: 400,
                crop: "limit",
                quality: "auto",
            },
        ],
    },
});
// ─── Profile picture storage ──────────────────────────────────────────────────
const profileStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder:         "food-delivery/profiles",
        allowed_formats: ["jpg", "jpeg", "png", "webp"],
        transformation: [{ width: 400, height: 400, crop: "fill", gravity: "face", quality: "auto" }],
    },
});

const uploadFoodImage    = multer({ storage: foodStorage });
const uploadProfileImage = multer({ storage: profileStorage });
const uploadCategoryImage = multer({ storage: categoryStorage });

// ─── Helper: delete a file from Cloudinary by its URL ────────────────────────
// Used by foodController when updating or deleting a food item.
const deleteFromCloudinary = async (imageUrl) => {
    if (!imageUrl || !imageUrl.includes("cloudinary.com")) return;

    try {
        // Extract the public_id from the URL
        // URL format: https://res.cloudinary.com/<cloud>/image/upload/v123/<folder>/<public_id>.<ext>
        const parts    = imageUrl.split("/");
        const filename = parts[parts.length - 1];                        // e.g. "abc123.jpg"
        const folder   = parts[parts.length - 2];                        // e.g. "foods"
        const publicId = `food-delivery/${folder}/${filename.split(".")[0]}`;

        await cloudinary.uploader.destroy(publicId);
    } catch (err) {
        console.error("Cloudinary delete failed:", err.message);
    }
};

module.exports = { uploadFoodImage, uploadProfileImage, uploadCategoryImage, deleteFromCloudinary, cloudinary };
