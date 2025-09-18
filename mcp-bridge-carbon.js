#!/usr/bin/env node

/**
 * MCP WebSocket Bridge for Carbon Salesforce Server
 * Bridges WebSocket connections to STDIO MCP servers
 */

const WebSocket = require('ws');
const { spawn } = require('child_process');
const path = require('path');

const PORT = process.env.PORT || 3003; // Use different port

// Create WebSocket server
const wss = new WebSocket.Server({ port: PORT });

console.log(`Carbon Salesforce MCP WebSocket Bridge running on port ${PORT}`);
console.log(`Connect from browser using: ws://localhost:${PORT}`);

wss.on('connection', (ws) => {
  console.log('Client connected');
  
  // Spawn the Carbon Salesforce MCP server
  const carbonPath = path.join(__dirname, '../carbon-salesforce-mcp-server');
  const mcpServer = spawn('node', ['dist/index.js'], {
    stdio: ['pipe', 'pipe', 'inherit'],
    cwd: carbonPath,
    env: process.env
  });

  let isConnected = true;
  let responseBuffer = ''; // Buffer for incomplete responses

  // Bridge WebSocket → STDIO
  ws.on('message', (data) => {
    if (isConnected && mcpServer.stdin) {
      console.log('→ Sending to MCP server:', data.toString());
      mcpServer.stdin.write(data + '\n');
    }
  });

  // Bridge STDIO → WebSocket with proper buffering for large responses
  mcpServer.stdout.on('data', (data) => {
    if (isConnected && ws.readyState === WebSocket.OPEN) {
      const chunk = data.toString();
      responseBuffer += chunk;
      
      // Try to parse complete JSON messages from the buffer
      let messages = responseBuffer.split('\n');
      responseBuffer = messages.pop() || ''; // Keep the last incomplete message in buffer
      
      messages.forEach(message => {
        if (message.trim()) {
          try {
            // Validate it's complete JSON
            JSON.parse(message.trim());
            console.log('← Received from MCP server:', message.trim());
            ws.send(message.trim());
          } catch {
            // Not complete JSON yet, put it back in buffer
            responseBuffer = message + '\n' + responseBuffer;
          }
        }
      });
    }
  });

  // Handle server errors
  if (mcpServer.stderr) {
    mcpServer.stderr.on('data', (data) => {
      console.error('MCP server error:', data.toString());
    });
  }

  mcpServer.on('close', (code) => {
    console.log(`MCP server exited with code ${code}`);
    isConnected = false;
    if (ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  });

  mcpServer.on('error', (error) => {
    console.error('MCP server spawn error:', error);
    isConnected = false;
    if (ws.readyState === WebSocket.OPEN) {
      ws.close();
    }
  });

  // Handle WebSocket close
  ws.on('close', () => {
    console.log('Client disconnected');
    isConnected = false;
    if (mcpServer && !mcpServer.killed) {
      mcpServer.kill();
    }
  });

  ws.on('error', (error) => {
    console.error('WebSocket error:', error);
    isConnected = false;
    if (mcpServer && !mcpServer.killed) {
      mcpServer.kill();
    }
  });
});

// Handle bridge shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down MCP bridge...');
  wss.close();
  process.exit(0);
});