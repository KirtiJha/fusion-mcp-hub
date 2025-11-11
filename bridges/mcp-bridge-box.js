#!/usr/bin/env node

/**
 * MCP WebSocket Bridge for Box Server
 * Bridges WebSocket connections to Box MCP server running with HTTP transport
 * The Box server provides file management and AI tools
 */

const WebSocket = require("ws");
const http = require("http");

const PORT = process.env.BOX_PORT || 3004;
const HTTP_SERVER_PORT = 3008; // Port where the Box HTTP server runs

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`Box MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);
console.log(`Expecting HTTP server to be running on port ${HTTP_SERVER_PORT}`);
console.log(
  `💡 Start Box HTTP server manually: cd ../mcp-server-box && ./start_http.sh`
);
console.log(
  `🔧 Configure Box: Create .env file with BOX_CLIENT_ID, BOX_CLIENT_SECRET, etc.`
);

// Function to make HTTP requests to the MCP server
function makeHttpRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: HTTP_SERVER_PORT,
      path: path,
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (data) {
      const jsonData = JSON.stringify(data);
      options.headers["Content-Length"] = Buffer.byteLength(jsonData);
    }

    const req = http.request(options, (res) => {
      let responseData = "";

      res.on("data", (chunk) => {
        responseData += chunk;
      });

      res.on("end", () => {
        try {
          const parsedData = JSON.parse(responseData);
          resolve(parsedData);
        } catch (error) {
          resolve({ error: "Invalid JSON response", raw: responseData });
        }
      });
    });

    req.on("error", (error) => {
      reject(error);
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

wss.on("connection", (ws) => {
  console.log("Client connected to Box bridge");

  let isConnected = true;

  // Handle WebSocket messages and forward to HTTP server
  ws.on("message", async (data) => {
    if (!isConnected) return;

    try {
      const message = JSON.parse(data.toString());
      console.log(
        "→ Received WebSocket message:",
        JSON.stringify(message, null, 2)
      );

      // Handle different MCP message types
      if (message.method === "tools/list") {
        try {
          const response = await makeHttpRequest("GET", "/tools");
          const mcpResponse = {
            jsonrpc: "2.0",
            id: message.id,
            result: {
              tools: response.tools || [],
            },
          };

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(mcpResponse));
          }
        } catch (error) {
          console.error("Error listing tools:", error);
          const errorResponse = {
            jsonrpc: "2.0",
            id: message.id,
            error: {
              code: -32603,
              message: "Internal error",
              data: error.message,
            },
          };
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(errorResponse));
          }
        }
      } else if (message.method === "tools/call") {
        try {
          const toolRequest = {
            name: message.params.name,
            arguments: message.params.arguments || {},
          };

          const response = await makeHttpRequest(
            "POST",
            "/tools/call",
            toolRequest
          );

          const mcpResponse = {
            jsonrpc: "2.0",
            id: message.id,
            result: {
              content: response.content || [
                { type: "text", text: JSON.stringify(response) },
              ],
              isError: response.isError || false,
            },
          };

          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(mcpResponse));
          }
        } catch (error) {
          console.error("Error calling tool:", error);
          const errorResponse = {
            jsonrpc: "2.0",
            id: message.id,
            error: {
              code: -32603,
              message: "Internal error",
              data: error.message,
            },
          };
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(errorResponse));
          }
        }
      } else if (message.method === "initialize") {
        // Handle initialization
        const initResponse = {
          jsonrpc: "2.0",
          id: message.id,
          result: {
            protocolVersion: "2024-11-05",
            capabilities: {
              tools: {},
              logging: {},
            },
            serverInfo: {
              name: "mcp-server-box",
              version: "1.0.0",
            },
          },
        };

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(initResponse));
        }
      } else {
        // Handle other methods or unknown methods
        const errorResponse = {
          jsonrpc: "2.0",
          id: message.id,
          error: {
            code: -32601,
            message: "Method not found",
            data: `Unknown method: ${message.method}`,
          },
        };
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(errorResponse));
        }
      }
    } catch (error) {
      console.error("Error processing WebSocket message:", error);
      const errorResponse = {
        jsonrpc: "2.0",
        id: null,
        error: {
          code: -32700,
          message: "Parse error",
          data: error.message,
        },
      };
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(errorResponse));
      }
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected from Box bridge");
    isConnected = false;
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    isConnected = false;
  });
});

// Cleanup on exit
process.on("SIGINT", () => {
  console.log("\nShutting down Box bridge...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Received SIGTERM, shutting down Box bridge...");
  process.exit(0);
});
