#!/usr/bin/env node

/* eslint-disable @typescript-eslint/no-require-imports */
const { execSync } = require("child_process");

if (process.env.CI === "true") {
  console.log(
    "[postinstall] CI environment detected, skipping TypeScript compile."
  );
  process.exit(0);
}

console.log("[postinstall] Running TypeScript compile...");
execSync("npm run compile", { stdio: "inherit" });
