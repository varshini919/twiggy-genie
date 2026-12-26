require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");
const readline = require("readline");

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY
);

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const adminId = "ec95996a-2ec0-49cc-8823-6c8e4a58a7c8";

rl.question("Enter your new admin password (minimum 8 characters): ", async (password) => {
    if (password.length < 8) {
        console.log("Password must contain at least 8 characters.");
        rl.close();
        return;
    }

    const { data, error } = await supabase.auth.admin.updateUserById(
        adminId,
        { password }
    );

    if (error) {
        console.log("Password update failed:", error.message);
    } else {
        console.log("Admin password updated successfully!");
    }

    rl.close();
});