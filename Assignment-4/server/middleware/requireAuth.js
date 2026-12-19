const jwt = require("jsonwebtoken");

// Custom middleware: only let logged-in users through.
function requireAuth(req, res, next) {
    const token = (req.headers.authorization || "").replace("Bearer ", "");

    try {
        req.userId = jwt.verify(token, process.env.JWT_SECRET).userId;
        next();
    } catch (error) {
        res.status(401).json({ message: "Please log in first." });
    }
}

module.exports = requireAuth;