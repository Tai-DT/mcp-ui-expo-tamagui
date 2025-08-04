#!/bin/bash

echo "🔌 MCP UI Expo Tamagui Server - Connection Setup"
echo "==============================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

cd /Users/macbook/Desktop/Code/mcp-ui-expo-tamagui

echo -e "${BLUE}📋 Step 1: Building MCP server...${NC}"
export GEMINI_API_KEY=AIzaSyC0MdgM40z_WUtT75DXtsQLCiAuo1TfOwk
npm run build

echo -e "${BLUE}📋 Step 2: Testing MCP protocol compliance...${NC}"
echo '{"jsonrpc":"2.0","method":"tools/list","id":1}' | timeout 5s node build/index.js > /tmp/mcp_test.json 2>&1

if [ $? -eq 0 ]; then
    echo -e "${GREEN}✅ MCP server responds correctly${NC}"
    cat /tmp/mcp_test.json | head -20
else
    echo -e "${RED}❌ MCP server test failed${NC}"
    cat /tmp/mcp_test.json
fi

echo ""
echo -e "${BLUE}📋 Step 3: Setting up Claude Desktop config...${NC}"

# Create Claude config directory
mkdir -p ~/Library/Application\ Support/Claude/

# Copy config file
cp claude_desktop_config.json ~/Library/Application\ Support/Claude/claude_desktop_config.json

echo -e "${GREEN}✅ Claude Desktop config updated${NC}"
echo "Config location: ~/Library/Application Support/Claude/claude_desktop_config.json"

echo ""
echo -e "${BLUE}📋 Step 4: Starting MCP server...${NC}"

# Kill any existing server
pkill -f "node build/index.js" 2>/dev/null

# Start server in background
GEMINI_API_KEY=AIzaSyC0MdgM40z_WUtT75DXtsQLCiAuo1TfOwk nohup node build/index.js > mcp-server.log 2>&1 &
SERVER_PID=$!

sleep 2

if ps -p $SERVER_PID > /dev/null; then
    echo -e "${GREEN}✅ MCP server started (PID: $SERVER_PID)${NC}"
else
    echo -e "${RED}❌ Failed to start MCP server${NC}"
    cat mcp-server.log
    exit 1
fi

echo ""
echo -e "${GREEN}🎉 MCP Server Connection Setup Complete!${NC}"
echo ""
echo -e "${BLUE}📋 Next Steps:${NC}"
echo "1. Restart Claude Desktop application"
echo "2. Look for MCP server indicator in Claude"
echo "3. Start asking Claude to create UI components!"
echo ""
echo -e "${BLUE}💬 Example prompts to try:${NC}"
echo '• "Create a Button component with title, onPress, and variant props"'
echo '• "How to implement navigation in Expo?"'
echo '• "Suggest components for an e-commerce product screen"'
echo '• "Optimize this component for performance"'
echo '• "Create a dark theme with blue primary colors"'
echo ""
echo -e "${BLUE}🔧 Server Management:${NC}"
echo "• View logs: tail -f mcp-server.log"
echo "• Stop server: pkill -f 'node build/index.js'"
echo "• Check status: ps aux | grep 'node build/index.js'"
echo ""
echo -e "${GREEN}🚀 Ready to create amazing UI components with AI! ✨${NC}"

# Cleanup
rm -f /tmp/mcp_test.json
