#!/usr/bin/env node

/**
 * MCP WebSocket Bridge
 * Bridges WebSocket connections to STDIO MCP servers
 */

const WebSocket = require('ws');
const { spawn } = require('child_process');
const path = require('path');

const PORT = process.env.PORT || 3001;

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  // Spawn the Salesforce MCP server
  const serverPath = path.join(__dirname, '../salesforce-mcp-server/dist/index.js');
  const mcpServer = spawn('node', [serverPath], {
    stdio: ['pipe', 'pipe', 'inherit'],
    env: process.env
  });

  let isConnected = true;

  // Bridge WebSocket → STDIO
  ws.on('message', (data) => {
    if (isConnected && mcpServer.stdin) {
      console.log('→ Sending to MCP server:', data.toString());
      mcpServer.stdin.write(data + '\n');
    }
  });

  // Bridge STDIO → WebSocket  
  mcpServer.stdout.on('data', (data) => {
    if (isConnected && ws.readyState === WebSocket.OPEN) {
      const message = data.toString().trim();
      if (message) {
        console.log('← Received from MCP server:', message);
        ws.send(message);
      }
    }
  });

  // Handle disconnection
  ws.on('close', () => {
    console.log('Client disconnected');
    isConnected = false;
    if (mcpServer && !mcpServer.killed) {
      mcpServer.kill();
    }
  });

  mcpServer.on('error', (error) => {
    console.error('MCP server error:', error);
    if (ws.readyState === WebSocket.OPEN) {
      ws.close(1011, 'Server error');
    }
  });

  mcpServer.on('exit', (code) => {
    console.log(`MCP server exited with code ${code}`);
    if (ws.readyState === WebSocket.OPEN) {
      ws.close(1000, 'Server closed');
    }
  });
});

wss.on('error', (error) => {
  console.error('WebSocket server error:', error);
});

process.on('SIGINT', () => {
  console.log('\nShutting down bridge...');
  wss.close(() => {
    process.exit(0);
  });
});