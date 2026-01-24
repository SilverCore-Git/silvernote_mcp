import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import express, { type Request, type Response } from "express";
import cors from 'cors';
import morgan from 'morgan';
import pkg from "../package.json";
const { version } = pkg;
import 'dotenv/config';


// create MCP server
const server = new McpServer({
  name: "silvernote-mcp",
  version,
});


// load MCP tools
import tools from "./assets/tools/index.js";
import type { Tool } from "./assets/MCPTypes.js";
import authenticate from "./assets/utils/authenticate";

tools.forEach((tool: Tool) => {
  server.tool(
    tool.name,
    tool.description,
    tool.params,
    tool.handler
  )
});


// create express server
const app = express();
app.use(cors({ origin: process.env.ORIGIN || "*" }));
app.use(morgan('dev'))

const transports = new Map<string, SSEServerTransport>();


app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Hello World from silvernote MCP Server !',
    repo: pkg.repository.url,
    author: pkg.author,
    license: pkg.license,
    mcp: {
      name: "silvernote-mcp",
      version,
      tools
    },
    express: {
      version: pkg.dependencies.express,
      port: PORT,
      routes: [
        {
          path: "/sse",
          method: "GET",
          description: "SSE Connect"
        },
        {
          path: "/messages",
          method: "POST",
          description: "Send message"
        }
      ]
    }
  });
})

// Endpoint for init SSE connect
app.get("/sse", authenticate, async (req: Request, res: Response) => {

  const transport = new SSEServerTransport("/messages", res);

  const sessionId = transport.sessionId; 
  transports.set(sessionId, transport);
  console.log(`Nouvelle connexion SSE : ${sessionId}`);

  res.on('close', () => {
    console.log(`Déconnexion : ${sessionId}`);
    transports.delete(sessionId);
  });

  await server.connect(transport);

});


app.post("/messages", authenticate, async (req: Request, res: Response) => {

  const sessionId = req.query.sessionId as string;
  const transport = transports.get(sessionId);

  if (transport) {
    await transport.handlePostMessage(req, res);
  } else {
    res.status(400).send("Session inconnue ou expirée");
  }

});


const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`MCP Server lauch on http://localhost:${PORT}/sse`);
});
