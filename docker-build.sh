#!/bin/bash

# Docker build and deployment script for MCP UI Expo Tamagui Server
set -e

echo "🐳 MCP UI Expo Tamagui - Docker Build & Deploy"
echo "=============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

echo -e "${BLUE}📋 Checking project structure...${NC}"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Please run this script from the mcp-ui-expo-tamagui directory${NC}"
    exit 1
fi

# Check if Dockerfile exists
if [ ! -f "Dockerfile" ]; then
    echo -e "${RED}❌ Dockerfile not found${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Project structure OK${NC}"

# Build the project first
echo -e "${BLUE}🔨 Building TypeScript project...${NC}"
npm run build

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ TypeScript build failed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ TypeScript build successful${NC}"

# Build Docker image
IMAGE_NAME="mcp-ui-expo-tamagui"
IMAGE_TAG="latest"
FULL_IMAGE_NAME="${IMAGE_NAME}:${IMAGE_TAG}"

echo -e "${BLUE}🐳 Building Docker image: ${FULL_IMAGE_NAME}${NC}"

docker build -t $FULL_IMAGE_NAME .

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Docker build failed${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Docker image built successfully${NC}"

# Check if .env file exists, if not create from .env.docker
if [ ! -f ".env" ]; then
    echo -e "${YELLOW}⚠️  Creating .env file from .env.docker${NC}"
    cp .env.docker .env
fi

# Option to run with docker-compose
echo ""
echo -e "${BLUE}🚀 Choose deployment option:${NC}"
echo "1. Run with Docker Compose (recommended)"
echo "2. Run with Docker only"
echo "3. Just build (skip running)"

read -p "Enter your choice (1-3): " choice

case $choice in
    1)
        echo -e "${BLUE}🚀 Starting with Docker Compose...${NC}"
        docker-compose up -d
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ Container started successfully${NC}"
            echo ""
            echo -e "${BLUE}📊 Container status:${NC}"
            docker-compose ps
            echo ""
            echo -e "${BLUE}📋 To view logs:${NC}"
            echo "docker-compose logs -f mcp-ui-expo-tamagui"
            echo ""
            echo -e "${BLUE}📋 To stop:${NC}"
            echo "docker-compose down"
        else
            echo -e "${RED}❌ Failed to start container${NC}"
            exit 1
        fi
        ;;
    2)
        echo -e "${BLUE}🚀 Starting with Docker run...${NC}"
        
        # Stop and remove existing container if it exists
        docker stop mcp-ui-expo-tamagui-server 2>/dev/null || true
        docker rm mcp-ui-expo-tamagui-server 2>/dev/null || true
        
        docker run -d \
            --name mcp-ui-expo-tamagui-server \
            --env-file .env \
            -p 3000:3000 \
            --restart unless-stopped \
            $FULL_IMAGE_NAME
        
        if [ $? -eq 0 ]; then
            echo -e "${GREEN}✅ Container started successfully${NC}"
            echo ""
            echo -e "${BLUE}📊 Container status:${NC}"
            docker ps --filter name=mcp-ui-expo-tamagui-server
            echo ""
            echo -e "${BLUE}📋 To view logs:${NC}"
            echo "docker logs -f mcp-ui-expo-tamagui-server"
            echo ""
            echo -e "${BLUE}📋 To stop:${NC}"
            echo "docker stop mcp-ui-expo-tamagui-server"
        else
            echo -e "${RED}❌ Failed to start container${NC}"
            exit 1
        fi
        ;;
    3)
        echo -e "${GREEN}✅ Build completed. Container ready to deploy.${NC}"
        ;;
    *)
        echo -e "${RED}❌ Invalid choice${NC}"
        exit 1
        ;;
esac

echo ""
echo -e "${GREEN}🎉 Docker deployment completed!${NC}"
echo ""
echo -e "${BLUE}📋 Useful commands:${NC}"
echo "• View running containers: docker ps"
echo "• View all images: docker images"
echo "• View logs: docker logs mcp-ui-expo-tamagui-server"
echo "• Enter container: docker exec -it mcp-ui-expo-tamagui-server sh"
echo "• Remove image: docker rmi $FULL_IMAGE_NAME"
