#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
const { spawnSync } = require("child_process");

const polyfillPath = path.join(__dirname, "..", "polyfills", "server-global.js");
const existingNodeOptions = process.env.NODE_OPTIONS || "";

console.log("[Build Script] Original NODE_OPTIONS:", existingNodeOptions);

// Completely unset NODE_OPTIONS to avoid Dynatrace agent conflicts
// The polyfill will be loaded via a different mechanism
delete process.env.NODE_OPTIONS;

console.log("[Build Script] NODE_OPTIONS cleared for build process");

// Pass the polyfill directly to the node process via --require flag
const nextBin = require.resolve("next/dist/bin/next");
const result = spawnSync(process.execPath, [
  `--require`,
  polyfillPath,
  nextBin,
  "build"
], {
  stdio: "inherit",
  env: process.env,
});

if (result.error) {
  console.error(result.error);
}

process.exit(result.status ?? (result.error ? 1 : 0));
