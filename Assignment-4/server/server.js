require("dotenv").config();

const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
    console.error("JWT_SECRET is missing. Add it to server/.env.");
    process.exit(1);
}

if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is missing. Add it to server/.env.");
    process.exit(1);
}

mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to MongoDB.");
        app.listen(PORT, () => {
            console.log(`Open http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Could not start server:", error.message);
        process.exit(1);
    });
