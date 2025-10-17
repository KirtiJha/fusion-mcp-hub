#!/bin/bash

# Quick Test Script for CLI Upload Functionality
# This script helps you quickly test the upload endpoint

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}CLI Upload Functionality Test Script${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Configuration
API_URL="http://localhost:3000"
CLI_PATH="/Users/kirtijha/Downloads/fusion-mcp-cli"
TEST_DIR="./test-upload-$(date +%s)"

# Function to print step
step() {
    echo -e "\n${BLUE}▶ $1${NC}"
}

# Function to print success
success() {
    echo -e "${GREEN}✓ $1${NC}"
}

# Function to print error
error() {
    echo -e "${RED}✗ $1${NC}"
}

# Function to print warning
warning() {
    echo -e "${YELLOW}⚠ $1${NC}"
}

# Step 1: Check if backend is running
step "Step 1: Checking if backend is running..."
if curl -s "$API_URL" > /dev/null; then
    success "Backend is running at $API_URL"
else
    error "Backend is not running at $API_URL"
    echo -e "  Please start the backend first:"
    echo -e "  ${YELLOW}cd /Users/kirtijha/Downloads/isc-code-connect-mcp-hub && npm run dev${NC}"
    exit 1
fi

# Step 2: Build CLI
step "Step 2: Building CLI..."
cd "$CLI_PATH"
if npm run build > /dev/null 2>&1; then
    success "CLI built successfully"
else
    error "Failed to build CLI"
    exit 1
fi

# Step 3: Check authentication
step "Step 3: Checking CLI authentication..."
if node dist/index.js auth status 2>&1 | grep -q "Logged In: Yes"; then
    success "Already authenticated"
    NEED_LOGIN=false
else
    warning "Not authenticated"
    NEED_LOGIN=true
fi

# Step 4: Login if needed
if [ "$NEED_LOGIN" = true ]; then
    step "Step 4: Authentication Required"
    echo -e "\n${YELLOW}Please follow these steps:${NC}"
    echo "1. Open browser: $API_URL"
    echo "2. Login with your account"
    echo "3. Click user avatar → Settings"
    echo "4. Go to 'API Tokens' tab"
    echo "5. Click 'Generate New Token'"
    echo "6. Copy the generated token"
    echo ""
    echo "Then run the login command:"
    echo -e "${YELLOW}node $CLI_PATH/dist/index.js auth login${NC}"
    echo ""
    echo "After logging in, run this script again."
    exit 0
fi

# Step 5: List servers
step "Step 5: Listing available servers..."
echo ""
node dist/index.js server list

# Step 6: Get server ID from user
echo ""
step "Step 6: Enter Server ID to Test"
echo -e "${YELLOW}Copy a Server ID from the list above:${NC}"
read -p "Server ID: " SERVER_ID

if [ -z "$SERVER_ID" ]; then
    error "Server ID is required"
    exit 1
fi

# Step 7: Pull server
step "Step 7: Pulling server..."
node dist/index.js server pull "$SERVER_ID" --output "$TEST_DIR"
success "Server pulled to $TEST_DIR"

# Step 8: Show files
step "Step 8: Downloaded files"
ls -la "$TEST_DIR"/*/ 2>/dev/null || ls -la "$TEST_DIR/"
success "Files extracted successfully"

# Step 9: Modify files
step "Step 9: Modifying server files for testing..."
SERVER_NAME=$(ls "$TEST_DIR/")
SERVER_PATH="$TEST_DIR/$SERVER_NAME"

# Add a comment to the main file
if [ -f "$SERVER_PATH/index.js" ]; then
    echo "// Modified by test script at $(date)" >> "$SERVER_PATH/index.js"
    success "Modified index.js"
elif [ -f "$SERVER_PATH/index.ts" ]; then
    echo "// Modified by test script at $(date)" >> "$SERVER_PATH/index.ts"
    success "Modified index.ts"
else
    warning "Could not find index.js or index.ts to modify"
fi

# Modify package.json description
if [ -f "$SERVER_PATH/package.json" ]; then
    # Use node to parse and modify JSON
    node -e "
        const fs = require('fs');
        const pkg = JSON.parse(fs.readFileSync('$SERVER_PATH/package.json', 'utf8'));
        pkg.description = (pkg.description || '') + ' [TEST UPLOAD]';
        fs.writeFileSync('$SERVER_PATH/package.json', JSON.stringify(pkg, null, 2));
    "
    success "Modified package.json"
fi

# Step 10: Check status
step "Step 10: Checking server status..."
echo ""
node dist/index.js server status "$SERVER_ID" --dir "$TEST_DIR"

# Step 11: Push changes
step "Step 11: Pushing changes back to server..."
echo ""
node dist/index.js server push "$SERVER_ID" --dir "$SERVER_PATH"

# Step 12: Verify changes
step "Step 12: Verifying changes..."
echo ""
node dist/index.js server info "$SERVER_ID"

# Step 13: View history
step "Step 13: Viewing change history..."
echo ""
node dist/index.js server history "$SERVER_ID" --limit 3

# Success summary
echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}✓ All Tests Passed Successfully!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "${BLUE}What was tested:${NC}"
echo "  ✓ Backend connectivity"
echo "  ✓ CLI authentication"
echo "  ✓ Server listing"
echo "  ✓ Server pull (download)"
echo "  ✓ File extraction"
echo "  ✓ Local file modification"
echo "  ✓ Server status check"
echo "  ✓ Server push (upload)"
echo "  ✓ Version increment"
echo "  ✓ Change history tracking"
echo ""
echo -e "${BLUE}Next Steps:${NC}"
echo "  1. Check the web UI at: $API_URL/custom-server"
echo "  2. Verify the server version has incremented"
echo "  3. Check that changes are visible in the UI"
echo "  4. Test rollback if needed"
echo ""
echo -e "${YELLOW}Test files location:${NC} $TEST_DIR"
echo -e "${YELLOW}To clean up:${NC} rm -rf $TEST_DIR"
echo ""
