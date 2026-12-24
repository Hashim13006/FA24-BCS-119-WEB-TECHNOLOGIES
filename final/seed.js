require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./products.json"); // exactly P = 12

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.deleteMany();
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products.`);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  }
  await mongoose.disconnect();
}

seed();
