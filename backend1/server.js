const express      = require("express");
const http         = require("http");
const dotenv       = require("dotenv");
dotenv.config();
const cors         = require("cors");
const path         = require("path");
const cookieParser = require("cookie-parser");
const { Server }   = require("socket.io");
const connectDB    = require("./config/db");
const { setIO }    = require("./socket/socketInstance");
const socketHandler = require("./socket/socketHandler");

const authRoutes          = require("./routes/authRoutes");
const foodRoutes          = require("./routes/foodRoutes");
const cartRoutes          = require("./routes/cartRoutes");
const orderRoutes         = require("./routes/orderRoutes");
const categoryRoutes      = require("./routes/categoryRoutes");
const addressRoutes       = require("./routes/addressRoutes");
const couponRoutes        = require("./routes/couponRoutes");
const favoriteRoutes      = require("./routes/favoriteRoutes");
const notificationRoutes  = require("./routes/notificationRoutes");
const loyaltyRoutes       = require("./routes/loyaltyRoutes");
const settingsRoutes      = require("./routes/settingsRoutes");
const analyticsRoutes     = require("./routes/analyticsRoutes");
const errorHandler        = require("./middleware/errorMiddleware");
const userRoutes          = require("./routes/userRoutes");

dotenv.config();
connectDB();

const app = express();
app.set("trust proxy", 1);

app.use(cors({
    origin:      process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,   // required for HttpOnly cookie (refresh token)
}));

app.use(express.json());
app.use(cookieParser());   // needed to read req.cookies.refreshToken



// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/auth",          authRoutes);
app.use("/api/foods",         foodRoutes);
app.use("/api/categories",    categoryRoutes);
app.use("/api/cart",          cartRoutes);
app.use("/api/orders",        orderRoutes);
app.use("/api/addresses",     addressRoutes);
app.use("/api/coupons",       couponRoutes);
app.use("/api/favorites",     favoriteRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/loyalty",       loyaltyRoutes);
app.use("/api/settings",      settingsRoutes);
app.use("/api/analytics",     analyticsRoutes);
app.use("/api/users", userRoutes);

app.get("/", (req, res) => {
    res.send("Food Delivery API Running...");
});

// MUST be last
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin:      process.env.CLIENT_URL || "http://localhost:3000",
        credentials: true,
    },
});

setIO(io);
socketHandler(io);

server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
