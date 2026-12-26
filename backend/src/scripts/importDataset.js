
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const supabase = require("../config/supabase");

const DATASET_DIR = path.resolve(
    __dirname,
    "../../../dataset/twiggy_genie_v1"
);

const readJSON = (filename) => {
    return JSON.parse(
        fs.readFileSync(path.join(DATASET_DIR, filename), "utf8")
    );
};

async function importData() {
    try {
        const restaurants = readJSON("restaurants.json");
        const dishes = readJSON("dishes.json");

        console.log("Starting dataset import...");

        // 1. Prepare restaurant records
        const restaurantRecords = restaurants.map((r) => ({
            source_id: r.id,
            name: r.name,
            city: r.city,
            cuisine: r.cuisine,
            description: r.description,
            latitude: r.lat,
            longitude: r.lng,
            rating: r.rating,
            open_hours: r.open_hours,
            is_open: r.is_open,
            price_band: r.price_band
        }));

        // 2. Insert/update restaurants
        const { data: savedRestaurants, error: restaurantError } =
            await supabase
                .from("restaurants")
                .upsert(restaurantRecords, { onConflict: "source_id" })
                .select("id, source_id");

        if (restaurantError) throw restaurantError;

        console.log("Restaurants imported:", savedRestaurants.length);

        // 3. Map original restaurant IDs to database IDs
        const restaurantMap = new Map(
            savedRestaurants.map((r) => [r.source_id, r.id])
        );

        // 4. Prepare dishes with matching database restaurant IDs
        const dishRecords = dishes.map((d) => {
            const restaurantDbId = restaurantMap.get(d.restaurant_id);

            if (!restaurantDbId) {
                throw new Error(
                    `Restaurant not found for dish ${d.id}: ${d.restaurant_id}`
                );
            }

            return {
                source_id: d.id,
                restaurant_id: restaurantDbId,
                name: d.name,
                price: d.price,
                veg_type: d.veg_type,
                is_veg: d.veg_type === "veg",
                jain_friendly: d.jain_friendly,
                spice_level: d.spice_level,
                allergens: d.allergens || [],
                prep_minutes: d.prep_minutes,
                rating: d.rating
            };
        });

        // 5. Import dishes in batches of 500
        let totalImported = 0;

        for (let i = 0; i < dishRecords.length; i += 500) {
            const batch = dishRecords.slice(i, i + 500);

            const { error } = await supabase
                .from("dishes")
                .upsert(batch, { onConflict: "source_id" });

            if (error) throw error;

            totalImported += batch.length;
            console.log(`Dishes imported: ${totalImported}/${dishRecords.length}`);
        }

        console.log("\nDataset import completed!");
        console.log("Restaurants:", savedRestaurants.length);
        console.log("Dishes:", totalImported);

    } catch (error) {
        console.error("Dataset import failed:", error.message);
        process.exitCode = 1;
    }
}

importData();
