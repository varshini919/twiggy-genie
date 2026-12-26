
const express = require("express");
const cors = require("cors");

require("dotenv").config();
const supabase = require("./config/supabase");
const restaurantRoutes = require("./routes/restaurantRoutes");
const menuRoutes = require("./routes/menuRoutes");
const evalRoutes = require("./routes/evalRoutes");
const authenticateUser = require("./middleware/authMiddleware");
const cartRoutes = require("./routes/cartRoutes");
const orderRoutes = require("./routes/orderRoutes");
const chatRoutes = require("./routes/chatRoutes");
const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/restaurants", restaurantRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/eval", evalRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);


app.get("/", (req, res) => {
    res.json({
        message: "Welcome to Twiggy Genie API!"
    });
});

app.get("/api/health", (req, res) => {
    res.json({
        status: "OK",
        message: "Twiggy Genie backend is running!"
    });
});

app.get("/api/test-db", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("restaurants")
            .select("*")
            .limit(1);

        if (error) throw error;

        res.json({
            status: "Connected",
            message: "Supabase database connection successful!",
            data
        });
    } catch (error) {
        res.status(500).json({
            status: "Error",
            message: error.message
        });
    }
});
app.get("/api/profile", authenticateUser, (req, res) => {
    res.json({
        message: "Authentication successful!",
        profile: req.user
    });
});
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Twiggy Genie API running on port ${PORT}`);
});
