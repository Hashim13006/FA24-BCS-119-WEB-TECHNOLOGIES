const jwt = require("jsonwebtoken");

// Only allow requests carrying a valid login token.
function requireAuth(req, res, next) {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({ message: "Please log in first." });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = payload.userId;
        return next();
    } catch (error) {
        return res.status(401).json({
            message: "Your login session is invalid or has expired. Please sign in again."
        });
    }
}

module.exports = requireAuth;
