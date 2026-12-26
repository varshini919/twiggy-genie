const { Client } = require("@modelcontextprotocol/sdk/client/index.js");
const {
    StreamableHTTPClientTransport
} = require("@modelcontextprotocol/sdk/client/streamableHttp.js");

async function connectMCP(token) {
    const client = new Client({
        name: "twiggy-genie-agent",
        version: "1.0.0"
    });

    console.log("MCP_SERVER_URL =", process.env.MCP_SERVER_URL);

    const transport = new StreamableHTTPClientTransport(
        new URL(process.env.MCP_SERVER_URL),
        {
            requestInit: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        }
    );

    await client.connect(transport);

    return client;
}

module.exports = connectMCP;