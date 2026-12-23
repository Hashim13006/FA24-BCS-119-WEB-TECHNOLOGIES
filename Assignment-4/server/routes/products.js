const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// GET /api/products
router.get("/", async (req, res) => {
    try {
        const products = await Product.find().sort({ id: 1 });
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "Could not load products." });
    }
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
    const id = Number(req.params.id);

    if (isNaN(id)) {
        return res.status(400).json({ message: "Product ID must be a number." });
    }

    try {
        const product = await Product.findOne({ id: id });

        if (!product) {
            return res.status(404).json({ message: "Product not found." });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "Could not load product." });
    }
});

module.exports = router;
