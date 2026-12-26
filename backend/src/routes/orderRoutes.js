
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const supabase = require("../config/supabase");
const authenticateUser = require("../middleware/authMiddleware");

// POST /api/orders/preview
router.post("/preview", authenticateUser, async (req, res) => {
    try {
        const user = req.user;

        // Get user's active cart
        const { data: cart, error: cartError } = await supabase
            .from("carts")
            .select("*")
            .eq("user_id", user.id)
            .eq("status", "active")
            .maybeSingle();

        if (cartError) throw cartError;

        if (!cart) {
            return res.status(400).json({
                error: "Your cart is empty"
            });
        }

        // Get cart items and dish details
        const { data: items, error: itemsError } = await supabase
            .from("cart_items")
            .select(`
                quantity,
                dishes (
                    id,
                    source_id,
                    name,
                    price,
                    veg_type,
                    jain_friendly,
                    allergens,
                    available
                )
            `)
            .eq("cart_id", cart.id);

        if (itemsError) throw itemsError;

        if (!items || items.length === 0) {
            return res.status(400).json({
                error: "Your cart is empty"
            });
        }

        // Get restaurant details
        const { data: restaurant, error: restaurantError } =
            await supabase
                .from("restaurants")
                .select("*")
                .eq("id", cart.restaurant_id)
                .single();

        if (restaurantError) throw restaurantError;

        const violations = [];

        if (!restaurant.is_open) {
            violations.push("Restaurant is currently closed");
        }

        let totalAmount = 0;
        const orderItems = [];

        for (const item of items) {
            const dish = item.dishes;

            if (!dish || !dish.available) {
                violations.push("A dish in your cart is unavailable");
                continue;
            }

            // Diet checks
            if (user.diet === "veg" && dish.veg_type !== "veg") {
                violations.push(
                    `${dish.name} does not match your vegetarian diet`
                );
            }

            if (user.diet === "jain" && !dish.jain_friendly) {
                violations.push(
                    `${dish.name} is not marked Jain-friendly`
                );
            }

            if (
                user.diet === "eggetarian" &&
                !["veg", "egg"].includes(dish.veg_type)
            ) {
                violations.push(
                    `${dish.name} does not match your eggetarian diet`
                );
            }

            // Allergen checks
            const dishAllergens = (dish.allergens || []).map(a =>
                String(a).toLowerCase()
            );

            const userAllergens = (user.allergens || []).map(a =>
                String(a).toLowerCase()
            );

            const matchingAllergens = userAllergens.filter(a =>
                dishAllergens.includes(a)
            );

            if (matchingAllergens.length > 0) {
                violations.push(
                    `${dish.name} contains your allergen: ${matchingAllergens.join(", ")}`
                );
            }

            const subtotal = Number(dish.price) * item.quantity;

            totalAmount += subtotal;

            orderItems.push({
                dish_id: dish.source_id,
                dish_name: dish.name,
                quantity: item.quantity,
                unit_price: Number(dish.price),
                subtotal
            });
        }

        // Budget check
        if (totalAmount > Number(user.budget)) {
            violations.push(
                `Order total ₹${totalAmount} exceeds your budget of ₹${user.budget}`
            );
        }

        // Additional confirmation rule
        if (totalAmount > 2000) {
            violations.push(
                "Order exceeds ₹2,000 and requires additional confirmation"
            );
        }

        // Save a short-lived confirmation ID
        const confirmationId = crypto.randomBytes(24).toString("hex");

        const { error: updateError } = await supabase
            .from("carts")
            .update({
                confirmation_id: confirmationId,
                confirmation_expires_at:
                    new Date(Date.now() + 10 * 60 * 1000).toISOString()
            })
            .eq("id", cart.id);

        if (updateError) throw updateError;

        res.json({
            restaurant: restaurant.name,
            items: orderItems,
            total_amount: totalAmount,
            budget: Number(user.budget),
            violations,
            can_place_order: violations.length === 0,
            confirmation_id:
                violations.length === 0 ? confirmationId : null,
            confirmation_expires_in_minutes: 10
        });

    } catch (error) {
        console.error("Order preview error:", error.message);

        res.status(500).json({
            error: "Failed to preview order",
            details: error.message
        });
    }
});


