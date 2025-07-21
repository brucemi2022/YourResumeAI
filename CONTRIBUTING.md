# 贡献指南

感谢你对 YourResume AI 的贡献兴趣！我们欢迎所有形式的贡献，包括但不限于代码、文档、设计、测试和反馈。

## 📋 目录

- [行为准则](#行为准则)
- [如何贡献](#如何贡献)
- [开发环境设置](#开发环境设置)
- [代码规范](#代码规范)
- [提交规范](#提交规范)
- [Pull Request 流程](#pull-request-流程)
- [报告 Bug](#报告-bug)
- [功能请求](#功能请求)
- [文档贡献](#文档贡献)

## 🤝 行为准则

参与此项目即表示你同意遵守我们的行为准则。我们致力于为每个人提供友好、安全和欢迎的环境。

### 我们的承诺

- 使用友好和包容的语言
- 尊重不同的观点和经验
- 优雅地接受建设性批评
- 专注于对社区最有利的事情
- 对其他社区成员表示同理心

## 🚀 如何贡献

### 贡献类型

1. **代码贡献**
   - 修复 Bug
   - 添加新功能
   - 性能优化
   - 代码重构

2. **文档贡献**
   - 改进现有文档
   - 添加新的文档
   - 翻译文档
   - 修复文档中的错误

3. **设计贡献**
   - UI/UX 改进
   - 图标设计
   - 品牌设计

4. **测试贡献**
   - 编写测试用例
   - 报告 Bug
   - 用户体验测试

## 🛠️ 开发环境设置

### 前置要求

- Node.js 18+
- MongoDB 7+
- Git
- Docker (可选)

### 快速开始

1. **Fork 仓库**
   ```bash
   # 在 GitHub 上 fork 仓库，然后克隆你的 fork
   git clone https://github.com/YOUR_USERNAME/yourresume-ai.git
   cd yourresume-ai
   ```

2. **设置上游仓库**
   ```bash
   git remote add upstream https://github.com/ORIGINAL_OWNER/yourresume-ai.git
   ```

3. **安装依赖**
   ```bash
   ./scripts/setup.sh
   ```

4. **配置环境变量**
   ```bash
   cp .env.example .env
   # 编辑 .env 文件，填入必要的配置
   ```

5. **启动开发服务器**
   ```bash
   npm run dev
   ```

6. **运行测试**
   ```bash
   ./scripts/run-tests.sh
   ```

## 📝 代码规范

### TypeScript/JavaScript

- 使用 TypeScript 进行类型安全开发
- 遵循 ESLint 和 Prettier 配置
- 使用有意义的变量和函数名
- 添加适当的注释，特别是复杂逻辑

### React 组件

- 使用函数组件和 Hooks
- 遵循单一职责原则
- 使用 TypeScript 接口定义 Props
- 使用 React.memo 优化性能（必要时）

### 后端 API

- 使用 RESTful API 设计原则
- 实现适当的错误处理
- 添加输入验证
- 使用中间件进行通用逻辑

### 样式

- 使用 Tailwind CSS 进行样式开发
- 保持响应式设计
- 遵循设计系统规范

## 📋 提交规范

我们使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

### 提交格式

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

### 提交类型

- `feat`: 新功能
- `fix`: Bug 修复
- `docs`: 文档变更
- `style`: 代码格式化（不影响代码逻辑）
- `refactor`: 代码重构
- `perf`: 性能优化
- `test`: 测试相关
- `build`: 构建系统或依赖变更
- `ci`: CI 配置变更
- `chore`: 其他变更

### 示例

```bash
feat(auth): add user registration functionality
fix(api): resolve memory leak in resume export
docs(readme): update installation instructions
style(frontend): format code with prettier
```

## 🔄 Pull Request 流程

### 1. 创建分支

```bash
# 确保你在最新的 main 分支
git checkout main
git pull upstream main

# 创建新的功能分支
git checkout -b feature/your-feature-name
```

### 2. 开发和测试

- 编写代码
- 添加或更新测试
- 确保所有测试通过
- 更新相关文档

### 3. 提交变更

```bash
git add .
git commit -m "feat: add your feature description"
```

### 4. 推送分支

```bash
git push origin feature/your-feature-name
```

### 5. 创建 Pull Request

1. 在 GitHub 上创建 Pull Request
2. 填写 PR 模板
3. 等待代码审查
4. 根据反馈进行修改

### 6. 代码审查

- 至少需要一个维护者的批准
- 所有 CI 检查必须通过
- 解决所有审查意见

## 🐛 报告 Bug

### 在报告 Bug 之前

1. 检查是否已有相关的 Issue
2. 确保你使用的是最新版本
3. 尝试在不同环境中重现问题

### Bug 报告应包含

- 清晰的标题和描述
- 重现步骤
- 预期行为和实际行为
- 环境信息（操作系统、浏览器等）
- 截图或错误日志（如果适用）

## 💡 功能请求

### 好的功能请求应该

- 解释为什么需要这个功能
- 描述功能的具体行为
- 考虑对现有功能的影响
- 提供使用场景和用户故事

## 📚 文档贡献

### 文档类型

- API 文档
- 用户指南
- 开发者文档
- 部署指南
- 故障排除

### 文档规范

- 使用清晰简洁的语言
- 提供代码示例
- 包含截图（如果适用）
- 保持文档更新

## 🏷️ 标签系统

我们使用以下标签来组织 Issues 和 PRs：

### 类型标签
- `bug`: Bug 报告
- `enhancement`: 功能增强
- `documentation`: 文档相关
- `question`: 问题咨询

### 优先级标签
- `priority/high`: 高优先级
- `priority/medium`: 中优先级
- `priority/low`: 低优先级

### 状态标签
- `status/needs-review`: 需要审查
- `status/in-progress`: 进行中
- `status/blocked`: 被阻塞

### 组件标签
- `frontend`: 前端相关
- `backend`: 后端相关
- `ai`: AI 功能相关
- `ui/ux`: 界面设计相关

## 🎯 发布流程

### 版本号规范

我们遵循 [Semantic Versioning](https://semver.org/)：

- `MAJOR`: 不兼容的 API 变更
- `MINOR`: 向后兼容的功能新增
- `PATCH`: 向后兼容的 Bug 修复

### 发布步骤

1. 更新版本号
2. 更新 CHANGELOG
3. 创建 Git 标签
4. 发布 GitHub Release
5. 部署到生产环境

## 🙏 致谢

感谢所有为 YourResume AI 做出贡献的开发者！你们的贡献让这个项目变得更好。

## 📞 联系我们

如果你有任何问题或需要帮助，可以通过以下方式联系我们：

- 创建 GitHub Issue
- 发送邮件到 [your-email@example.com]
- 加入我们的社区讨论

---

再次感谢你对 YourResume AI 的贡献！🎉