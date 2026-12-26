
const express = require("express");
const router = express.Router();
const supabase = require("../config/supabase");

// GET /api/menu/:restaurantId
router.get("/:restaurantId", async (req, res) => {
    try {
        const { restaurantId } = req.params;

        // Find restaurant using original dataset ID
        const { data: restaurant, error: restaurantError } =
            await supabase
                .from("restaurants")
                .select("*")
                .eq("source_id", restaurantId)
                .single();

        if (restaurantError || !restaurant) {
            return res.status(404).json({
                error: "Restaurant not found"
            });
        }

        // Fetch restaurant dishes
        const { data: dishes, error: dishError } =
            await supabase
                .from("dishes")
                .select("*")
                .eq("restaurant_id", restaurant.id)
                .order("name");

        if (dishError) throw dishError;

        res.json({
            restaurant: {
                id: restaurant.source_id,
                name: restaurant.name,
                city: restaurant.city,
                cuisine: restaurant.cuisine,
                rating: restaurant.rating,
                is_open: restaurant.is_open
            },
            menu_count: dishes.length,
            menu: dishes
        });

    } catch (error) {
        console.error("Menu API error:", error.message);

        res.status(500).json({
            error: "Failed to fetch restaurant menu",
            details: error.message
        });
    }
});

module.exports = router;
