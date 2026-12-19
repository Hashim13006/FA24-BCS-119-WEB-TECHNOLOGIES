require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB.");
        app.listen(PORT, () => console.log(`Open http://localhost:${PORT}`));
    })
    .catch((error) => {
        console.error("Could not start server:", error.message);
    });