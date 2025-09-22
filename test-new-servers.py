#!/usr/bin/env python3
"""
Test script for the new Atlassian and Box HTTP servers
This script tests the health endpoints and tool listing for both servers
"""
import asyncio
import aiohttp
import json
import sys

async def test_server(session, port, name):
    """Test a single server"""
    base_url = f"http://localhost:{port}"
    
    print(f"\n🔄 Testing {name} server on port {port}...")
    
    try:
        # Test health endpoint
        async with session.get(f"{base_url}/health") as response:
            if response.status == 200:
                health_data = await response.json()
                print(f"✅ Health check passed: {health_data['status']}")
                print(f"   Server: {health_data['server']}")
                print(f"   Tools: {health_data['tools']}")
            else:
                print(f"❌ Health check failed: HTTP {response.status}")
                return False
    except Exception as e:
        print(f"❌ Health check error: {e}")
        return False
    
    try:
        # Test tools listing
        async with session.get(f"{base_url}/tools") as response:
            if response.status == 200:
                tools_data = await response.json()
                tools = tools_data.get('tools', [])
                print(f"✅ Tools listing successful: {len(tools)} tools available")
                
                # Show first few tools
                for i, tool in enumerate(tools[:3]):
                    print(f"   • {tool['name']}: {tool['description']}")
                if len(tools) > 3:
                    print(f"   • ... and {len(tools) - 3} more tools")
                    
            else:
                print(f"❌ Tools listing failed: HTTP {response.status}")
                return False
    except Exception as e:
        print(f"❌ Tools listing error: {e}")
        return False
    
    # Test a simple tool call (this might fail if the tool isn't properly implemented yet)
    try:
        tool_request = {
            "name": "confluence_list_spaces" if "atlassian" in name.lower() else "box_who_am_i",
            "arguments": {}
        }
        
        async with session.post(f"{base_url}/tools/call", json=tool_request) as response:
            if response.status == 200:
                result = await response.json()
                print(f"✅ Sample tool call successful")
                if result.get('isError'):
                    print(f"   Note: Tool returned an error (expected if not configured)")
                else:
                    print(f"   Tool executed successfully")
            else:
                print(f"⚠️  Sample tool call failed: HTTP {response.status} (expected if not configured)")
    except Exception as e:
        print(f"⚠️  Sample tool call error: {e} (expected if not configured)")
    
    return True

async def main():
    """Main test function"""
    print("🧪 Testing New MCP HTTP Servers")
    print("================================")
    
    servers_to_test = [
        (3007, "Atlassian"),
        (3008, "Box")
    ]
    
    async with aiohttp.ClientSession() as session:
        results = []
        
        for port, name in servers_to_test:
            result = await test_server(session, port, name)
            results.append((name, result))
        
        print("\n📋 Test Summary:")
        print("================")
        
        all_passed = True
        for name, result in results:
            status = "✅ PASS" if result else "❌ FAIL"
            print(f"{status} {name} server")
            if not result:
                all_passed = False
        
        if all_passed:
            print("\n🎉 All servers are responding correctly!")
            print("💡 Note: Tool execution may fail if environment variables are not configured")
        else:
            print("\n❌ Some servers failed. Check if they are running:")
            print("   - For Atlassian: cd mcp-atlassian && ./start_http.sh")
            print("   - For Box: cd mcp-server-box && ./start_http.sh")
            sys.exit(1)

if __name__ == "__main__":
    asyncio.run(main())