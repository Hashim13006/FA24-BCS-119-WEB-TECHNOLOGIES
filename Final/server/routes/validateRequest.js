// Reusable middleware for validating request body, query, or params fields.
// Supported rules: required, type, minLength, maxLength, email, and pattern.
function validateRequest(schema, source = "body") {
    return (req, res, next) => {
        const data = req[source] || {};
        const errors = [];

        for (const [field, rules] of Object.entries(schema)) {
            const value = data[field];

            if (rules.required && (value === undefined || value === null || value === "")) {
                errors.push(`${field} is required.`);
                continue;
            }

            if (value === undefined || value === null) {
                continue;
            }

            if (rules.type && typeof value !== rules.type) {
                errors.push(`${field} must be a ${rules.type}.`);
                continue;
            }

            if (typeof value === "string") {
                if (rules.minLength !== undefined && value.length < rules.minLength) {
                    errors.push(`${field} must be at least ${rules.minLength} characters.`);
                }

                if (rules.maxLength !== undefined && value.length > rules.maxLength) {
                    errors.push(`${field} cannot exceed ${rules.maxLength} characters.`);
                }

                if (rules.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
                    errors.push(`${field} must be a valid email address.`);
                }

                if (rules.pattern && !rules.pattern.test(value)) {
                    errors.push(`${field} has an invalid format.`);
                }
            }
        }

        if (errors.length > 0) {
            return res.status(400).json({
                message: "Validation failed.",
                errors
            });
        }

        next();
    };
}

module.exports = validateRequest;
