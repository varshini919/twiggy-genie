
const express = require("express");
const router = express.Router();
const supabase = require("../config/supabase");

// GET /api/restaurants
router.get("/", async (req, res) => {
    try {
        const {
            city,
            cuisine,
            min_rating,
            max_price,
            is_open,
            veg,
            pure_veg
        } = req.query;

        let query = supabase
            .from("restaurants")
            .select("*")
            .limit(100);

        if (city) {
            query = query.ilike("city", `%${city}%`);
        }

        if (cuisine) {
            query = query.ilike("cuisine", `%${cuisine}%`);
        }

        if (min_rating) {
            const rating = Number(min_rating);

            if (!Number.isFinite(rating) || rating < 0 || rating > 5) {
                return res.status(400).json({
                    error: "min_rating must be between 0 and 5"
                });
            }

            query = query.gte("rating", rating);
        }

        if (max_price) {
            const price = Number(max_price);

            if (!Number.isFinite(price) || price < 1) {
                return res.status(400).json({
                    error: "max_price must be a positive number"
                });
            }

            query = query.lte("price_band", price);
        }

        if (is_open === "true" || is_open === "false") {
            query = query.eq("is_open", is_open === "true");
        }

        // Only pure vegetarian restaurants
        if (pure_veg === "true") {
            query = query.eq("is_veg", true);
        }
        // Restaurants offering at least one vegetarian dish
        else if (veg === "true") {
            const { data: vegDishes, error: dishError } = await supabase
                .from("dishes")
                .select("restaurant_id")
                .eq("veg_type", "veg");

            if (dishError) throw dishError;

            const restaurantIds = [
                ...new Set(vegDishes.map(d => d.restaurant_id))
            ];

            if (restaurantIds.length === 0) {
                return res.json({
                    count: 0,
                    restaurants: []
                });
            }

            query = query.in("id", restaurantIds);
        }

        const { data, error } = await query;

        if (error) throw error;

        res.json({
            count: data.length,
            restaurants: data
        });

    } catch (error) {
        console.error("Restaurant search error:", error.message);

        res.status(500).json({
            error: "Failed to search restaurants",
            details: error.message
        });
    }
});

module.exports = router;
