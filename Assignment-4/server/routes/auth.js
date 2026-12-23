const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
const User = require("../models/User");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

function createRawToken() {
    return crypto.randomBytes(32).toString("hex");
}

function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex");
}

function getFrontendUrl(pathname) {
    const base = (process.env.FRONTEND_URL || "http://localhost:5000").replace(/\/$/, "");
    return `${base}/${pathname}`;
}

async function sendEmail({ to, subject, text, html }) {
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;

    // Development fallback: show the link in the server terminal when SMTP is not configured.
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        console.log(`\n[EMAIL NOT SENT - SMTP NOT CONFIGURED]\nTo: ${to}\nSubject: ${subject}\n${text}\n`);
        return false;
    }

    const transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT || 587),
        secure: Number(SMTP_PORT || 587) === 465,
        auth: { user: SMTP_USER, pass: SMTP_PASS }
    });

    await transporter.sendMail({
        from: SMTP_FROM || SMTP_USER,
        to,
        subject,
        text,
        html
    });
    return true;
}

const validateRegistration = validateRequest({
    name: { required: true, type: "string", minLength: 2, maxLength: 80 },
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string", minLength: 8, maxLength: 72 }
});

const validateLogin = validateRequest({
    email: { required: true, type: "string", email: true },
    password: { required: true, type: "string", minLength: 1 }
});

const validateVerificationToken = validateRequest({
    token: { required: true, type: "string", pattern: /^[a-f0-9]{64}$/i }
}, "query");

const validatePasswordReset = validateRequest({
    token: { required: true, type: "string", pattern: /^[a-f0-9]{64}$/i },
    password: { required: true, type: "string", minLength: 8, maxLength: 72 }
});

// POST /api/auth/register
router.post("/register", validateRegistration, async (req, res) => {
    const { name, email, password } = req.body || {};
    const cleanName = typeof name === "string" ? name.trim() : "";
    const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";

    if (
        cleanName.length < 2 ||
        cleanName.length > 80 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 72
    ) {
        return res.status(400).json({
            message: "Enter a valid name and email, and a password between 8 and 72 characters."
        });
    }

    try {
        const passwordHash = await bcrypt.hash(password, 12);
        const rawToken = createRawToken();

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            passwordHash,
            emailVerified: false,
            emailVerificationTokenHash: hashToken(rawToken),
            emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000)
        });

        const verificationUrl =
            `${getFrontendUrl("verify-email.html")}?token=${encodeURIComponent(rawToken)}`;

        try {
            const emailSent = await sendEmail({
                to: user.email,
                subject: "Verify your Etsy-inspired store account",
                text: `Hello ${user.name},\n\nVerify your email using this link:\n${verificationUrl}\n\nThis link expires in 24 hours.`,
                html: `<p>Hello,</p><p>Please verify your email address:</p><p><a href="${verificationUrl}">Verify email address</a></p><p>This link expires in 24 hours.</p>`
            });

            return res.status(201).json({
                message: emailSent
                    ? "Account created. Check your email for the verification link."
                    : "Account created. SMTP is not configured; use the verification link printed in the server terminal."
            });
        } catch (emailError) {
            await User.deleteOne({ _id: user._id });
            console.error("Verification email could not be sent:", emailError.message);
            return res.status(503).json({
                message: "The verification email could not be sent. Please try again later."
            });
        }

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "An account with this email already exists."
            });
        }

        console.error("Registration error:", error);
        return res.status(500).json({ message: "Could not create account." });
    }
});

// GET /api/auth/verify-email?token=...
router.get("/verify-email", validateVerificationToken, async (req, res) => {
    const token = req.query.token;

    if (typeof token !== "string" || !token) {
        return res.status(400).json({ message: "Verification link is invalid." });
    }

    try {
        const user = await User.findOne({
            emailVerificationTokenHash: hashToken(token),
            emailVerificationExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "This verification link is invalid or has expired."
            });
        }

        user.emailVerified = true;
        user.emailVerificationTokenHash = null;
        user.emailVerificationExpires = null;
        await user.save();

        return res.json({ message: "Email verified successfully. You can now sign in." });
    } catch (error) {
        console.error("Email verification error:", error);
        return res.status(500).json({ message: "Could not verify email." });
    }
});

// POST /api/auth/login
router.post("/login", validateLogin, async (req, res) => {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
        return res.status(400).json({ message: "Email and password are required." });
    }

    try {
        const user = await User.findOne({ email: email.trim().toLowerCase() });

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({ message: "Incorrect email or password." });
        }

        if (!user.emailVerified) {
            return res.status(403).json({
                message: "Please verify your email address before signing in."
            });
        }

        const token = jwt.sign(
            { userId: user._id.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        return res.status(200).json({
            message: "Login successful.",
            token,
            user: { name: user.name, email: user.email }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({ message: "Could not log in." });
    }
});

// POST /api/auth/forgot-password
router.post("/forgot-password", async (req, res) => {
    const email = typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const genericMessage =
        "If an account exists for that email, a password-reset link has been sent.";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.json({ message: genericMessage });
    }

    try {
        const user = await User.findOne({ email });

        if (!user) {
            return res.json({ message: genericMessage });
        }

        const rawToken = createRawToken();
        user.passwordResetTokenHash = hashToken(rawToken);
        user.passwordResetExpires = new Date(Date.now() + 15 * 60 * 1000);
        await user.save();

        const resetUrl =
            `${getFrontendUrl("reset-password.html")}?token=${encodeURIComponent(rawToken)}`;

        try {
            await sendEmail({
                to: user.email,
                subject: "Reset your store account password",
                text: `Use this link to reset your password:\n${resetUrl}\n\nThis link expires in 15 minutes.`,
                html: `<p>Use the link below to reset your password:</p><p><a href="${resetUrl}">Reset password</a></p><p>This link expires in 15 minutes.</p>`
            });
        } catch (emailError) {
            user.passwordResetTokenHash = null;
            user.passwordResetExpires = null;
            await user.save();
            console.error("Password reset email could not be sent:", emailError.message);
            return res.status(503).json({
                message: "The password-reset email could not be sent. Please try again later."
            });
        }

        return res.json({ message: genericMessage });
    } catch (error) {
        console.error("Forgot password error:", error);
        return res.status(500).json({ message: "Could not process the request." });
    }
});

// POST /api/auth/reset-password
router.post("/reset-password", validatePasswordReset, async (req, res) => {
    const { token, password } = req.body || {};

    if (
        typeof token !== "string" ||
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 72
    ) {
        return res.status(400).json({
            message: "A valid reset link and a password between 8 and 72 characters are required."
        });
    }

    try {
        const user = await User.findOne({
            passwordResetTokenHash: hashToken(token),
            passwordResetExpires: { $gt: new Date() }
        });

        if (!user) {
            return res.status(400).json({
                message: "This password-reset link is invalid or has expired."
            });
        }

        user.passwordHash = await bcrypt.hash(password, 12);
        user.passwordResetTokenHash = null;
        user.passwordResetExpires = null;
        await user.save();

        return res.json({ message: "Password reset successfully. Redirecting to sign in..." });
    } catch (error) {
        console.error("Reset password error:", error);
        return res.status(500).json({ message: "Could not reset password." });
    }
});

module.exports = router;
