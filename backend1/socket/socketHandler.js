const jwt  = require("jsonwebtoken");
const User = require("../models/User");

const socketHandler = (io) => {
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user    = await User.findById(decoded.id).select("-password");

            if (!user) {
                return next(new Error("User not found"));
            }

            socket.user = user;
            next();
        } catch (error) {
            if (error.name === "TokenExpiredError") {
                return next(new Error("Token expired"));
            }
            next(new Error("Invalid token"));
        }
    });

    io.on("connection", (socket) => {
        const { user } = socket;

        if (user.role === "owner") {
            socket.join("admin");
        }

        if (user.role === "customer") {
            socket.join(`user:${user._id}`);
        }

        socket.on("disconnect", () => {
            // Room cleanup is handled automatically by Socket.IO
        });
    });
};

module.exports = socketHandler;
