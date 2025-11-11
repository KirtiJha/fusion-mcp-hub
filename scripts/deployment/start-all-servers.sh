#!/bin/bash

# ISC Code Connect MCP Hub - Start All Servers
# This script starts all 9 MCP servers on their designated ports

echo "🚀 Starting ISC Code Connect MCP Hub - All Servers"
echo "=================================================="

# Function to check if port is available
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $1 is already in use"
        return 1
    else
        echo "✅ Port $1 is available"
        return 0
    fi
}

# Function to start a Node.js server
start_node_server() {
    local dir=$1
    local port=$2
    local name=$3
    
    if [ -d "$dir" ]; then
        echo "🔄 Starting $name on port $port..."
        cd "$dir"
        if [ -f "package.json" ]; then
            npm install &>/dev/null
            npm run build &>/dev/null
            npm run start:http &
            echo "✅ $name started on port $port"
        else
            echo "❌ No package.json found in $dir"
        fi
        cd ..
    else
        echo "❌ Directory $dir not found"
    fi
}

# Function to start Python server
start_python_server() {
    local dir=$1
    local port=$2
    local name=$3
    
    if [ -d "$dir" ]; then
        echo "🔄 Starting $name on port $port..."
        cd "$dir"
        if [ -f ".venv/bin/activate" ]; then
            source .venv/bin/activate
            python http_server.py &
            echo "✅ $name started on port $port"
        else
            echo "❌ No virtual environment found in $dir"
        fi
        cd ..
    else
        echo "❌ Directory $dir not found"
    fi
}

# Check all ports first
echo "🔍 Checking port availability..."
check_port 3000 || exit 1
check_port 3001 || exit 1
check_port 3002 || exit 1
check_port 3003 || exit 1
check_port 3004 || exit 1
check_port 3005 || exit 1
check_port 3006 || exit 1
check_port 3007 || exit 1
check_port 3008 || exit 1

echo ""
echo "🌟 All ports available! Starting servers..."
echo ""

# Start all servers
start_node_server "salesforce-mcp-server" 3000 "Salesforce Main MCP Server (39 tools)"
sleep 2

start_node_server "salesforce-business-mcp-server" 3001 "Salesforce Business MCP Server (25 tools)"
sleep 2

start_node_server "salesforce-developer-mcp-server" 3002 "Salesforce Developer MCP Server (29 tools)"
sleep 2

start_node_server "salesforce-devops-mcp-server" 3003 "Salesforce DevOps MCP Server (29 tools)"
sleep 2

start_node_server "salesforce-admin-mcp-server" 3004 "Salesforce Admin MCP Server (29 tools)"
sleep 2

start_node_server "carbon-salesforce-mcp-server" 3005 "Carbon Salesforce MCP Server (4 tools)"
sleep 2

start_python_server "mcp-server-isc-milvus" 3006 "Milvus Vector MCP Server (14 tools)"
sleep 2

start_python_server "../mcp-atlassian" 3007 "Atlassian MCP Server (Jira & Confluence tools)"
sleep 2

start_python_server "../mcp-server-box" 3008 "Box MCP Server (File Management & AI tools)"

echo ""
echo "⏳ Waiting for all servers to initialize..."
sleep 10

echo ""
echo "🏥 Health Check - Testing All Servers"
echo "====================================="

# Health check function
health_check() {
    local port=$1
    local name=$2
    local tools=$3
    
    response=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:$port/health 2>/dev/null)
    if [ "$response" = "200" ]; then
        echo "✅ $name (Port $port) - HEALTHY - $tools tools"
    else
        echo "❌ $name (Port $port) - UNHEALTHY (HTTP $response)"
    fi
}

# Check all servers
health_check 3000 "Salesforce Main" "39"
health_check 3001 "Salesforce Business" "25"
health_check 3002 "Salesforce Developer" "29"
health_check 3003 "Salesforce DevOps" "29"
health_check 3004 "Salesforce Admin" "29"
health_check 3005 "Carbon Salesforce" "4"
health_check 3006 "Milvus Vector" "14"
health_check 3007 "Atlassian" "14"
health_check 3008 "Box" "25"

echo ""
echo "🎉 ISC Code Connect MCP Hub Startup Complete!"
echo "=============================================="
echo ""
echo "📊 Server Summary:"
echo "  • Total Servers: 9"
echo "  • Total Tools: 235+"
echo "  • Ports: 3000-3008"
echo ""
echo "🔗 Quick Links:"
echo "  • Salesforce Main:     http://localhost:3000/tools"
echo "  • Salesforce Business: http://localhost:3001/tools"
echo "  • Salesforce Developer:http://localhost:3002/tools"
echo "  • Salesforce DevOps:   http://localhost:3003/tools"
echo "  • Salesforce Admin:    http://localhost:3004/tools"
echo "  • Carbon Salesforce:   http://localhost:3005/tools"
echo "  • Milvus Vector:       http://localhost:3006/tools"
echo "  • Atlassian:           http://localhost:3007/tools"
echo "  • Box:                 http://localhost:3008/tools"
echo ""
echo "📝 Configuration:"
echo "  • Use claude-desktop-config.json for Claude Desktop integration"
echo "  • Set environment variables in .env files"
echo "  • Check individual server README files for detailed setup"
echo ""
echo "🛑 To stop all servers: pkill -f 'node.*mcp' && pkill -f 'python.*http_server' && pkill -f 'python.*start_http'"