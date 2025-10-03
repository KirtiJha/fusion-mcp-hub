#!/usr/bin/env node

/**
 * Authentication Setup Validator
 *
 * This script validates that all required environment variables
 * for authentication are properly configured.
 */

const requiredEnvVars = [
  "NEXTAUTH_URL",
  "NEXTAUTH_SECRET",
  "MONGODB_URI",
  "MONGODB_DB",
];

console.log("🔐 Fusion MCP Hub - Authentication Setup Validator\n");

// Check required variables
let hasErrors = false;
console.log("✅ Checking required environment variables...");
requiredEnvVars.forEach((varName) => {
  if (!process.env[varName]) {
    console.log(`❌ Missing required variable: ${varName}`);
    hasErrors = true;
  } else {
    console.log(`✅ ${varName}: Set`);
  }
});

console.log("\n📋 Checking optional authentication providers...");

// Check W3ID configuration
const w3idVars = ["OIDC_CLIENT_ID", "OIDC_CLIENT_SECRET", "BLUE_GROUP"];
const hasW3ID = w3idVars.every((varName) => process.env[varName]);

if (hasW3ID) {
  console.log("✅ IBM W3ID configuration: Complete");
} else {
  console.log("⚠️  IBM W3ID configuration: Incomplete (optional)");
  w3idVars.forEach((varName) => {
    if (!process.env[varName]) {
      console.log(`   - Missing: ${varName}`);
    }
  });
}

// Check GitHub configuration
const githubVars = ["GITHUB_ID", "GITHUB_SECRET", "GITHUB_ISC_ORG"];
const hasGitHub = githubVars.every((varName) => process.env[varName]);

if (hasGitHub) {
  console.log("✅ GitHub Enterprise configuration: Complete");
} else {
  console.log("⚠️  GitHub Enterprise configuration: Incomplete (optional)");
  githubVars.forEach((varName) => {
    if (!process.env[varName]) {
      console.log(`   - Missing: ${varName}`);
    }
  });
}

// Validate NEXTAUTH_SECRET strength
if (process.env.NEXTAUTH_SECRET) {
  const secret = process.env.NEXTAUTH_SECRET;
  if (secret.length < 32) {
    console.log("⚠️  NEXTAUTH_SECRET should be at least 32 characters long");
  } else {
    console.log("✅ NEXTAUTH_SECRET: Strong");
  }
}

// Summary
console.log("\n📊 Summary:");
if (hasErrors) {
  console.log(
    "❌ Authentication setup has errors. Please fix the required variables."
  );
  process.exit(1);
} else if (!hasW3ID && !hasGitHub) {
  console.log(
    "⚠️  No authentication providers configured. Users will not be able to sign in."
  );
  console.log("   Configure at least one: IBM W3ID or GitHub Enterprise");
  process.exit(1);
} else {
  console.log("✅ Authentication setup looks good!");
  console.log(
    `   Active providers: ${[
      hasW3ID && "IBM W3ID",
      hasGitHub && "GitHub Enterprise",
    ]
      .filter(Boolean)
      .join(", ")}`
  );
}

console.log("\n🚀 Next steps:");
console.log("1. Start your MongoDB instance");
console.log("2. Run: npm run dev");
console.log("3. Visit: http://localhost:3000");
console.log("4. Test the authentication flow");
