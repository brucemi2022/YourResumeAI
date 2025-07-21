#!/bin/bash

echo "🚀 YourResume AI - 项目初始化"
echo "================================"

# 检查 Node.js 版本
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js 18+"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本过低，需要 18+，当前版本: $(node -v)"
    exit 1
fi

echo "✅ Node.js 版本检查通过: $(node -v)"

# 检查 Docker
if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker 未安装，将跳过容器化部署"
else
    echo "✅ Docker 已安装: $(docker --version)"
fi

# 安装依赖
echo "📦 安装项目依赖..."
npm install

echo "📦 安装前端依赖..."
cd frontend && npm install && cd ..

echo "📦 安装后端依赖..."
cd backend && npm install && cd ..

echo "📦 安装共享模块依赖..."
cd shared && npm install && cd ..

# 构建共享模块
echo "🔨 构建共享类型模块..."
cd shared && npm run build && cd ..

# 创建环境配置文件
if [ ! -f .env ]; then
    echo "📝 创建环境配置文件..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件，填入正确的配置信息"
fi

echo ""
echo "🎉 项目初始化完成！"
echo ""
echo "下一步操作："
echo "1. 编辑 .env 文件，配置数据库和 API 密钥"
echo "2. 启动开发环境："
echo "   npm run dev"
echo ""
echo "或者使用 Docker："
echo "   docker-compose up -d"
echo ""
echo "访问地址："
echo "- 前端: http://localhost:3000"
echo "- 后端 API: http://localhost:3001"
echo "- MongoDB: mongodb://localhost:27017"