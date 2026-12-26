
const express = require("express");
const router = express.Router();

const authenticateUser = require("../middleware/authMiddleware");
const chatWithTwiggyGenie = require("../services/geminiMcpAgent");

// Store conversation sessions separately for each user
const sessions = new Map();

router.post("/", authenticateUser, async (req, res) => {
    try {
        const { message } = req.body;

        if (!message || typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                error: "Please provide a message."
            });
        }

        const token = req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                error: "Authentication token is required."
            });
        }

        const userId = req.user.id;

        if (!sessions.has(userId)) {
            sessions.set(userId, {
                contents: [],
                restaurantIdMap: new Map(),
                dishIdMap: new Map(),
                pendingConfirmationId: null,
                awaitingConfirmation: false
            });
        }

        const session = sessions.get(userId);

        const reply = await chatWithTwiggyGenie(
            token,
            message.trim(),
            session
        );

        return res.json({
            success: true,
            reply
        });

    } catch (error) {
        console.error("Chat route error:", error.message);

        return res.status(500).json({
            success: false,
            error: "Twiggy Genie could not process your message. Please try again."
        });
    }
});

module.exports = router;