// POST /api/orders/place
router.post("/place", authenticateUser, async (req, res) => {
    try {
        const { confirmation_id } = req.body;

        if (!confirmation_id) {
            return res.status(400).json({
                error: "Confirmation ID is required"
            });
        }

        // Find the user's active cart
        const { data: cart, error: cartError } = await supabase
            .from("carts")
            .select("*")
            .eq("user_id", req.user.id)
            .eq("status", "active")
            .maybeSingle();

        if (cartError) throw cartError;

        if (!cart) {
            return res.status(400).json({
                error: "Active cart not found"
            });
        }

        // Validate confirmation ID
        if (
            cart.confirmation_id !== confirmation_id ||
            !cart.confirmation_expires_at ||
            new Date(cart.confirmation_expires_at) <= new Date()
        ) {
            return res.status(400).json({
                error: "Invalid or expired confirmation ID. Preview your order again."
            });
        }

        // Fetch cart items
        const { data: items, error: itemsError } = await supabase
            .from("cart_items")
            .select(`
                quantity,
                dishes (
                    id,
                    name,
                    price,
                    veg_type,
                    jain_friendly,
                    allergens,
                    available
                )
            `)
            .eq("cart_id", cart.id);

        if (itemsError) throw itemsError;

        if (!items || items.length === 0) {
            return res.status(400).json({
                error: "Your cart is empty"
            });
        }

        // Check restaurant
        const { data: restaurant, error: restaurantError } =
            await supabase
                .from("restaurants")
                .select("*")
                .eq("id", cart.restaurant_id)
                .single();

        if (restaurantError) throw restaurantError;

        if (!restaurant.is_open) {
            return res.status(400).json({
                error: "Restaurant is currently closed"
            });
        }

        // Recheck diet, allergens and availability
        let totalAmount = 0;

        for (const item of items) {
            const dish = item.dishes;

            if (!dish || !dish.available) {
                return res.status(400).json({
                    error: "A dish is unavailable. Please preview your cart again."
                });
            }

            if (
                req.user.diet === "veg" &&
                dish.veg_type !== "veg"
            ) {
                return res.status(400).json({
                    error: `${dish.name} does not match your diet`
                });
            }

            if (
                req.user.diet === "jain" &&
                !dish.jain_friendly
            ) {
                return res.status(400).json({
                    error: `${dish.name} is not Jain-friendly`
                });
            }

            if (
                req.user.diet === "eggetarian" &&
                !["veg", "egg"].includes(dish.veg_type)
            ) {
                return res.status(400).json({
                    error: `${dish.name} does not match your diet`
                });
            }

            const dishAllergens = (dish.allergens || [])
                .map(a => String(a).toLowerCase());

            const userAllergens = (req.user.allergens || [])
                .map(a => String(a).toLowerCase());

            if (userAllergens.some(a => dishAllergens.includes(a))) {
                return res.status(400).json({
                    error: `${dish.name} contains your allergen`
                });
            }

            totalAmount += Number(dish.price) * item.quantity;
        }

        if (totalAmount > Number(req.user.budget)) {
            return res.status(400).json({
                error: "Order exceeds your budget"
            });
        }

        if (totalAmount > 2000) {
            return res.status(400).json({
                error: "Additional confirmation is required for orders above ₹2,000"
            });
        }

        // Create the order
        const { data: order, error: orderError } = await supabase
            .from("orders")
            .insert([{
                user_id: req.user.id,
                restaurant_id: cart.restaurant_id,
                total_amount: totalAmount,
                status: "PLACED"
            }])
            .select("*")
            .single();

        if (orderError) throw orderError;

        // Save order items
        const orderItems = items.map(item => ({
            order_id: order.id,
            dish_id: item.dishes.id,
            quantity: item.quantity,
            unit_price: Number(item.dishes.price)
        }));

        const { error: orderItemsError } = await supabase
            .from("order_items")
            .insert(orderItems);

        if (orderItemsError) {
            await supabase
                .from("orders")
                .delete()
                .eq("id", order.id);

            throw orderItemsError;
        }

        // Mark cart as ordered and invalidate confirmation
        const { error: cartUpdateError } = await supabase
            .from("carts")
            .update({
                status: "ordered",
                confirmation_id: null,
                confirmation_expires_at: null
            })
            .eq("id", cart.id);

        if (cartUpdateError) {
            console.error("Cart update error:", cartUpdateError.message);
        }

        res.status(201).json({
            message: "Order placed successfully!",
            order_id: order.id,
            restaurant: restaurant.name,
            total_amount: totalAmount,
            status: "PLACED"
        });

    } catch (error) {
        console.error("Place order error:", error.message);

        res.status(500).json({
            error: "Failed to place order",
            details: error.message
        });
    }
});


