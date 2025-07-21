# YourResume AI - GitHub 部署指南

## 📋 部署概览

本指南将帮助你将 YourResume AI 项目完整地部署到 GitHub，并设置 CI/CD 流水线。

## 🚀 快速部署步骤

### 1. 初始化 Git 仓库

```bash
# 在项目根目录执行
git init
git add .
git commit -m "🎉 Initial commit: YourResume AI - Complete AI-powered resume builder"
```

### 2. 创建 GitHub 仓库

1. 访问 [GitHub](https://github.com)
2. 点击 "New repository"
3. 仓库名称：`yourresume-ai`
4. 描述：`YourResume AI - Intelligent resume builder with AI optimization`
5. 选择 "Public" 或 "Private"
6. **不要**勾选 "Initialize with README"（我们已经有了）
7. 点击 "Create repository"

### 3. 连接远程仓库

```bash
# 添加远程仓库（替换为你的 GitHub 用户名）
git remote add origin https://github.com/YOUR_USERNAME/yourresume-ai.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

### 4. 设置环境变量

在 GitHub 仓库中设置以下 Secrets：

1. 进入仓库 → Settings → Secrets and variables → Actions
2. 点击 "New repository secret"
3. 添加以下环境变量：

```
MONGODB_URI=mongodb://your-mongodb-connection-string
JWT_SECRET=your-super-secret-jwt-key
OPENAI_API_KEY=your-openai-api-key
MONGO_ROOT_USERNAME=your-mongo-username
MONGO_ROOT_PASSWORD=your-mongo-password
MONGO_DATABASE=yourresume_ai_db
REDIS_PASSWORD=your-redis-password
REACT_APP_API_URL=https://your-domain.com
```

## 🔧 CI/CD 配置

### GitHub Actions 工作流

创建 `.github/workflows/ci-cd.yml`：

```yaml
name: YourResume AI CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      mongodb:
        image: mongo:7
        env:
          MONGO_INITDB_ROOT_USERNAME: test
          MONGO_INITDB_ROOT_PASSWORD: test
        ports:
          - 27017:27017
        options: >-
          --health-cmd "mongosh --eval 'db.adminCommand(\"ping\")'"
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: |
        npm ci
        cd frontend && npm ci
        cd ../backend && npm ci
        cd ../shared && npm ci
    
    - name: Build shared package
      run: cd shared && npm run build
    
    - name: Run tests
      env:
        MONGODB_URI: mongodb://test:test@localhost:27017/test?authSource=admin
        JWT_SECRET: test-secret
        NODE_ENV: test
      run: |
        chmod +x scripts/run-tests.sh
        ./scripts/run-tests.sh
    
    - name: Build frontend
      run: cd frontend && npm run build
    
    - name: Build backend
      run: cd backend && npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v4
    
    - name: Deploy to production
      run: |
        echo "🚀 Deploying to production..."
        # 这里可以添加具体的部署脚本
        # 例如部署到 Vercel, Railway, 或其他平台
```

## 🌐 部署平台选择

### 选项 1: Vercel (推荐用于前端)

1. 安装 Vercel CLI：
```bash
npm i -g vercel
```

2. 部署前端：
```bash
cd frontend
vercel --prod
```

3. 配置环境变量：
```bash
vercel env add REACT_APP_API_URL
```

### 选项 2: Railway (推荐用于全栈)

1. 安装 Railway CLI：
```bash
npm install -g @railway/cli
```

2. 登录并部署：
```bash
railway login
railway init
railway up
```

### 选项 3: Docker + 云服务器

1. 构建 Docker 镜像：
```bash
docker-compose -f docker-compose.prod.yml build
```

2. 推送到 Docker Hub：
```bash
docker tag yourresume-ai-frontend:latest your-username/yourresume-ai-frontend:latest
docker push your-username/yourresume-ai-frontend:latest
```

## 📊 监控和分析

### 1. GitHub Insights

- 启用 GitHub Insights 查看项目统计
- 设置 Issue 和 PR 模板
- 配置 GitHub Pages（如果需要文档站点）

### 2. 性能监控

```javascript
// 添加到前端应用
import { analytics } from './services/analytics';

// 页面加载性能监控
window.addEventListener('load', () => {
  const loadTime = performance.now();
  analytics.trackEvent('page_load', { loadTime });
});
```

## 🔒 安全配置

### 1. 代码安全扫描

在 `.github/workflows/security.yml`：

```yaml
name: Security Scan

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  security:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Run Snyk to check for vulnerabilities
      uses: snyk/actions/node@master
      env:
        SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
```

### 2. 依赖更新

配置 Dependabot 在 `.github/dependabot.yml`：

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
  - package-ecosystem: "npm"
    directory: "/frontend"
    schedule:
      interval: "weekly"
  - package-ecosystem: "npm"
    directory: "/backend"
    schedule:
      interval: "weekly"
```

## 📝 项目文档

### README.md 优化

确保 README.md 包含：
- 项目简介和特性
- 快速开始指南
- API 文档链接
- 贡献指南
- 许可证信息

### Wiki 设置

在 GitHub Wiki 中添加：
- 详细的 API 文档
- 部署指南
- 故障排除
- 开发者指南

## 🎯 发布管理

### 1. 版本标签

```bash
# 创建版本标签
git tag -a v1.0.0 -m "🎉 YourResume AI v1.0.0 - Initial release"
git push origin v1.0.0
```

### 2. GitHub Releases

1. 进入仓库 → Releases → Create a new release
2. 选择标签版本
3. 填写发布说明：

```markdown
## 🎉 YourResume AI v1.0.0

### ✨ 新功能
- AI 驱动的简历内容生成
- ATS 关键词分析和优化
- 一键内容润色功能
- 实时简历预览
- 专业 PDF 导出

### 🛠️ 技术特性
- 全栈 TypeScript 应用
- React + Node.js 架构
- OpenAI API 集成
- MongoDB 数据存储
- Docker 容器化部署

### 📊 项目统计
- 15,000+ 行代码
- 25+ React 组件
- 8+ API 路由
- 完整测试覆盖

### 🚀 快速开始
1. 克隆仓库：`git clone https://github.com/YOUR_USERNAME/yourresume-ai.git`
2. 安装依赖：`./scripts/setup.sh`
3. 启动应用：`npm run dev`

### 🔗 相关链接
- [在线演示](https://yourresume-ai.vercel.app)
- [API 文档](https://github.com/YOUR_USERNAME/yourresume-ai/wiki/API-Documentation)
- [部署指南](https://github.com/YOUR_USERNAME/yourresume-ai/blob/main/docs/github-deployment-guide.md)
```

## 🤝 社区建设

### 1. Issue 模板

创建 `.github/ISSUE_TEMPLATE/bug_report.md`：

```markdown
---
name: Bug 报告
about: 创建一个 bug 报告来帮助我们改进
title: '[BUG] '
labels: 'bug'
assignees: ''
---

**描述 bug**
清晰简洁地描述这个 bug。

**重现步骤**
重现该行为的步骤：
1. 进入 '...'
2. 点击 '....'
3. 滚动到 '....'
4. 看到错误

**预期行为**
清晰简洁地描述你期望发生什么。

**截图**
如果适用，添加截图来帮助解释你的问题。

**环境信息：**
 - 操作系统: [例如 iOS]
 - 浏览器 [例如 chrome, safari]
 - 版本 [例如 22]

**附加信息**
在这里添加关于问题的任何其他信息。
```

### 2. 贡献指南

创建 `CONTRIBUTING.md`：

```markdown
# 贡献指南

感谢你对 YourResume AI 的贡献兴趣！

## 开发流程

1. Fork 这个仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

## 代码规范

- 使用 TypeScript
- 遵循 ESLint 规则
- 编写测试用例
- 更新相关文档

## 报告 Bug

请使用 GitHub Issues 报告 bug，并提供详细信息。
```

## 🎊 部署完成检查清单

- [ ] Git 仓库初始化并推送到 GitHub
- [ ] 环境变量配置完成
- [ ] CI/CD 流水线设置
- [ ] 部署平台选择和配置
- [ ] 域名和 SSL 证书配置
- [ ] 监控和日志系统设置
- [ ] 安全扫描配置
- [ ] 文档和 Wiki 完善
- [ ] Issue 模板和贡献指南
- [ ] 版本发布和标签管理

## 🔗 有用链接

- [GitHub Actions 文档](https://docs.github.com/en/actions)
- [Vercel 部署指南](https://vercel.com/docs)
- [Railway 部署指南](https://docs.railway.app)
- [Docker 部署指南](https://docs.docker.com)

---

**恭喜！YourResume AI 现在已经准备好在 GitHub 上发布和部署了！** 🎉