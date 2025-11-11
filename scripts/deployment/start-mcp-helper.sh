#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔══════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║      Starting MCP Configuration Helper...               ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════╝${NC}"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}⚠️  Node.js is not installed${NC}"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

# Check if mcp-config-helper.js exists
if [ ! -f "mcp-config-helper.js" ]; then
    echo -e "${YELLOW}⚠️  mcp-config-helper.js not found${NC}"
    echo "Please run this script from the project root directory"
    exit 1
fi

# Check if port 3999 is already in use
if lsof -Pi :3999 -sTCP:LISTEN -t >/dev/null ; then
    echo -e "${YELLOW}⚠️  Port 3999 is already in use${NC}"
    echo ""
    echo "Options:"
    echo "  1. Kill the existing process:"
    echo "     kill \$(lsof -t -i:3999)"
    echo ""
    echo "  2. Or choose a different port by editing mcp-config-helper.js"
    exit 1
fi

echo -e "${GREEN}✓${NC} Node.js found: $(node --version)"
echo -e "${GREEN}✓${NC} Port 3999 is available"
echo ""

# Start the helper
echo -e "${BLUE}Starting helper on http://localhost:3999${NC}"
echo ""
node mcp-config-helper.js
