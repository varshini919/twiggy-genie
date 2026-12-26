
const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const supabase = require("../config/supabase");

// POST /api/eval/token
router.post("/token", async (req, res) => {
    try {
        const {
            diet,
            allergens = [],
            city,
            budget = 500
        } = req.body;

        // Validate input
        const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

        if (!allowedDiets.includes(diet)) {
            return res.status(400).json({
                error: "Invalid diet"
            });
        }

        if (!Array.isArray(allergens) || !city || !city.trim()) {
            return res.status(400).json({
                error: "Valid allergens and city are required"
            });
        }

        if (!Number.isFinite(Number(budget)) || Number(budget) <= 0) {
            return res.status(400).json({
                error: "Budget must be a positive number"
            });
        }

        // Generate a unique token
        const token = "tgen_" + crypto.randomBytes(32).toString("hex");

        // Create a new user profile
        const { data, error } = await supabase
            .from("profiles")
            .insert([{
                diet,
                allergens,
                city: city.trim(),
                budget: Number(budget),
                api_token: token
            }])
            .select("id")
            .single();

        if (error) throw error;

        res.status(201).json({
            token
        });

    } catch (error) {
        console.error("Token creation error:", error.message);

        res.status(500).json({
            error: "Failed to create evaluation token"
        });
    }
});

module.exports = router;
