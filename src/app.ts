#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  Tool,
} from "@modelcontextprotocol/sdk/types.js";

const USER_AGENT = "silvernote-mcp/1.0";

// Create server instance
const server = new Server(
  {
    name: "silvernote",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Define the tools
const tools: Tool[] = [
  {
    name: "get_version",
    description: "Get Silvernote API version",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "test_connection",
    description: "Test connection to Silvernote API",
    inputSchema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
];

// Handler for listing tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  console.error("📋 Listing tools..."); // Use console.error for logging (stderr)
  return { tools };
});

// Handler for calling tools
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  console.error(`🔧 Calling tool: ${name}`);

  try {
    if (name === "get_version") {
      const response = await fetch('https://api.silvernote.fr/version', {
        method: 'GET',
        headers: {
          "Authorization": 'sk',
          "User-Agent": USER_AGENT
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      const version = data.v || 'unknown';

      console.error(`✅ Got version: ${version}`);

      return {
        content: [
          {
            type: "text",
            text: `Silvernote API Version: ${version}`,
          },
        ],
      };
    }

    if (name === "test_connection") {
      return {
        content: [
          {
            type: "text",
            text: "Connection to Silvernote MCP server is working! ✅",
          },
        ],
      };
    }

    throw new Error(`Unknown tool: ${name}`);
  } catch (error: any) {
    console.error(`❌ Error calling tool ${name}:`, error.message);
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

// Main function to start the server
async function main() {
  console.error("🚀 Starting Silvernote MCP Server...");
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error("✅ MCP Server running on stdio");
  console.error("📡 Waiting for requests from Claude Desktop...");
}

// Run the server
main().catch((error) => {
  console.error("❌ Fatal error in main():", error);
  process.exit(1);
});