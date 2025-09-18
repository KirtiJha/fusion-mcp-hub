# How to Connect to Local MCP Servers

## Overview

The ISC Code-Connect MCP Hub can connect to locally running MCP servers to test their tools in real-time. This guide explains how to set up and connect to various types of MCP servers.

## Connection Methods

### 1. WebSocket (Recommended)
**Best for:** Most MCP servers, real-time testing
**Format:** `ws://localhost:PORT`

#### Example: Salesforce MCP Server
```bash
# Navigate to your salesforce-mcp-server directory
cd /path/to/salesforce-mcp-server

# Install dependencies
npm install

# Build the server
npm run build

# Start with WebSocket transport
npx @modelcontextprotocol/server-transport-websocket dist/index.js --port 3000
```

Then connect using: `ws://localhost:3000`

#### Example: Memory MCP Server
```bash
# Install the memory server
npm install -g @modelcontextprotocol/server-memory

# Start with WebSocket transport
npx @modelcontextprotocol/server-memory --transport websocket --port 3001
```

Then connect using: `ws://localhost:3001`

### 2. STDIO (Not Browser Compatible)
**Limitation:** Requires desktop bridge application
**Format:** `stdio://path/to/server`

Browsers cannot directly spawn processes or communicate via STDIO. To use STDIO servers:
1. Use a desktop application like Claude Desktop
2. Or implement a local WebSocket-to-STDIO bridge

### 3. TCP (Not Browser Compatible)
**Limitation:** Requires WebSocket bridge
**Format:** `tcp://localhost:PORT`

Raw TCP connections are not available in browsers. Requires a WebSocket-to-TCP bridge service.

## Testing Flow

1. **Start Your Server:** Use WebSocket transport on any available port
2. **Open MCP Hub:** Navigate to your server's detail page
3. **Go to Test Tools Tab:** Click the "Test Tools" tab
4. **Connect:** Enter your WebSocket endpoint (e.g., `ws://localhost:3000`)
5. **Test Tools:** Select tools, fill parameters, and execute

## Example Server Configurations

### Salesforce MCP Server
```bash
# Environment setup
export SALESFORCE_USERNAME="your-username@example.com"
export SALESFORCE_PASSWORD="your-password+security-token"
export SALESFORCE_INSTANCE_URL="https://your-instance.salesforce.com"

# Start server
npm run build && npx @modelcontextprotocol/server-transport-websocket dist/index.js --port 3000
```

### Milvus MCP Server
```bash
# Python environment
cd mcp-server-isc-milvus
pip install -e .

# Start server (if it supports WebSocket - may need adaptation)
python -m mcp_server_milvus --transport websocket --port 3002
```

## Troubleshooting

### Connection Fails
- ✅ Check server is running: `curl http://localhost:PORT/health`
- ✅ Verify correct port number
- ✅ Ensure no firewall blocking
- ✅ Use `ws://` not `http://`

### Server Not Found
- ✅ Server must support WebSocket transport
- ✅ Check server logs for errors
- ✅ Verify MCP protocol implementation

### Tools Don't Load
- ✅ Check server implements `tools/list` method
- ✅ Verify MCP protocol version compatibility
- ✅ Check browser console for errors

## Protocol Details

The connection uses the Model Context Protocol (MCP) over WebSocket:

1. **Handshake:** Client sends `initialize` request
2. **Discovery:** Client calls `tools/list` to get available tools
3. **Execution:** Client calls `tools/call` with tool name and parameters
4. **Response:** Server returns structured results

## Security Notes

- Only connect to trusted local servers
- Servers have access to your local system
- Review tool permissions before execution
- Use secure WebSocket (wss://) for production