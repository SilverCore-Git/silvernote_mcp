"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const sse_js_1 = require("@modelcontextprotocol/sdk/server/sse.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const USER_AGENT = "silvernote-mcp/1.0";
// Create Express app
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Create server instance with proper SDK
const server = new index_js_1.Server({
    name: "silvernote",
    version: "1.0.0",
}, {
    capabilities: {
        tools: {},
    },
});
// Define the tool
const tools = [
    {
        name: "get_version",
        description: "Get Silvernote API version",
        inputSchema: {
            type: "object",
            properties: {},
            required: [],
        },
    },
];
// Handler for listing tools
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    console.log("📋 Listing tools...");
    return { tools };
});
// Handler for calling tools
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    console.log(`🔧 Calling tool: ${name}`);
    try {
        if (name === "get_version") {
            const v = await fetch('https://api.silvernote.fr/version', {
                method: 'GET',
                headers: {
                    "Authorization": 'sk_live_2ec1e84b275f0156f652bdb92f1687af10464441a668a09594570b72678cc471',
                    "User-Agent": USER_AGENT
                }
            }).then(res => res.json()).then(res => res.v);
            return {
                content: [
                    {
                        type: "text",
                        text: `Silvernote API Version: ${v}`,
                    },
                ],
            };
        }
        throw new Error(`Unknown tool: ${name}`);
    }
    catch (error) {
        console.error(`❌ Error calling tool ${name}:`, error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${error.message}`,
                },
            ],
            isError: true,
        };
    }
});
// SSE endpoint - Claude connects here
app.get('/sse', async (req, res) => {
    console.log('📡 New SSE connection established');
    try {
        // Create SSE transport
        const transport = new sse_js_1.SSEServerTransport('/message', res);
        // Connect server to transport
        await server.connect(transport);
        console.log('✅ Server connected to SSE transport');
        // Handle client disconnect
        req.on('close', () => {
            console.log('🔌 SSE connection closed');
        });
    }
    catch (error) {
        console.error('❌ Error setting up SSE connection:', error);
        res.status(500).send('Internal Server Error');
    }
});
// Message endpoint - Receives requests from client
app.post('/message', async (req, res) => {
    console.log('📩 Received message:', JSON.stringify(req.body, null, 2));
    // The SSE transport handles messages automatically
    // Just acknowledge receipt
    res.status(200).send();
});
// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        server: 'silvernote-mcp',
        version: '1.0.0',
        transport: 'sse',
        endpoints: {
            sse: 'GET /sse - Connect via Server-Sent Events',
            message: 'POST /message - Send messages to server',
            health: 'GET /health - Health check'
        }
    });
});
// Root endpoint with info
app.get('/', (req, res) => {
    res.json({
        name: 'Silvernote MCP Server',
        version: '1.0.0',
        transport: 'sse',
        endpoints: {
            sse: '/sse',
            message: '/message',
            health: '/health'
        },
        claudeConfig: {
            mcpServers: {
                silvernote: {
                    url: `http://localhost:${PORT}/sse`,
                    transport: "sse"
                }
            }
        }
    });
});
// Start HTTP server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log('');
    console.log('🚀 Silvernote MCP Server Started!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`📡 SSE endpoint:     http://localhost:${PORT}/sse`);
    console.log(`📮 Message endpoint: http://localhost:${PORT}/message`);
    console.log(`❤️  Health check:    http://localhost:${PORT}/health`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
    console.log('🔧 Claude Desktop Configuration:');
    console.log('');
    console.log(JSON.stringify({
        mcpServers: {
            silvernote: {
                url: `http://localhost:${PORT}/sse`,
                transport: "sse"
            }
        }
    }, null, 2));
    console.log('');
});
exports.default = app;
