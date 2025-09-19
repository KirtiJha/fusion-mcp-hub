#!/usr/bin/env node

/**
 * MCP WebSocket Bridge for Milvus Server
 * Bridges WebSocket connections to STDIO MCP servers
 */

const WebSocket = require("ws");
const { spawn } = require("child_process");
const path = require("path");

const PORT = process.env.PORT || 3002; // Use different port

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`Milvus MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);

wss.on("connection", (ws) => {
  console.log("Client connected");

  // Spawn the Milvus MCP server
  const milvusPath = path.join(__dirname, "../mcp-server-isc-milvus");
  const mcpServer = spawn("python", ["run_server.py"], {
    stdio: ["pipe", "pipe", "inherit"],
    cwd: milvusPath,
    env: {
      ...process.env,
      PATH: process.env.PATH + ":" + path.join(milvusPath, ".venv/bin"),
    },
  });

  let isConnected = true;
  let responseBuffer = ""; // Buffer for incomplete responses

  // Bridge WebSocket → STDIO
  ws.on("message", (data) => {
    if (isConnected && mcpServer.stdin) {
      console.log("→ Sending to MCP server:", data.toString());
      mcpServer.stdin.write(data + "\n");
    }
  });

  // Bridge STDIO → WebSocket with proper buffering for large responses
  mcpServer.stdout.on("data", (data) => {
    if (isConnected && ws.readyState === WebSocket.OPEN) {
      const chunk = data.toString();
      responseBuffer += chunk;

      // Process complete JSON messages from the buffer
      while (responseBuffer.includes("\n")) {
        const newlineIndex = responseBuffer.indexOf("\n");
        const message = responseBuffer.slice(0, newlineIndex).trim();
        responseBuffer = responseBuffer.slice(newlineIndex + 1);

        if (message) {
          try {
            // Validate it's complete JSON
            JSON.parse(message);
            console.log("← Received from MCP server:", message);
            ws.send(message);
          } catch {
            // If JSON is incomplete, it might be split across chunks
            // Put it back and wait for more data
            responseBuffer = message + "\n" + responseBuffer;
            break;
          }
        }
      }
    }
  });

  // Handle server errors
  mcpServer.stderr.on("data", (data) => {
    console.error("MCP server error:", data.toString());
  });

  mcpServer.on("close", (code) => {
    console.log(`MCP server exited with code ${code}`);
    isConnected = false;
    if (ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  });

  // Handle WebSocket close
  ws.on("close", () => {
    console.log("Client disconnected");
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

// Handle bridge shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down MCP bridge...");
  wss.close();
  process.exit(0);
});
