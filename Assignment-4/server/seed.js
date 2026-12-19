require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./products.json");

async function seed() {
    if (!process.env.MONGO_URI) {
        throw new Error("Set MONGO_URI in server/.env.");
    }

    await mongoose.connect(process.env.MONGO_URI);
    await Product.init();

    for (const product of products) {
        await Product.updateOne(
            { id: product.id },
            { $set: product },
            { upsert: true, runValidators: true }
        );
    }

    console.log(`Seeded ${products.length} products.`);
    await mongoose.disconnect();
}

seed().catch(async (error) => {
    console.error("Seed failed:", error.message);
    await mongoose.disconnect();
    process.exit(1);
});