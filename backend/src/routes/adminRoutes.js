
const express = require("express");
const router = express.Router();

const supabase = require("../config/supabase");
const authenticateUser = require("../middleware/authMiddleware");
const { authenticateAdmin } = require("../middleware/authMiddleware");

// Protect every admin API
router.use(authenticateUser, authenticateAdmin);


// GET /api/admin/dashboard
// Dashboard statistics
router.get("/dashboard", async (req, res) => {
    try {
        const [
            customerResult,
            orderResult,
            restaurantResult,
            revenueResult
        ] = await Promise.all([
            supabase
                .from("profiles")
                .select("id", { count: "exact", head: true })
                .eq("role", "customer"),

            supabase
                .from("orders")
                .select("id", { count: "exact", head: true }),

            supabase
                .from("restaurants")
                .select("id", { count: "exact", head: true }),

            supabase
                .from("orders")
                .select("total_amount")
                .limit(10000)
        ]);

        if (customerResult.error) throw customerResult.error;
        if (orderResult.error) throw orderResult.error;
        if (restaurantResult.error) throw restaurantResult.error;
        if (revenueResult.error) throw revenueResult.error;

        const revenue = (revenueResult.data || []).reduce(
            (total, order) => total + Number(order.total_amount || 0),
            0
        );

        res.json({
            total_customers: customerResult.count || 0,
            total_orders: orderResult.count || 0,
            total_restaurants: restaurantResult.count || 0,
            total_revenue: revenue
        });

    } catch (error) {
        console.error("Admin dashboard error:", error.message);
        res.status(500).json({
            error: "Failed to load dashboard statistics",
            details: error.message
        });
    }
});


// GET /api/admin/customers
// List registered customers
router.get("/customers", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("profiles")
            .select("id, name, email, phone, city, diet, budget, created_at")
            .eq("role", "customer")
            .order("created_at", { ascending: false });

        if (error) throw error;

        res.json({
            total_customers: data.length,
            customers: data
        });

    } catch (error) {
        console.error("Admin customers error:", error.message);
        res.status(500).json({
            error: "Failed to fetch customers",
            details: error.message
        });
    }
});


// GET /api/admin/orders
// List all customer orders
router.get("/orders", async (req, res) => {
    try {
        const { data: orders, error } = await supabase
            .from("orders")
            .select(`
                id,
                user_id,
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
            .order("created_at", { ascending: false })
            .limit(500);

        if (error) throw error;

        const { data: customers, error: customerError } = await supabase
            .from("profiles")
            .select("id, name, email");

        if (customerError) throw customerError;

        const customerMap = new Map(
            (customers || []).map(customer => [
                customer.id,
                customer
            ])
        );

        const formattedOrders = (orders || []).map(order => {
            const customer = customerMap.get(order.user_id);

            return {
                order_id: order.id,
                customer_name: customer?.name || "Unknown Customer",
                customer_email: customer?.email || "",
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
            };
        });

        res.json({
            total_orders: formattedOrders.length,
            orders: formattedOrders
        });

    } catch (error) {
        console.error("Admin orders error:", error.message);
        res.status(500).json({
            error: "Failed to fetch orders",
            details: error.message
        });
    }
});


// GET /api/admin/restaurants
// List restaurants
router.get("/restaurants", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("restaurants")
            .select("*")
            .order("name", { ascending: true })
            .limit(200);

        if (error) throw error;

        res.json({
            total_restaurants: data.length,
            restaurants: data
        });

    } catch (error) {
        console.error("Admin restaurants error:", error.message);
        res.status(500).json({
            error: "Failed to fetch restaurants",
            details: error.message
        });
    }
});


// GET /api/admin/dishes
// List menu items
router.get("/dishes", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("dishes")
            .select("*")
            .limit(500);

        if (error) throw error;

        res.json({
            total_dishes: data.length,
            dishes: data
        });

    } catch (error) {
        console.error("Admin dishes error:", error.message);
        res.status(500).json({
            error: "Failed to fetch menu items",
            details: error.message
        });
    }
});

module.exports = router;
