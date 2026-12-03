const Food = require("../models/Food");
const Cart = require("../models/Cart");
const Category = require("../models/Category");
const { cloudinary } = require("../middleware/cloudinaryUpload");


// ─── POST /api/foods ──────────────────────────────────────────────────────────
const createFood = async (req, res, next) => {
    try {
        const category = await Category.findById(req.body.category);

        if (!category) {
            res.status(400);
            return next(new Error("Invalid category"));
        }

        if (!category.isActive) {
            res.status(400);
            return next(new Error("Cannot add food to an inactive category"));
        }

        const food = await Food.create({
            name: req.body.name,
            description: req.body.description,
            price: req.body.price,
            category: category._id,
            foodType: req.body.foodType,

            addOns: req.body.addOns
                ? JSON.parse(req.body.addOns)
                : [],

            image: req.file ? req.file.path : "",
            imagePublicId: req.file ? req.file.filename : "",

            isAvailable: req.body.isAvailable === "true",
        });

        await food.populate("category", "name image isActive");

        res.status(201).json(food);
    } catch (error) {
        next(error);
    }
};


// ─── GET /api/foods ───────────────────────────────────────────────────────────
const getFoods = async (req, res, next) => {
    try {
        const page = Math.max(
            1,
            parseInt(req.query.page) || 1
        );

        const limit = Math.max(
            1,
            parseInt(req.query.limit) || 10
        );

        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.search) {
            filter.name = {
                $regex: req.query.search,
                $options: "i",
            };
        }

        // Category is now an ObjectId
        if (req.query.category) {
            filter.category = req.query.category;
        }

        if (req.query.foodType) {
            filter.foodType = {
                $regex: `^${req.query.foodType}$`,
                $options: "i",
            };
        }

        const [foods, total] = await Promise.all([
            Food.find(filter)
                .populate("category", "name image isActive")
                .skip(skip)
                .limit(limit),

            Food.countDocuments(filter),
        ]);

        res.json({
            foods,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
        });
    } catch (error) {
        next(error);
    }
};


// ─── GET /api/foods/:id ───────────────────────────────────────────────────────
const getFoodById = async (req, res, next) => {
    try {
        const food = await Food.findById(req.params.id)
            .populate("category", "name image isActive");

        if (!food) {
            res.status(404);
            return next(new Error("Food not found"));
        }

        res.json(food);
    } catch (error) {
        next(error);
    }
};


// ─── PUT /api/foods/:id ───────────────────────────────────────────────────────
const updateFood = async (req, res, next) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            res.status(404);
            return next(new Error("Food not found"));
        }

        food.name =
            req.body.name || food.name;

        food.description =
            req.body.description || food.description;

        food.price =
            req.body.price !== undefined
                ? req.body.price
                : food.price;

        food.foodType =
            req.body.foodType || food.foodType;

        // Change category only when one was submitted
        if (req.body.category) {
            const category = await Category.findById(
                req.body.category
            );

            if (!category) {
                res.status(400);
                return next(new Error("Invalid category"));
            }

            if (!category.isActive) {
                res.status(400);
                return next(
                    new Error(
                        "Cannot move food to an inactive category"
                    )
                );
            }

            food.category = category._id;
        }

        food.isAvailable =
            req.body.isAvailable !== undefined
                ? req.body.isAvailable === "true"
                : food.isAvailable;

        if (req.body.addOns) {
            food.addOns = JSON.parse(req.body.addOns);
        }

        // Replace food image
        if (req.file) {
            if (food.imagePublicId) {
                await cloudinary.uploader.destroy(
                    food.imagePublicId
                );
            }

            food.image = req.file.path;
            food.imagePublicId = req.file.filename;
        }

        const updatedFood = await food.save();

        // Remove unavailable food from carts
        if (!updatedFood.isAvailable) {
            await Cart.updateMany(
                {},
                {
                    $pull: {
                        items: {
                            food: updatedFood._id,
                        },
                    },
                }
            );
        }

        await updatedFood.populate(
            "category",
            "name image isActive"
        );

        res.json(updatedFood);
    } catch (error) {
        next(error);
    }
};


// ─── DELETE /api/foods/:id ────────────────────────────────────────────────────
const deleteFood = async (req, res, next) => {
    try {
        const food = await Food.findById(req.params.id);

        if (!food) {
            res.status(404);
            return next(new Error("Food not found"));
        }

        if (food.imagePublicId) {
            try {
                await cloudinary.uploader.destroy(
                    food.imagePublicId
                );
            } catch (err) {
                console.error(
                    "Cloudinary delete failed:",
                    err.message
                );
            }
        }

        await Cart.updateMany(
            {},
            {
                $pull: {
                    items: {
                        food: food._id,
                    },
                },
            }
        );

        await food.deleteOne();

        res.json({
            message: "Food deleted",
        });
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createFood,
    getFoods,
    getFoodById,
    updateFood,
    deleteFood,
};