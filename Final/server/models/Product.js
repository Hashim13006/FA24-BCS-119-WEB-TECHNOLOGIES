const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        id: { type: Number, required: true, unique: true },
        category: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        originalPrice: { type: Number, required: true },
        image: { type: String, required: true }
    },
    { id: false, versionKey: false }
);

module.exports = mongoose.model("Product", productSchema);
