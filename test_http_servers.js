#!/usr/bin/env node

/**
 * Test script for MCP HTTP servers
 * Tests the health and tool endpoints of all HTTP MCP servers
 */

const http = require('http');

const servers = [
  { name: 'Milvus', port: 3006, path: '/health' },
  { name: 'Atlassian', port: 3007, path: '/health' },
  { name: 'Box', port: 3008, path: '/health' }
];

async function testServer(server) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: server.port,
      path: server.path,
      method: 'GET',
      timeout: 5000
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({
            server: server.name,
            status: 'success',
            statusCode: res.statusCode,
            data: json
          });
        } catch (e) {
          resolve({
            server: server.name,
            status: 'error',
            statusCode: res.statusCode,
            error: 'Invalid JSON response',
            data: data
          });
        }
      });
    });

    req.on('error', (err) => {
      resolve({
        server: server.name,
        status: 'error',
        error: err.message
      });
    });

    req.on('timeout', () => {
      req.destroy();
      resolve({
        server: server.name,
        status: 'error',
        error: 'Timeout'
      });
    });

    req.end();
  });
}

async function testAllServers() {
  console.log('Testing MCP HTTP Servers...\n');
  
  for (const server of servers) {
    console.log(`Testing ${server.name} server on port ${server.port}...`);
    const result = await testServer(server);
    
    if (result.status === 'success') {
      console.log(`✅ ${result.server}: ${result.data.status || 'OK'}`);
      if (result.data.tools !== undefined) {
        console.log(`   Tools available: ${result.data.tools}`);
      }
    } else {
      console.log(`❌ ${result.server}: ${result.error}`);
    }
    console.log('');
  }
}

if (require.main === module) {
  testAllServers().catch(console.error);
}

module.exports = { testServer, testAllServers };