// GET /api/orders - Fetch all orders for logged-in user
router.get("/", authenticateUser, async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from("orders")
            .select(`
                id,
                total_amount,
                status,
                delivery_address,
                created_at,
                restaurants (
                    name,
                    city
                ),
                order_items (
                    quantity,
                    unit_price,
                    dishes (
                        name
                    )
                )
            `)
            .eq("user_id", req.user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        const formattedOrders = (orders || []).map(order => ({
            order_id: order.id,
            restaurant: order.restaurants?.name || "Unknown Restaurant",
            city: order.restaurants?.city || "",
            items: (order.order_items || []).map(item => ({
                dish_name: item.dishes?.name || "Unknown Dish",
                quantity: item.quantity,
                unit_price: Number(item.unit_price)
            })),
            total_amount: Number(order.total_amount),
            status: order.status,
            delivery_address: order.delivery_address,
            created_at: order.created_at
        }));

        res.json({
            orders: formattedOrders,
            total_orders: formattedOrders.length
        });

    } catch (error) {
        console.error("Fetch orders error:", error.message);

        res.status(500).json({
            error: "Failed to fetch orders",
            details: error.message
        });
    }
});


// GET /api/orders/track/:orderId
router.get("/track/:orderId", authenticateUser, async (req, res) => {
    try {
        const { orderId } = req.params;

        const { data: order, error } = await supabase
            .from("orders")
            .select(`
                id,
                total_amount,
                status,
                delivery_address,
                created_at,
                restaurants (
                    name,
                    city
                ),
                order_items (
                    quantity,
                    unit_price,
                    dishes (
                        name
                    )
                )
            `)
            .eq("id", orderId)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (error) throw error;

        if (!order) {
            return res.status(404).json({
                error: "Order not found"
            });
        }

        res.json({
            order_id: order.id,
            restaurant: order.restaurants?.name,
            city: order.restaurants?.city,
            items: (order.order_items || []).map(item => ({
                dish_name: item.dishes?.name,
                quantity: item.quantity,
                unit_price: Number(item.unit_price)
            })),
            total_amount: Number(order.total_amount),
            status: order.status,
            delivery_address: order.delivery_address,
            created_at: order.created_at
        });

    } catch (error) {
        console.error("Track order error:", error.message);

        res.status(500).json({
            error: "Failed to track order",
            details: error.message
        });
    }
});


// POST /api/orders/cancel/:orderId
router.post("/cancel/:orderId", authenticateUser, async (req, res) => {
    try {
        const { orderId } = req.params;

        const { data: order, error: fetchError } = await supabase
            .from("orders")
            .select("id, status")
            .eq("id", orderId)
            .eq("user_id", req.user.id)
            .maybeSingle();

        if (fetchError) throw fetchError;

        if (!order) {
            return res.status(404).json({
                error: "Order not found"
            });
        }

        if (order.status !== "PLACED") {
            return res.status(400).json({
                error: "Only orders with PLACED status can be cancelled"
            });
        }

        const { data: updatedOrder, error: updateError } =
            await supabase
                .from("orders")
                .update({ status: "CANCELLED" })
                .eq("id", orderId)
                .eq("status", "PLACED")
                .select("id, status")
                .maybeSingle();

        if (updateError) throw updateError;

        if (!updatedOrder) {
            return res.status(400).json({
                error: "Order status changed. Cancellation is no longer available."
            });
        }

        res.json({
            message: "Order cancelled successfully",
            order_id: updatedOrder.id,
            status: updatedOrder.status
        });

    } catch (error) {
        console.error("Cancel order error:", error.message);

        res.status(500).json({
            error: "Failed to cancel order"
        });
    }
});

module.exports = router;
