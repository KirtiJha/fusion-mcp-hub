#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const path = require("path");
const { spawnSync } = require("child_process");

const polyfillPath = path.join(__dirname, "..", "polyfills", "server-global.js");
const quotedRequireOption = `--require "${polyfillPath}"`;
const existingNodeOptions = process.env.NODE_OPTIONS || "";

if (!existingNodeOptions.includes(polyfillPath)) {
  process.env.NODE_OPTIONS = `${existingNodeOptions} ${quotedRequireOption}`.trim();
} else {
  process.env.NODE_OPTIONS = existingNodeOptions.trim();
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
