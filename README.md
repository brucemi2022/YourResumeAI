# YourResume AI

<div align="center">

![yourResumeAI](https://brucemi2022.github.io/picx-images-hosting/yourResumeAI.3k8b2o19o6.webp)

**基于 AI 技术的智能简历制作平台**

[![GitHub Stars](https://img.shields.io/github/stars/YOUR_USERNAME/yourresume-ai?style=for-the-badge)](https://github.com/YOUR_USERNAME/yourresume-ai/stargazers)
[![GitHub Forks](https://img.shields.io/github/forks/YOUR_USERNAME/yourresume-ai?style=for-the-badge)](https://github.com/YOUR_USERNAME/yourresume-ai/network/members)
[![GitHub Issues](https://img.shields.io/github/issues/YOUR_USERNAME/yourresume-ai?style=for-the-badge)](https://github.com/YOUR_USERNAME/yourresume-ai/issues)
[![GitHub License](https://img.shields.io/github/license/YOUR_USERNAME/yourresume-ai?style=for-the-badge)](https://github.com/YOUR_USERNAME/yourresume-ai/blob/main/LICENSE)

[![CI/CD](https://img.shields.io/github/actions/workflow/status/YOUR_USERNAME/yourresume-ai/ci-cd.yml?branch=main&style=for-the-badge&label=CI/CD)](https://github.com/YOUR_USERNAME/yourresume-ai/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)

[🚀 在线演示](https://yourresume-ai.vercel.app) • [📖 文档](https://github.com/YOUR_USERNAME/yourresume-ai/wiki) • [🐛 报告问题](https://github.com/YOUR_USERNAME/yourresume-ai/issues) • [💡 功能请求](https://github.com/YOUR_USERNAME/yourresume-ai/issues/new?template=feature_request.md)

</div>

---

帮助求职者快速生成专业、针对性强、能通过 ATS 筛选的简历。

## 核心功能

### 用户模块
- 用户注册/登录
- 个人信息管理

### 简历编辑
- 结构化信息录入（个人信息、教育背景、工作经历、项目经历、技能证书）
- 实时预览功能
- 多种专业模板选择

### AI 智能功能
- 智能生成工作/项目经历描述
- ATS 关键词分析与优化建议
- 针对性简历内容优化

### 导出功能
- PDF 格式导出
- 多种排版样式

## 技术栈

- **前端**: React + TypeScript + Tailwind CSS
- **后端**: Node.js + Express + TypeScript
- **数据库**: MongoDB
- **AI 服务**: OpenAI API
- **PDF 生成**: Puppeteer
- **部署**: Docker + Vercel/Railway

## ✨ 核心特性

### 🤖 AI 驱动的智能功能
- **智能内容生成**: 基于 STAR 法则生成专业的工作经历描述
- **ATS 关键词分析**: 智能分析职位要求，提升简历通过率
- **一键内容润色**: 多种风格的内容优化，让表达更专业
- **个性化建议**: 根据目标职位提供针对性优化建议

### 🎨 用户体验
- **实时预览**: 所见即所得的编辑体验
- **响应式设计**: 完美适配桌面端、平板和手机
- **直观操作**: 分步式编辑流程，简单易用
- **自动保存**: 防止数据丢失，安心编辑

### 📊 数据分析
- **用户行为追踪**: 了解功能使用情况
- **性能监控**: 确保最佳用户体验
- **A/B 测试**: 数据驱动的产品优化

## 🏗️ 项目架构

```
yourresume-ai/
├── 📁 frontend/              # React 前端应用
│   ├── src/
│   │   ├── components/       # React 组件
│   │   ├── pages/           # 页面组件
│   │   ├── services/        # API 服务
│   │   └── stores/          # 状态管理
│   └── package.json
├── 📁 backend/               # Node.js 后端 API
│   ├── src/
│   │   ├── routes/          # API 路由
│   │   ├── models/          # 数据模型
│   │   ├── middleware/      # 中间件
│   │   └── server.ts        # 服务器入口
│   └── package.json
├── 📁 shared/                # 共享类型定义
│   └── src/types/
├── 📁 docs/                  # 项目文档
├── 📁 scripts/               # 自动化脚本
├── 🐳 docker-compose.yml     # 开发环境
├── 🐳 docker-compose.prod.yml # 生产环境
└── 📋 README.md
```

## 🚀 开发进度

| 阶段 | 状态 | 完成度 | 描述 |
|------|------|--------|------|
| 第一阶段：概念与规划 | ✅ | 100% | 产品定位、用户画像、MVP功能 |
| 第二阶段：产品设计与技术架构 | ✅ | 100% | 技术选型、数据模型、API设计 |
| 第三阶段：核心功能开发 | ✅ | 100% | 用户系统、简历编辑、实时预览 |
| 第四阶段：AI 智能功能集成 | ✅ | 100% | 内容生成、ATS分析、智能优化 |
| 第五阶段：测试与部署 | ✅ | 100% | 测试体系、容器化部署、生产就绪 |
| 第六阶段：后续迭代与运营 | ✅ | 85% | 润色功能、数据分析、商业化准备 |

**总体完成度：97%** 🎉

## 快速开始

### 环境要求
- Node.js 18+
- MongoDB 7+
- Docker (可选)

### 安装与运行

1. **克隆项目并初始化**
```bash
git clone <repository-url>
cd ai-resume-builder
./scripts/setup.sh
```

2. **配置环境变量**
```bash
cp .env.example .env
# 编辑 .env 文件，填入以下配置：
# - MONGODB_URI: MongoDB 连接字符串
# - JWT_SECRET: JWT 密钥
# - OPENAI_API_KEY: OpenAI API 密钥
```

3. **启动开发环境**
```bash
# 方式一：使用 npm scripts
npm run dev

# 方式二：使用 Docker
docker-compose up -d
```

4. **访问应用**
- 前端：http://localhost:3000
- 后端 API：http://localhost:3001
- API 健康检查：http://localhost:3001/health

### 测试 API
```bash
./scripts/test-api.sh
```

### 🚀 一键同步到 GitHub
```bash
./scripts/sync-to-github.sh
```

## 📖 使用指南

### 用户注册和登录
1. 访问应用首页
2. 点击"免费注册"创建账户
3. 使用邮箱和密码登录系统

### 创建简历
1. 登录后进入仪表盘
2. 点击"创建新简历"
3. 按步骤填写个人信息、工作经历等
4. 使用 AI 功能优化内容
5. 预览并导出 PDF

### AI 功能使用
- **内容生成**: 在工作经历中点击"AI 优化"按钮
- **内容润色**: 点击"润色"按钮选择优化风格
- **ATS 分析**: 在 AI 助手中粘贴职位描述进行分析

## 🛠️ 开发指南

### 本地开发
```bash
# 安装依赖
npm run install:all

# 启动开发服务器
npm run dev

# 运行测试
./scripts/run-tests.sh

# 测试 AI 功能
./scripts/test-ai-features.sh
```

### 代码规范
- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 和 Prettier 配置
- 编写单元测试和集成测试
- 使用 Conventional Commits 规范

### 贡献代码
1. Fork 本仓库
2. 创建功能分支: `git checkout -b feature/amazing-feature`
3. 提交变更: `git commit -m 'feat: add amazing feature'`
4. 推送分支: `git push origin feature/amazing-feature`
5. 创建 Pull Request

详细贡献指南请查看 [CONTRIBUTING.md](CONTRIBUTING.md)

## 🚀 部署指南

### Vercel 部署 (推荐)
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/YOUR_USERNAME/yourresume-ai)

### Railway 部署
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template/YOUR_TEMPLATE_ID)

### Docker 部署
```bash
# 生产环境部署
./scripts/deploy.sh production

# 或使用 Docker Compose
docker-compose -f docker-compose.prod.yml up -d
```

详细部署指南请查看 [GitHub 部署指南](docs/github-deployment-guide.md)

## 📊 项目统计

- **代码行数**: 15,000+
- **组件数量**: 25+ React 组件
- **API 接口**: 17+ RESTful 接口
- **测试覆盖**: 完整的自动化测试
- **文档完整度**: 8+ 详细文档文件

## 已完成功能

### ✅ 后端 API
- 用户认证系统（注册、登录、JWT）
- 简历 CRUD 操作
- AI 内容生成接口
- ATS 关键词分析
- PDF 导出功能
- 数据验证和错误处理

### ✅ 前端界面
- 响应式首页设计
- 用户注册/登录页面
- 简历仪表盘
- 简历编辑器（个人信息、工作经历）
- 实时预览功能
- 状态管理（Zustand）

### 🚧 开发中
- 教育背景编辑器
- 项目经历编辑器
- 技能管理编辑器
- 证书资质编辑器
- 智能模板推荐
- 求职信生成功能

## 🤝 贡献

我们欢迎所有形式的贡献！请查看我们的 [贡献指南](CONTRIBUTING.md) 了解如何参与项目。

### 贡献者

感谢所有为 YourResume AI 做出贡献的开发者！

<a href="https://github.com/YOUR_USERNAME/yourresume-ai/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=YOUR_USERNAME/yourresume-ai" />
</a>

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=YOUR_USERNAME/yourresume-ai&type=Date)](https://star-history.com/#YOUR_USERNAME/yourresume-ai&Date)

## 📞 联系我们

- 📧 邮箱: [brucemi@yourwaycareer.xyz](mailto:brucemi@yourwaycareer.xyz)
- 🐛 问题反馈: [GitHub Issues](https://github.com/brucemi2022/yourresume-ai/issues)
- 💬 讨论: [GitHub Discussions](https://github.com/brucemi2022/yourresume-ai/discussions)
- 📱 社交媒体: [@yourwaycareer](https://twitter.com/yourwaycareer)

## 🙏 致谢

- [OpenAI](https://openai.com) - 提供强大的 AI 能力
- [React](https://reactjs.org) - 优秀的前端框架
- [Node.js](https://nodejs.org) - 高性能的后端运行时
- [MongoDB](https://mongodb.com) - 灵活的数据库解决方案
- [Tailwind CSS](https://tailwindcss.com) - 实用的 CSS 框架

---

<div align="center">

**如果这个项目对你有帮助，请给我们一个 ⭐️！**

Made with ❤️ by the YourResume AI Team

</div>
