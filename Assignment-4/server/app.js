const express = require("express");
const path = require("path");

const productRoutes = require("./routes/products");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");

const app = express();

app.use(express.json());

// Custom middleware: log each request.
app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// API routes
app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);

// Return JSON for unknown API routes.
app.use("/api", (req, res) => {
    return res.status(404).json({
        message: "API route not found."
    });
});

// Serve only the frontend folder, not server/.env.
app.use(express.static(path.join(__dirname, "../frontend")));

// Handle invalid JSON and other unexpected errors.
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400) {
        return res.status(400).json({ message: "Invalid JSON." });
    }

    console.error(error.message);
    return res.status(500).json({ message: "Server error." });
});

module.exports = app;