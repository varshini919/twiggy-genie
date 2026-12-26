
const express = require("express");
const crypto = require("crypto");

const router = express.Router();

const supabase = require("../config/supabase");
const supabaseAuth = require("../config/supabaseAuth");
const authenticateUser = require("../middleware/authMiddleware");

// Generate the token used by existing Cart, Orders and Chat APIs
const generateToken = () => {
    return "tgen_" + crypto.randomBytes(32).toString("hex");
};

// CUSTOMER REGISTRATION
router.post("/register", async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            diet = "veg",
            allergens = [],
            city = "Bengaluru",
            budget = 500
        } = req.body;

        if (!name?.trim() || !email?.trim() || !password) {
            return res.status(400).json({
                error: "Name, email and password are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                error: "Password must contain at least 8 characters"
            });
        }

        const allowedDiets = ["veg", "jain", "eggetarian", "nonveg"];

        if (!allowedDiets.includes(diet)) {
            return res.status(400).json({ error: "Invalid diet" });
        }

        if (!Array.isArray(allergens) || !city.trim() ||
            !Number.isFinite(Number(budget)) || Number(budget) <= 0) {
            return res.status(400).json({
                error: "Please provide valid food preferences"
            });
        }

        const { data, error } = await supabaseAuth.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
                data: {
                    name: name.trim()
                }
            }
        });

        if (error) throw error;

        if (!data.user) {
            return res.status(400).json({
                error: "Registration could not be completed"
            });
        }

        const { error: profileError } = await supabase
            .from("profiles")
            .insert([{
                id: data.user.id,
                name: name.trim(),
                email: email.trim().toLowerCase(),
                diet,
                allergens,
                city: city.trim(),
                budget: Number(budget),
                role: "customer",
                api_token: null
            }]);

        if (profileError) {
            console.error("Profile creation error:", profileError.message);

            return res.status(500).json({
                error: "Account created, but profile setup failed. Please contact support."
            });
        }

        return res.status(201).json({
            message: "Registration successful. Please verify your email before logging in.",
            requiresEmailVerification: true
        });

    } catch (error) {
        console.error("Registration error:", error.message);

        res.status(400).json({
            error: error.message || "Registration failed"
        });
    }
});

// SHARED LOGIN LOGIC
const loginUser = async (req, res, requiredRole) => {
    const { email, password } = req.body;

    if (!email?.trim() || !password) {
        return res.status(400).json({
            error: "Email and password are required"
        });
    }

    const { data, error } = await supabaseAuth.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password
    });

    if (error || !data.user) {
        return res.status(401).json({
            error: "Invalid email or password, or email not verified"
        });
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, name, email, role, diet, allergens, city, budget")
        .eq("id", data.user.id)
        .maybeSingle();

    if (profileError) throw profileError;

    if (!profile) {
        return res.status(404).json({
            error: "User profile not found"
        });
    }

    if (profile.role !== requiredRole) {
        return res.status(403).json({
            error: requiredRole === "admin"
                ? "This account does not have administrator access"
                : "Please use the appropriate login"
        });
    }

    const token = generateToken();

    const { error: updateError } = await supabase
        .from("profiles")
        .update({ api_token: token })
        .eq("id", profile.id);

    if (updateError) throw updateError;

    return res.json({
        message: "Login successful",
        token,
        profile
    });
};

// CUSTOMER LOGIN
router.post("/login", async (req, res) => {
    try {
        await loginUser(req, res, "customer");
    } catch (error) {
        console.error("Customer login error:", error.message);

        if (!res.headersSent) {
            res.status(500).json({ error: "Login failed" });
        }
    }
});

// ADMIN LOGIN
router.post("/admin/login", async (req, res) => {
    try {
        await loginUser(req, res, "admin");
    } catch (error) {
        console.error("Admin login error:", error.message);

        if (!res.headersSent) {
            res.status(500).json({ error: "Admin login failed" });
        }
    }
});

// LOGOUT
router.post("/logout", authenticateUser, async (req, res) => {
    try {
        const { error } = await supabase
            .from("profiles")
            .update({ api_token: null })
            .eq("id", req.user.id);

        if (error) throw error;

        res.json({
            message: "Logout successful"
        });
    } catch (error) {
        console.error("Logout error:", error.message);

        res.status(500).json({
            error: "Logout failed"
        });
    }
});

module.exports = router;
