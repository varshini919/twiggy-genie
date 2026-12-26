
require("dotenv").config();

const connectMCP = require("./mcpClient");

async function testMCP() {
    let client;

    try {
        client = await connectMCP(process.env.MCP_TEST_TOKEN);

        console.log("\nTesting MCP add_to_cart tool...\n");

        const result = await client.callTool({
            name: "add_to_cart",
            arguments: {
                dish_id: "D0025",
                quantity: 1
            }
        });

        console.log("MCP Tool Result:\n");
        console.log(JSON.stringify(result, null, 2));

        console.log("\nMCP add_to_cart test completed!");

    } catch (error) {
        console.error("MCP test failed:", error.message);

    } finally {
        if (client) {
            await client.close();
        }
    }
}

testMCP();
