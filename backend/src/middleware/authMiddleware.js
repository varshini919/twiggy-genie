
const supabase = require("../config/supabase");

const authenticateUser = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authorization token required"
            });
        }

        const token = authHeader.split(" ")[1];

        const { data: user, error } = await supabase
            .from("profiles")
            .select("id, name, email, role, diet, allergens, city, budget")
            .eq("api_token", token)
            .maybeSingle();

        if (error) throw error;

        if (!user) {
            return res.status(401).json({
                error: "Invalid authentication token"
            });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error("Authentication error:", error.message);

        res.status(500).json({
            error: "Authentication failed"
        });
    }
};

const authenticateAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            error: "Admin access required"
        });
    }

    next();
};

module.exports = authenticateUser;
module.exports.authenticateAdmin = authenticateAdmin;
