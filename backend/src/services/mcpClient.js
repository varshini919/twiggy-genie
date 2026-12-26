
const { Client } = require("@modelcontextprotocol/sdk/client/index.js");

const {
    StreamableHTTPClientTransport
} = require("@modelcontextprotocol/sdk/client/streamableHttp.js");

async function connectMCP(token) {
    const client = new Client({
        name: "twiggy-genie-agent",
        version: "1.0.0"
    });

    const transport = new StreamableHTTPClientTransport(
        new URL("http://localhost:3001/mcp"),
        {
            requestInit: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        }
    );

    await client.connect(transport);

    console.log("Connected to Twiggy Genie MCP Server!");

    return client;
}

module.exports = connectMCP;
