// middleware/errorMiddleware.js
// Drop this at the END of server.js: app.use(errorHandler)
// It catches any error passed via next(error) from any controller.

const errorHandler = (err, req, res, next) => {
    // Mongoose validation error (e.g. price < 0, missing required field)
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({ message: messages.join(", ") });
    }

    // Mongoose bad ObjectId (e.g. /api/foods/not-a-real-id)
    if (err.name === "CastError") {
        return res.status(400).json({ message: "Invalid ID format" });
    }

    // MongoDB duplicate key (e.g. duplicate email on register)
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        return res
            .status(409)
            .json({ message: `${field} already exists` });
    }

    // JWT errors from authMiddleware
    if (err.name === "JsonWebTokenError") {
        return res.status(401).json({ message: "Invalid token" });
    }

    if (err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Token expired" });
    }

    // Everything else — use the status code the controller set, or default 500
    const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
    res.status(statusCode).json({
        message: err.message || "Server Error",
    });
};

module.exports = errorHandler;
