const mongoose = require("mongoose");
const dotenv = require("dotenv");

dotenv.config();

const Category = require("../models/Category");

const migrateCategories = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB connected");
        console.log("Starting category migration...");

        // Use raw collection because Food.category schema is now ObjectId,
        // while old MongoDB documents still contain category strings.
        const foodsCollection = mongoose.connection.collection("foods");

        const foods = await foodsCollection
            .find({
                category: { $type: "string" },
            })
            .toArray();

        console.log(`Found ${foods.length} foods to migrate`);

        let migrated = 0;
        let skipped = 0;

        for (const food of foods) {
            const categoryName = food.category?.trim();

            if (!categoryName) {
                console.log(
                    `Skipping ${food.name || food._id}: empty category`
                );
                skipped++;
                continue;
            }

            const normalizedName = categoryName.toLowerCase();

            // Find existing category first
            let category = await Category.findOne({
                normalizedName,
            });

            // Create category if it doesn't exist
            if (!category) {
                try {
                    category = await Category.create({
                        name: categoryName,
                        normalizedName,
                        isActive: true,
                        sortOrder: 0,
                    });

                    console.log(
                        `Created category: ${categoryName}`
                    );
                } catch (error) {
                    // Handles the rare case where another operation
                    // created the same category simultaneously.
                    if (error.code === 11000) {
                        category = await Category.findOne({
                            normalizedName,
                        });
                    } else {
                        throw error;
                    }
                }
            }

            if (!category) {
                console.log(
                    `Could not resolve category for ${food.name || food._id}`
                );
                skipped++;
                continue;
            }

            // Replace old string category with Category ObjectId
            await foodsCollection.updateOne(
                { _id: food._id },
                {
                    $set: {
                        category: category._id,
                    },
                }
            );

            console.log(
                `Migrated: ${food.name || food._id} -> ${category.name}`
            );

            migrated++;
        }

        console.log("\nMigration complete");
        console.log(`Migrated: ${migrated}`);
        console.log(`Skipped: ${skipped}`);

        await mongoose.disconnect();
        process.exit(0);

    } catch (error) {
        console.error("Category migration failed:", error);

        await mongoose.disconnect().catch(() => {});

        process.exit(1);
    }
};

migrateCategories();