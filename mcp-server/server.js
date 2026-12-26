
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");

const {
    StreamableHTTPServerTransport
} = require("@modelcontextprotocol/sdk/server/streamableHttp.js");

const registerRestaurantTools = require("./tools/restaurantTools");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// Validate the user's bearer token through the backend
async function authenticateToken(token) {
    const response = await fetch(
        `${process.env.BACKEND_URL}/api/profile`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Invalid or expired authentication token");
    }

    return true;
}

// MCP endpoint
app.post("/mcp", async (req, res) => {
    let transport;

    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                error: "Authorization token required"
            });
        }

        const token = authHeader.substring(7);

        await authenticateToken(token);

        // Create a fresh MCP server for this stateless request
        const mcpServer = new McpServer({
            name: "twiggy-genie",
            version: "1.0.0"
        });

        // Register restaurant search tool
        registerRestaurantTools(mcpServer, token);

        transport = new StreamableHTTPServerTransport({
            sessionIdGenerator: undefined
        });

        await mcpServer.connect(transport);

        await transport.handleRequest(req, res, req.body);

    } catch (error) {
        console.error("MCP request error:", error.message);

        if (!res.headersSent) {
            res.status(500).json({
                error: error.message || "MCP server error"
            });
        }
    }
});

// Health check
app.get("/", (req, res) => {
    res.json({
        message: "Twiggy Genie MCP Server is running!"
    });
});

app.listen(PORT, () => {
    console.log(`Twiggy Genie MCP Server running on port ${PORT}`);
});
