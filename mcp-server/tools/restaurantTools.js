
const { z } = require("zod");

function registerRestaurantTools(server, token) {

    // TOOL 1: Search restaurants
    server.registerTool(
        "search_restaurants",
        {
            description:
                "Search restaurants by city, cuisine, rating, price and availability. Use veg=true to find restaurants offering vegetarian dishes. Use pure_veg=true to find restaurants whose entire menu is vegetarian.",

            inputSchema: {
                city: z.string().optional(),
                cuisine: z.string().optional(),
                min_rating: z.number().optional(),
                max_price: z.number().optional(),
                is_open: z.boolean().optional(),
                veg: z.boolean().optional(),
                pure_veg: z.boolean().optional()
            }
        },
        async (filters) => {
            try {
                const params = new URLSearchParams();

                Object.entries(filters).forEach(([key, value]) => {
                    if (value !== undefined) {
                        params.append(key, String(value));
                    }
                });

                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/restaurants?${params}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Restaurant search failed");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 2: Get restaurant menu
    server.registerTool(
        "get_menu",
        {
            description: "Get all available dishes from a restaurant using its restaurant source ID.",
            inputSchema: {
                restaurant_id: z.string()
            }
        },
        async ({ restaurant_id }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/menu/${restaurant_id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to fetch restaurant menu");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 3: Add dish to cart
    server.registerTool(
        "add_to_cart",
        {
            description:
                "Add additional quantity of a dish to the cart. This INCREASES the existing quantity. Do not use this tool when the user asks to set, reduce or replace an existing quantity.",

            inputSchema: {
                dish_id: z.string(),
                quantity: z.number().int().positive().default(1)
            }
        },
        async ({ dish_id, quantity }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/cart/add`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({ dish_id, quantity })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to add dish to cart");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 4: View cart
    server.registerTool(
        "view_cart",
        {
            description: "View the user's active cart, including item IDs, dish names, quantities, prices and totals.",
            inputSchema: {}
        },
        async () => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/cart`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to fetch cart");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 5: Update existing cart item quantity
    server.registerTool(
        "update_cart",
        {
            description:
                "Set an existing cart item's quantity to an exact positive integer. This REPLACES the old quantity; it does not add to it. First call view_cart to obtain the cart_item_id. Use this tool when the user asks to change, reduce, increase, or set an existing item's quantity.",

            inputSchema: {
                cart_item_id: z.number().int().positive(),
                quantity: z.number().int().positive()
            }
        },
        async ({ cart_item_id, quantity }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/cart/update/${cart_item_id}`,
                    {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({ quantity })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to update cart");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 6: Remove dish from cart
    server.registerTool(
        "remove_from_cart",
        {
            description:
                "Completely remove an existing dish from the cart. First call view_cart to obtain its cart_item_id. Use when the user explicitly asks to remove or delete a dish.",

            inputSchema: {
                cart_item_id: z.number().int().positive()
            }
        },
        async ({ cart_item_id }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/cart/remove/${cart_item_id}`,
                    {
                        method: "DELETE",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to remove cart item");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 7: Preview order
    server.registerTool(
        "preview_order",
        {
            description: "Preview the order and check dietary, allergen and budget restrictions.",
            inputSchema: {}
        },
        async () => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/orders/preview`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({})
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to preview order");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 8: Place order
    server.registerTool(
        "place_order",
        {
            description: "Place the order using a valid confirmation ID after explicit user confirmation.",
            inputSchema: {
                confirmation_id: z.string()
            }
        },
        async ({ confirmation_id }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/orders/place`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify({ confirmation_id })
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to place order");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 9: Track order
    server.registerTool(
        "track_order",
        {
            description: "Track an order using its order ID.",
            inputSchema: {
                order_id: z.string().uuid()
            }
        },
        async ({ order_id }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/orders/track/${order_id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to track order");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );

    // TOOL 10: Cancel order
    server.registerTool(
        "cancel_order",
        {
            description: "Cancel an order if its current status is PLACED.",
            inputSchema: {
                order_id: z.string().uuid()
            }
        },
        async ({ order_id }) => {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_URL}/api/orders/cancel/${order_id}`,
                    {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.error || "Failed to cancel order");
                }

                return {
                    content: [{
                        type: "text",
                        text: JSON.stringify(data, null, 2)
                    }]
                };
            } catch (error) {
                return {
                    isError: true,
                    content: [{ type: "text", text: error.message }]
                };
            }
        }
    );
}

module.exports = registerRestaurantTools;
