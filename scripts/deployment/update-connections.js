// Utility script to add connection modes to all MCP servers
const serverConfigs = [
  {
    id: "salesforce-mcp-server",
    httpPort: 3000,
    wsPort: 3001,
    bridge: "../bridges/mcp-bridge.js",
  },
  {
    id: "salesforce-admin-mcp-server",
    httpPort: 3004,
    wsPort: 3005,
    bridge: "../bridges/mcp-bridge-admin.js",
  },
  {
    id: "salesforce-devops-mcp-server",
    httpPort: 3003,
    wsPort: 3006,
    bridge: "../bridges/mcp-bridge-devops.js",
  },
  {
    id: "salesforce-developer-mcp-server",
    httpPort: 3002,
    wsPort: 3007,
    bridge: "../bridges/mcp-bridge-developer.js",
  },
  {
    id: "salesforce-business-mcp-server",
    httpPort: 3001,
    wsPort: 3008,
    bridge: "../bridges/mcp-bridge-business.js",
  },
  {
    id: "carbon-salesforce-mcp",
    httpPort: 3005,
    wsPort: 3009,
    bridge: "../bridges/mcp-bridge-carbon.js",
  },
  {
    id: "milvus-mcp-server",
    httpPort: 3006,
    wsPort: 3010,
    bridge: "../bridges/mcp-bridge-milvus.js",
  },
];

function generateConnectionModes(config) {
  return `    connectionModes: {
      websocket: {
        enabled: true,
        port: ${config.wsPort},
        endpoint: "ws://localhost:${config.wsPort}",
        bridge: "${config.bridge}",
        description: "Legacy WebSocket connection via bridge (compatible with existing setup)"
      },
      http: {
        enabled: true,
        port: ${config.httpPort},
        endpoint: "http://localhost:${config.httpPort}",
        description: "Direct HTTP API connection (recommended for production)"
      }
    },`;
}

// Generate connection modes for all servers
serverConfigs.forEach((config) => {
  console.log(`// ${config.id}`);
  console.log(generateConnectionModes(config));
  console.log("");
});
