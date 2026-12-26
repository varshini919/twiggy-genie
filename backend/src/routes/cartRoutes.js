
const express = require("express");
const router = express.Router();

const supabase = require("../config/supabase");
const authenticateUser = require("../middleware/authMiddleware");

// Get the active cart for the logged-in user
async function getActiveCart(userId) {
    const { data, error } = await supabase
        .from("carts")
        .select("*")
        .eq("user_id", userId)
        .eq("status", "active")
        .maybeSingle();

    if (error) throw error;

    return data;
}

// POST /api/cart/add
router.post("/add", authenticateUser, async (req, res) => {
    try {
        const { dish_id, quantity = 1 } = req.body;

        if (!dish_id || !Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                error: "Valid dish_id and quantity are required"
            });
        }

        // Find the requested dish
        const { data: dish, error: dishError } = await supabase
            .from("dishes")
            .select("*")
            .eq("source_id", dish_id)
            .eq("available", true)
            .maybeSingle();

        if (dishError) throw dishError;

        if (!dish) {
            return res.status(404).json({
                error: "Dish not found or unavailable"
            });
        }

        // Check restaurant availability
        const { data: restaurant, error: restaurantError } =
            await supabase
                .from("restaurants")
                .select("*")
                .eq("id", dish.restaurant_id)
                .single();

        if (restaurantError) throw restaurantError;

        if (!restaurant.is_open) {
            return res.status(400).json({
                error: "Restaurant is currently closed"
            });
        }

        // Find or create the user's active cart
        let cart = await getActiveCart(req.user.id);

        if (cart && cart.restaurant_id !== dish.restaurant_id) {
            return res.status(400).json({
                error: "Your cart already contains dishes from another restaurant. Clear it before switching restaurants."
            });
        }

        if (!cart) {
            const { data: newCart, error: cartError } = await supabase
                .from("carts")
                .insert([{
                    user_id: req.user.id,
                    restaurant_id: dish.restaurant_id,
                    status: "active"
                }])
                .select("*")
                .single();

            if (cartError) throw cartError;

            cart = newCart;
        }

        // Check if dish already exists in cart
        const { data: existingItem, error: itemError } =
            await supabase
                .from("cart_items")
                .select("*")
                .eq("cart_id", cart.id)
                .eq("dish_id", dish.id)
                .maybeSingle();

        if (itemError) throw itemError;

        if (existingItem) {
            const { error } = await supabase
                .from("cart_items")
                .update({
                    quantity: existingItem.quantity + quantity
                })
                .eq("id", existingItem.id);

            if (error) throw error;
        } else {
            const { error } = await supabase
                .from("cart_items")
                .insert([{
                    cart_id: cart.id,
                    dish_id: dish.id,
                    quantity
                }]);

            if (error) throw error;
        }

        res.status(201).json({
            message: "Dish added to cart successfully",
            dish: dish.name,
            quantity
        });

    } catch (error) {
        console.error("Add to cart error:", error.message);

        res.status(500).json({
            error: "Failed to add dish to cart",
            details: error.message
        });
    }
});

// GET /api/cart
router.get("/", authenticateUser, async (req, res) => {
    try {
        // Find the user's active cart
        const cart = await getActiveCart(req.user.id);

        if (!cart) {
            return res.json({
                message: "Your cart is empty",
                items: [],
                total_items: 0,
                total_amount: 0
            });
        }

        // Fetch cart items
        const { data: items, error } = await supabase
            .from("cart_items")
            .select(`
                id,
                quantity,
                dishes (
                    id,
                    source_id,
                    name,
                    price,
                    veg_type
                )
            `)
            .eq("cart_id", cart.id);

        if (error) throw error;

        // Calculate item totals
        const cartItems = items.map(item => ({
            cart_item_id: item.id,
            dish_id: item.dishes.source_id,
            dish_name: item.dishes.name,
            price: Number(item.dishes.price),
            quantity: item.quantity,
            subtotal: Number(item.dishes.price) * item.quantity
        }));

        const totalAmount = cartItems.reduce(
            (sum, item) => sum + item.subtotal,
            0
        );

        const totalItems = cartItems.reduce(
            (sum, item) => sum + item.quantity,
            0
        );

        res.json({
            cart_id: cart.id,
            items: cartItems,
            total_items: totalItems,
            total_amount: totalAmount
        });

    } catch (error) {
        console.error("View cart error:", error.message);

        res.status(500).json({
            error: "Failed to fetch cart",
            details: error.message
        });
    }
});

// PUT /api/cart/update/:itemId
router.put("/update/:itemId", authenticateUser, async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({
                error: "Quantity must be a positive integer"
            });
        }

        const cart = await getActiveCart(req.user.id);

        if (!cart) {
            return res.status(404).json({
                error: "Active cart not found"
            });
        }

        // Verify that this item belongs to the user's cart
        const { data: item, error: itemError } = await supabase
            .from("cart_items")
            .select("*")
            .eq("id", itemId)
            .eq("cart_id", cart.id)
            .maybeSingle();

        if (itemError) throw itemError;

        if (!item) {
            return res.status(404).json({
                error: "Cart item not found"
            });
        }

        const { error } = await supabase
            .from("cart_items")
            .update({ quantity })
            .eq("id", itemId);

        if (error) throw error;

        res.json({
            message: "Cart quantity updated successfully",
            item_id: itemId,
            quantity
        });

    } catch (error) {
        console.error("Update cart error:", error.message);

        res.status(500).json({
            error: "Failed to update cart quantity"
        });
    }
});

// DELETE /api/cart/remove/:itemId
router.delete("/remove/:itemId", authenticateUser, async (req, res) => {
    try {
        const { itemId } = req.params;

        const cart = await getActiveCart(req.user.id);

        if (!cart) {
            return res.status(404).json({
                error: "Active cart not found"
            });
        }

        const { data: item, error: itemError } = await supabase
            .from("cart_items")
            .select("id")
            .eq("id", itemId)
            .eq("cart_id", cart.id)
            .maybeSingle();

        if (itemError) throw itemError;

        if (!item) {
            return res.status(404).json({
                error: "Cart item not found"
            });
        }

        const { error } = await supabase
            .from("cart_items")
            .delete()
            .eq("id", itemId);

        if (error) throw error;

        res.json({
            message: "Dish removed from cart successfully"
        });

    } catch (error) {
        console.error("Remove cart item error:", error.message);

        res.status(500).json({
            error: "Failed to remove dish from cart"
        });
    }
});

module.exports = router;
