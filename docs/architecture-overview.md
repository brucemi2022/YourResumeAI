# YourResume AI - 技术架构总览

## 🏗️ 整体架构

### 系统架构图
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   前端 (React)   │────│  后端 API       │────│   数据库        │
│                 │    │  (Node.js)      │    │  (MongoDB)      │
│ - 用户界面       │    │ - 业务逻辑       │    │ - 用户数据       │
│ - 状态管理       │    │ - 数据验证       │    │ - 简历数据       │
│ - 路由管理       │    │ - 认证授权       │    │ - 模板数据       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       
         │              ┌─────────────────┐              
         │              │   AI 服务       │              
         └──────────────│  (OpenAI API)   │              
                        │ - 内容生成       │              
                        │ - ATS 分析       │              
                        │ - 关键词优化     │              
                        └─────────────────┘              
```

## 📊 数据模型设计

### 用户模型 (User)
```typescript
interface IUser {
  _id: ObjectId;
  email: string;           // 邮箱（唯一）
  passwordHash: string;    // 密码哈希
  name: string;           // 用户姓名
  avatar?: string;        // 头像URL
  subscription: {         // 订阅信息
    plan: 'free' | 'premium';
    expiresAt?: Date;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### 简历模型 (Resume)
```typescript
interface IResume {
  _id: ObjectId;
  userId: ObjectId;           // 用户ID（外键）
  title: string;              // 简历标题
  personalInfo: PersonalInfo; // 个人信息
  education: Education[];     // 教育背景
  workExperience: WorkExperience[]; // 工作经历
  projects: Project[];        // 项目经历
  skills: Skill[];           // 技能
  certificates: Certificate[]; // 证书
  templateId: string;        // 模板ID
  isPublic: boolean;         // 是否公开
  aiOptimizations: {         // AI优化记录
    lastOptimizedAt?: Date;
    optimizationCount: number;
    targetRole?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

## 🔌 API 接口设计

### 认证模块 (/api/auth)
- `POST /register` - 用户注册
- `POST /login` - 用户登录
- `GET /profile` - 获取用户信息

### 简历管理 (/api/resumes)
- `GET /` - 获取用户所有简历
- `POST /` - 创建新简历
- `GET /:id` - 获取单个简历
- `PUT /:id` - 更新简历
- `DELETE /:id` - 删除简历
- `POST /:id/duplicate` - 复制简历

### AI 功能 (/api/ai)
- `POST /generate-content` - AI内容生成
- `POST /analyze-ats` - ATS关键词分析
- `POST /optimize-keywords` - 关键词优化

### 导出功能 (/api/export)
- `POST /pdf` - 导出PDF简历

## 🎨 用户流程设计

### 核心用户流程
```
访问首页 → 注册/登录 → 个人仪表盘 → 创建/编辑简历 → 
填写信息 → AI优化内容 → 选择模板 → 预览简历 → 导出PDF
```

### 详细页面流程
1. **首页** - 产品介绍，注册/登录入口
2. **认证页面** - 用户注册/登录表单
3. **仪表盘** - 简历列表，创建新简历
4. **简历编辑器** - 分步表单，实时预览
5. **AI助手** - 内容生成，ATS分析
6. **模板选择** - 模板库，样式定制
7. **预览导出** - 最终预览，PDF下载

## 🛡️ 安全设计

### 认证与授权
- JWT Token 认证
- 密码 bcrypt 加密（12轮）
- 请求频率限制
- CORS 跨域保护

### 数据安全
- 输入数据验证
- SQL注入防护
- XSS攻击防护
- 敏感信息脱敏

### API 安全
- Helmet 安全头
- 请求大小限制
- 错误信息过滤
- 日志记录

## ⚡ 性能优化

### 前端优化
- 组件懒加载
- 虚拟滚动
- 防抖节流
- 缓存策略

### 后端优化
- 数据库索引
- 连接池管理
- 响应压缩
- 缓存机制

### AI 服务优化
- 请求频率限制
- 响应缓存
- 错误重试
- 降级策略

## 🐳 部署架构

### 开发环境
```yaml
services:
  - frontend (React Dev Server)
  - backend (Node.js + nodemon)
  - mongodb (Docker容器)
```

### 生产环境
```yaml
services:
  - frontend (静态文件 + CDN)
  - backend (PM2 + 负载均衡)
  - mongodb (集群部署)
  - nginx (反向代理)
```

## 📈 监控与日志

### 应用监控
- 性能指标监控
- 错误率统计
- 用户行为分析
- API响应时间

### 日志管理
- 结构化日志
- 日志等级分类
- 日志轮转
- 异常告警

## 🔄 扩展性设计

### 水平扩展
- 无状态API设计
- 数据库分片
- 缓存集群
- 负载均衡

### 功能扩展
- 插件化架构
- 模板系统
- 多语言支持
- 第三方集成

## 📋 已完成功能清单

### ✅ 基础架构
- [x] 项目结构搭建
- [x] TypeScript 配置
- [x] Docker 环境配置
- [x] 数据库模型设计

### ✅ 后端 API
- [x] 用户认证系统
- [x] 简历CRUD操作
- [x] AI内容生成接口
- [x] ATS分析功能
- [x] PDF导出功能

### ✅ 安全与性能
- [x] JWT认证中间件
- [x] 请求频率限制
- [x] 数据验证
- [x] 错误处理

## 🎯 下一步开发重点

1. **前端界面开发**
   - 用户认证页面
   - 简历编辑器界面
   - 实时预览组件

2. **AI功能完善**
   - Prompt优化
   - 多轮对话支持
   - 用户反馈机制

3. **模板系统**
   - 模板引擎开发
   - 样式定制功能
   - 响应式适配

4. **测试与优化**
   - 单元测试
   - 集成测试
   - 性能优化