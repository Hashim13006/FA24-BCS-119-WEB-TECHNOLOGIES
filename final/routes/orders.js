const express = require("express");
const mongoose = require("mongoose");
const requireAuth = require("../middleware/requireAuth");
const Product = require("../models/Product");
const Order = require("../models/Order");

const router = express.Router();

// POST /api/orders
router.post("/", requireAuth, async (req, res) => {
    const { items, shipping } = req.body || {};

    if (!Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ message: "Your cart is empty." });
    }

    if (!shipping || !shipping.name || !shipping.email || !shipping.phone || !shipping.address) {
        return res.status(400).json({ message: "Complete all shipping details." });
    }

    try {
        const orderItems = [];
        let total = 0;

        for (const item of items) {
            if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 99) {
                return res.status(400).json({
                    message: "Quantity must be a whole number from 1 to 99."
                });
            }

            // Use the database price, not a price sent by the browser.
            const product = mongoose.isValidObjectId(item.id) ? await Product.findById(item.id) : null;

            if (!product) {
                return res.status(404).json({
                    message: `Product ${item.id} was not found.`
                });
            }

            total += product.price * item.quantity;

            orderItems.push({
                productId: product.id.toString(),
                name: product.name,
                price: product.price,
                quantity: item.quantity
            });
        }

        const order = await Order.create({
            user: req.userId,
            items: orderItems,
            total: Math.round(total * 100) / 100,
            shipping: {
                name: shipping.name,
                email: shipping.email,
                phone: shipping.phone,
                address: shipping.address
            }
        });

        res.status(201).json({
            message: "Order created successfully.",
            orderId: order._id,
            total: order.total
        });
    } catch (error) {
        res.status(500).json({ message: "Could not create order." });
    }
});

module.exports = router;
