const Category = require("../models/Category");
const Food = require("../models/Food");
const { cloudinary } = require("../middleware/cloudinaryUpload");

// ─── POST /api/categories ─────────────────────────────────────────────────────
const createCategory = async (req, res, next) => {
    try {
        const name = req.body.name?.trim();

        if (!name) {
            res.status(400);
            return next(new Error("Category name is required"));
        }

        const normalizedName = name.toLowerCase();

        const existingCategory = await Category.findOne({ normalizedName });

        if (existingCategory) {
            res.status(400);
            return next(new Error("Category already exists"));
        }

        const category = await Category.create({
            name,
            normalizedName,

            image: req.file ? req.file.path : "",
            imagePublicId: req.file ? req.file.filename : "",

            isActive:
                req.body.isActive !== undefined
                    ? req.body.isActive === "true"
                    : true,

            sortOrder:
                req.body.sortOrder !== undefined
                    ? Number(req.body.sortOrder)
                    : 0,
        });

        res.status(201).json(category);
    } catch (error) {
        if (error.code === 11000) {
            res.status(400);
            return next(new Error("Category already exists"));
        }

        next(error);
    }
};


// ─── GET /api/categories ──────────────────────────────────────────────────────
// Customer endpoint
// Only returns active categories that have at least one available food.
const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find({
            isActive: true,
        }).sort({
            sortOrder: 1,
            name: 1,
        });

        const categoryIds = categories.map((category) => category._id);

        // NOTE:
        // This will work after Food.category is changed to Category ObjectId.
        const categoriesWithFoods = await Food.distinct("category", {
            category: { $in: categoryIds },
            isAvailable: true,
        });

        const categoriesWithFoodsSet = new Set(
            categoriesWithFoods.map((id) => id.toString())
        );

        const visibleCategories = categories.filter((category) =>
            categoriesWithFoodsSet.has(category._id.toString())
        );

        res.json(visibleCategories);
    } catch (error) {
        next(error);
    }
};


// ─── GET /api/categories/manage ───────────────────────────────────────────────
// Owner endpoint
// Returns all categories including inactive and empty categories.
const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({
            sortOrder: 1,
            name: 1,
        });

        res.json(categories);
    } catch (error) {
        next(error);
    }
};


// ─── PUT /api/categories/:id ──────────────────────────────────────────────────
const updateCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            res.status(404);
            return next(new Error("Category not found"));
        }

        // Update name
        if (req.body.name !== undefined) {
            const name = req.body.name.trim();

            if (!name) {
                res.status(400);
                return next(new Error("Category name is required"));
            }

            const normalizedName = name.toLowerCase();

            const duplicateCategory = await Category.findOne({
                normalizedName,
                _id: { $ne: category._id },
            });

            if (duplicateCategory) {
                res.status(400);
                return next(new Error("Category already exists"));
            }

            category.name = name;
            category.normalizedName = normalizedName;
        }

        // Update active status
        if (req.body.isActive !== undefined) {
            category.isActive = req.body.isActive === "true";
        }

        // Update sort order
        if (req.body.sortOrder !== undefined) {
            category.sortOrder = Number(req.body.sortOrder);
        }

        // Replace category image
        if (req.file) {
            if (category.imagePublicId) {
                try {
                    await cloudinary.uploader.destroy(
                        category.imagePublicId
                    );
                } catch (err) {
                    console.error(
                        "Cloudinary category image delete failed:",
                        err.message
                    );
                }
            }

            category.image = req.file.path;
            category.imagePublicId = req.file.filename;
        }

        const updatedCategory = await category.save();

        res.json(updatedCategory);
    } catch (error) {
        if (error.code === 11000) {
            res.status(400);
            return next(new Error("Category already exists"));
        }

        next(error);
    }
};


// ─── DELETE /api/categories/:id ───────────────────────────────────────────────
const deleteCategory = async (req, res, next) => {
    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            res.status(404);
            return next(new Error("Category not found"));
        }

        // Prevent deletion if foods still belong to this category.
        const foodCount = await Food.countDocuments({
            category: category._id,
        });

        if (foodCount > 0) {
            res.status(400);
            return next(
                new Error(
                    "Cannot delete category because foods are assigned to it. Deactivate it or reassign the foods first."
                )
            );
        }

        // Delete category image from Cloudinary
        if (category.imagePublicId) {
            try {
                await cloudinary.uploader.destroy(
                    category.imagePublicId
                );
            } catch (err) {
                console.error(
                    "Cloudinary category image delete failed:",
                    err.message
                );
            }
        }

        await category.deleteOne();

        res.json({
            message: "Category deleted",
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createCategory,
    getCategories,
    getAllCategories,
    updateCategory,
    deleteCategory,
};