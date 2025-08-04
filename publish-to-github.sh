#!/bin/bash

echo "🚀 Publishing MCP UI Expo Tamagui Server to GitHub"
echo "================================================="

cd /Users/macbook/Desktop/Code/mcp-ui-expo-tamagui

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}📋 Step 1: Checking repository status...${NC}"
git status

echo ""
echo -e "${BLUE}📋 Step 2: Final validation...${NC}"
if [ -f "server.yaml" ] && [ -f "DOCKER_SUBMISSION.md" ] && [ -f "Dockerfile" ]; then
    echo -e "${GREEN}✅ All required files present${NC}"
else
    echo -e "${RED}❌ Missing required files${NC}"
    exit 1
fi

echo ""
echo -e "${BLUE}📋 Step 3: Ready to push to GitHub${NC}"
echo -e "${YELLOW}⚠️  Please manually complete these steps:${NC}"
echo ""
echo "1. Create GitHub repository:"
echo "   - Go to: https://github.com/new"
echo "   - Name: mcp-ui-expo-tamagui"
echo "   - Description: AI-powered UI component generator for Expo + Tamagui with MCP"
echo "   - Make it Public"
echo "   - Don't initialize with README (we have one)"
echo ""
echo "2. Push to GitHub:"
echo "   git remote add origin https://github.com/yourusername/mcp-ui-expo-tamagui.git"
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Add repository topics on GitHub:"
echo "   - mcp"
echo "   - model-context-protocol"
echo "   - claude"
echo "   - ai"
echo "   - react-native"
echo "   - expo"
echo "   - tamagui"
echo "   - ui-components"
echo "   - mobile-development"
echo ""
echo "4. Add icon to assets/icon.png:"
echo "   - Create/upload 200x200px PNG icon"
echo "   - Represents UI/mobile development"
echo "   - Update server.yaml icon URL"
echo ""
echo "5. Submit to Docker MCP Registry:"
echo "   - Fork: https://github.com/docker/mcp-registry"
echo "   - Install prerequisites: Go 1.24+, Task"
echo "   - Run: task wizard or task create"
echo "   - Follow DOCKER_SUBMISSION.md guide"
echo ""
echo -e "${GREEN}🎉 Repository is ready for GitHub and Docker MCP Registry! ✨${NC}"
echo ""
echo -e "${BLUE}📊 What will be available after submission:${NC}"
echo "• GitHub: Full source code and documentation"
echo "• Docker Hub: mcp/mcp-ui-expo-tamagui image"
echo "• Docker Desktop: MCP Toolkit integration"
echo "• Claude Desktop: MCP server for AI UI generation"
echo ""
echo -e "${GREEN}🎯 Your AI-powered UI component generator will help developers worldwide! 🚀${NC}"
