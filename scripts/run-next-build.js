#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
const { spawnSync } = require("child_process");

const polyfillPath = path.join(__dirname, "..", "polyfills", "server-global.js");
const existingNodeOptions = process.env.NODE_OPTIONS || "";

// Check if our polyfill is already in NODE_OPTIONS
if (!existingNodeOptions.includes(polyfillPath)) {
  // Parse existing NODE_OPTIONS to handle multiple --require flags properly
  const options = existingNodeOptions.trim();
  
  // Append our --require at the end with proper spacing
  if (options) {
    process.env.NODE_OPTIONS = `${options} --require ${polyfillPath}`;
  } else {
    process.env.NODE_OPTIONS = `--require ${polyfillPath}`;
  }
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
