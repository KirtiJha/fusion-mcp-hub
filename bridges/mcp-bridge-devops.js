#!/usr/bin/env node

/**
 * MCP WebSocket Bridge - Salesforce DevOps Server
 * Bridges WebSocket connections to STDIO MCP servers
 */

const WebSocket = require("ws");
const { spawn } = require("child_process");
const path = require("path");

// Load environment variables from .env file
require("dotenv").config();

const PORT = process.env.DEVOPS_PORT || 3003;

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`Salesforce DevOps MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);

wss.on("connection", (ws) => {
  console.log("Client connected to DevOps server");

  // Spawn the Salesforce DevOps MCP server
  const serverPath = path.join(
    __dirname,
    "../salesforce-devops-mcp-server/dist/index.js"
  );
  const mcpServer = spawn("node", [serverPath], {
    stdio: ["pipe", "pipe", "inherit"],
    env: process.env,
  });

  let isConnected = true;
  let responseBuffer = ""; // Buffer for incomplete responses

  // Bridge WebSocket → STDIO
  ws.on("message", (data) => {
    if (isConnected && mcpServer.stdin) {
      console.log("→ Sending to DevOps MCP server:", data.toString());
      mcpServer.stdin.write(data + "\n");
    }
  });

  // Bridge STDIO → WebSocket with proper buffering for large responses
  mcpServer.stdout.on("data", (data) => {
    if (isConnected && ws.readyState === WebSocket.OPEN) {
      const chunk = data.toString();
      responseBuffer += chunk;

      // Try to parse complete JSON responses
      const lines = responseBuffer.split("\n");
      responseBuffer = lines.pop() || ""; // Keep the last incomplete line

      for (const line of lines) {
        if (line.trim()) {
          try {
            // Validate that it's complete JSON
            JSON.parse(line);
            console.log("← Sending to client from DevOps server:", line);
            ws.send(line);
          } catch (e) {
            // Not complete JSON yet, add back to buffer
            responseBuffer = line + "\n" + responseBuffer;
          }
        }
      }
    }
  });

  mcpServer.on("error", (error) => {
    console.error("DevOps MCP server error:", error);
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          error: "DevOps MCP server error",
          details: error.message,
        })
      );
    }
  });

  mcpServer.on("close", (code) => {
    console.log(`DevOps MCP server exited with code ${code}`);
    isConnected = false;
    if (ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected from DevOps server");
    isConnected = false;
    if (mcpServer && !mcpServer.killed) {
      mcpServer.kill();
    }
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    isConnected = false;
    if (mcpServer && !mcpServer.killed) {
      mcpServer.kill();
    }
  });
});

wss.on("error", (error) => {
  console.error("WebSocket server error:", error);
});

process.on("SIGINT", () => {
  console.log("Shutting down DevOps MCP WebSocket Bridge...");
  process.exit(0);
});
