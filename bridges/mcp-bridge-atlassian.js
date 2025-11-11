#!/usr/bin/env node

/**
 * MCP WebSocket Bridge for Atlassian Server
 * Bridges WebSocket connections to Atlassian MCP server running with SSE transport
 * The Atlassian server supports both Confluence and Jira tools
 */

const WebSocket = require("ws");
const http = require("http");

const PORT = process.env.ATLASSIAN_PORT || 3003;
const SSE_SERVER_PORT = 3007; // Port where the Atlassian SSE server runs

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`Atlassian MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);
console.log(`Expecting SSE server to be running on port ${SSE_SERVER_PORT}`);
console.log(
  `💡 Start Atlassian SSE server manually: cd ../mcp-atlassian && ./start_http.sh`
);
console.log(
  `🔧 Configure Confluence: Set CONFLUENCE_URL, CONFLUENCE_USERNAME, CONFLUENCE_API_TOKEN`
);
console.log(`🔧 Configure Jira: Set JIRA_URL, JIRA_USERNAME, JIRA_API_TOKEN`);

// Function to make HTTP requests to the SSE server
function makeHttpRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "localhost",
      port: SSE_SERVER_PORT,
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
  console.log("Client connected to Atlassian bridge");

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
              name: "mcp-atlassian",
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
    console.log("Client disconnected from Atlassian bridge");
    isConnected = false;
  });

  ws.on("error", (error) => {
    console.error("WebSocket error:", error);
    isConnected = false;
  });
});

// Cleanup on exit
process.on("SIGINT", () => {
  console.log("\nShutting down Atlassian bridge...");
  process.exit(0);
});

process.on("SIGTERM", () => {
  console.log("Received SIGTERM, shutting down Atlassian bridge...");
  process.exit(0);
});
