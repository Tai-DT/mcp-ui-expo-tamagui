# 🚀 Deployment Guide

## GitHub Repository Setup

1. **Create GitHub Repository**
   ```bash
   # Go to GitHub.com and create new repository: mcp-ui-expo-tamagui
   ```

2. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/yourusername/mcp-ui-expo-tamagui.git
   git branch -M main
   git push -u origin main
   ```

## 🐳 Docker Deployment

### Local Docker

```bash
# Build image
docker build -t mcp-ui-expo-tamagui .

# Run container
docker run -e GEMINI_API_KEY=your-api-key -p 3000:3000 mcp-ui-expo-tamagui

# Or use Docker Compose
docker-compose up
```

### Docker Hub

```bash
# Tag for Docker Hub
docker tag mcp-ui-expo-tamagui yourusername/mcp-ui-expo-tamagui:latest

# Push to Docker Hub
docker push yourusername/mcp-ui-expo-tamagui:latest
```

## ☁️ Cloud Deployment Options

### 1. Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### 2. Heroku
```bash
# Install Heroku CLI
heroku create mcp-ui-expo-tamagui
heroku config:set GEMINI_API_KEY=your-api-key
git push heroku main
```

### 3. DigitalOcean App Platform
```yaml
# app.yaml
name: mcp-ui-expo-tamagui
services:
- name: api
  source_dir: /
  github:
    repo: yourusername/mcp-ui-expo-tamagui
    branch: main
  run_command: npm start
  environment_slug: node-js
  envs:
  - key: GEMINI_API_KEY
    value: your-api-key
```

### 4. AWS ECS (Fargate)
```bash
# Build and push to ECR
aws ecr create-repository --repository-name mcp-ui-expo-tamagui
docker tag mcp-ui-expo-tamagui:latest your-account.dkr.ecr.region.amazonaws.com/mcp-ui-expo-tamagui:latest
docker push your-account.dkr.ecr.region.amazonaws.com/mcp-ui-expo-tamagui:latest

# Deploy with ECS
aws ecs create-service --cluster your-cluster --service-name mcp-ui-expo-tamagui
```

## 🔑 Environment Variables

Required:
- `GEMINI_API_KEY` - Google Gemini AI API key

Optional:
- `NODE_ENV=production` - Environment mode
- `LOG_LEVEL=info` - Logging level
- `PORT=3000` - Server port

## 🔒 Security Checklist

- [ ] API keys in environment variables (not in code)
- [ ] Docker image uses non-root user
- [ ] .gitignore excludes sensitive files
- [ ] HTTPS enabled in production
- [ ] Rate limiting configured
- [ ] Input validation in place

## 📊 Monitoring

### Health Check
```bash
curl http://localhost:3000/health
```

### Logs
```bash
# Docker logs
docker logs mcp-ui-expo-tamagui

# Application logs
tail -f logs/app.log
```

## 🎯 Production Checklist

- [ ] ✅ Build succeeds: `npm run build`
- [ ] ✅ Tests pass: `npm test`
- [ ] ✅ Docker builds: `docker build -t mcp-ui-expo-tamagui .`
- [ ] ✅ MCP tools work: `./test-mcp-tools.sh`
- [ ] ✅ Environment variables set
- [ ] ✅ README.md updated
- [ ] ✅ Git repository initialized
- [ ] ✅ Code committed and pushed

## 🚀 Go Live!

Your MCP UI Expo Tamagui Server is ready for production! 🎉
