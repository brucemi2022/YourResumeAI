# 多阶段构建 - 构建阶段
FROM node:18-alpine AS builder

WORKDIR /app

# 复制 package 文件
COPY package*.json ./
COPY ../shared/package*.json ../shared/

# 安装所有依赖（包括开发依赖）
RUN npm ci

# 复制源代码
COPY . .
COPY ../shared ../shared

# 构建共享模块
RUN cd ../shared && npm run build

# 构建后端应用
RUN npm run build

# 生产阶段
FROM node:18-alpine AS production

# 安装必要工具
RUN apk add --no-cache curl dumb-init

# 创建应用用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001

WORKDIR /app

# 复制 package 文件
COPY package*.json ./
COPY ../shared/package*.json ../shared/

# 安装生产依赖
RUN npm ci --only=production && npm cache clean --force

# 复制构建产物
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/../shared/dist ../shared/dist

# 创建日志目录
RUN mkdir -p /app/logs && chown -R nodejs:nodejs /app

# 切换到非 root 用户
USER nodejs

# 暴露端口
EXPOSE 3001

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3001/health || exit 1

# 使用 dumb-init 作为 PID 1
ENTRYPOINT ["dumb-init", "--"]

# 启动应用
CMD ["node", "dist/server.js"]