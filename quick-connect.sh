#!/bin/bash

echo "⚡ Quick Connect MCP UI Expo Tamagui Server"
echo "=========================================="

cd /Users/macbook/Desktop/Code/mcp-ui-expo-tamagui

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Stop any existing server
pkill -f "node build/index.js" 2>/dev/null

echo -e "${BLUE}🚀 Starting MCP server...${NC}"

# Start server
export GEMINI_API_KEY=AIzaSyC0MdgM40z_WUtT75DXtsQLCiAuo1TfOwk
node build/index.js &
SERVER_PID=$!

echo -e "${GREEN}✅ MCP server started (PID: $SERVER_PID)${NC}"
echo -e "${BLUE}📋 Server running at: stdio transport${NC}"
echo -e "${BLUE}📋 Claude Desktop config: ~/Library/Application Support/Claude/claude_desktop_config.json${NC}"
echo ""
echo -e "${GREEN}🎯 Ready for Claude Desktop connection!${NC}"
echo ""
echo -e "${YELLOW}📝 Example prompts to try in Claude:${NC}"
echo '• "Create a ProductCard component for e-commerce"'
echo '• "How to implement navigation in Expo?"' 
echo '• "Suggest components for a social media feed"'
echo '• "Optimize this component for performance"'
echo '• "Create a dark theme with purple primary color"'
echo ""
echo -e "${BLUE}🔧 Server management:${NC}"
echo "• Stop server: Ctrl+C or pkill -f 'node build/index.js'"
echo "• View this process: ps aux | grep 'node build/index.js'"
echo ""
echo -e "${GREEN}✨ MCP server is running and ready for AI-powered UI development!${NC}"

# Keep server running
wait
