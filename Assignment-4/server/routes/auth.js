const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// POST /api/auth/register
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password || !email.includes("@") || password.length < 8) {
        return res.status(400).json({
            message: "Enter a name, a valid email, and a password of at least 8 characters."
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);

        await User.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash: passwordHash
        });

        res.status(201).json({ message: "Account created. You can now log in." });
    } catch (error) {
        // 11000 = duplicate email
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        res.status(500).json({ message: "Could not create account." });
    }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};

    if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: "Incorrect email or password." });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.status(200).json({
            message: "Login successful.",
            token: token,
            user: { name: user.name, email: user.email }
        });
    } catch (error) {
        res.status(500).json({ message: "Could not log in." });
    }
});

module.exports = router;