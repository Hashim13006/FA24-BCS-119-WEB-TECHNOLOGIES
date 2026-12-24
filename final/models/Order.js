const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    items: [
        {
            productId: String,
            name: String,
            price: Number,
            quantity: Number
        }
    ],
    total: Number,
    shipping: {
        name: String,
        email: String,
        phone: String,
        address: String
    },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Order", orderSchema);
