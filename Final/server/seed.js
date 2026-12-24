require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./products.json");

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    await Product.deleteMany();
    await Product.insertMany(products);

    console.log(`Seeded ${products.length} products.`);
    await mongoose.disconnect();
}

seed();
