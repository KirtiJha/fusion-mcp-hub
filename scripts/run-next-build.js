#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
const { spawnSync } = require("child_process");

const polyfillPath = path.join(__dirname, "..", "polyfills", "server-global.js");
const existingNodeOptions = process.env.NODE_OPTIONS || "";

// Check if our polyfill is already in NODE_OPTIONS
if (!existingNodeOptions.includes(polyfillPath)) {
  // In IBM Cirrus/Dynatrace environments, NODE_OPTIONS might be malformed
  // Clear it and only use our polyfill for the build process
  console.log("[Build Script] Original NODE_OPTIONS:", existingNodeOptions);
  
  // Set only our polyfill - Dynatrace agent isn't needed for the build step
  process.env.NODE_OPTIONS = `--require ${polyfillPath}`;
  
  console.log("[Build Script] New NODE_OPTIONS:", process.env.NODE_OPTIONS);
}

const nextBin = require.resolve("next/dist/bin/next");
const result = spawnSync(process.execPath, [nextBin, "build"], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  console.error(result.error);
}

process.exit(result.status ?? (result.error ? 1 : 0));
