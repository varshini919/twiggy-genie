
require("dotenv").config();

const readline = require("readline");

const chatWithTwiggyGenie =
    require("./geminiMcpAgent");

async function testAgent() {

    const token = process.env.MCP_TEST_TOKEN;

    if (!token) {
        throw new Error("MCP_TEST_TOKEN is missing");
    }

    // One session shared across all messages
    const session = {};

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });

    function askQuestion(question) {
        return new Promise(resolve => {
            rl.question(question, resolve);
        });
    }

    console.log("\nWelcome to Twiggy Genie!");
    console.log("Type 'exit' to stop.\n");

    try {

        while (true) {

            const message = await askQuestion("You: ");

            if (message.trim().toLowerCase() === "exit") {
                break;
            }

            if (!message.trim()) {
                continue;
            }

            console.log("\nTwiggy Genie is thinking...\n");

            const reply = await chatWithTwiggyGenie(
                token,
                message,
                session
            );

            console.log("\nTwiggy Genie:", reply);
            console.log();

        }

    } catch (error) {

        console.error("Test failed:", error.message);

    } finally {

        rl.close();
    }
}

testAgent();
