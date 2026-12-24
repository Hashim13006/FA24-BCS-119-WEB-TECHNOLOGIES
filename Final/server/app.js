
const express = require("express");
const path = require("path");

const app = express();

// Middleware
app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.path}`);
    next();
});

// Load API routes
console.log("Loading products routes...");
app.use("/api/products", require("./routes/products"));

console.log("Loading authentication routes...");
app.use("/api/auth", require("./routes/auth"));

console.log("Loading orders routes...");
app.use("/api/orders", require("./routes/orders"));

console.log("All routes loaded successfully.");

// Unknown API routes
app.use("/api", (req, res) => {
    res.status(404).json({
        message: "API route not found."
    });
});

// Serve frontend
app.use(express.static(path.join(__dirname, "../Front-end")));

// Handle server errors
app.use((err, req, res, next) => {
    console.error("Server error:", err);

    res.status(err.status || 500).json({
        message: err.message || "Internal server error."
    });
});

module.exports = app;
