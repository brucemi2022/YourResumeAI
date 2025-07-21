#!/bin/bash

echo "🚀 YourResume AI - 部署脚本"
echo "=========================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 配置变量
ENVIRONMENT=${1:-production}
COMPOSE_FILE="docker-compose.prod.yml"

# 检查参数
if [ "$ENVIRONMENT" != "production" ] && [ "$ENVIRONMENT" != "staging" ]; then
    echo -e "${RED}❌ 无效的环境参数。使用: production 或 staging${NC}"
    exit 1
fi

echo -e "${BLUE}📋 部署环境: $ENVIRONMENT${NC}"

# 检查必要文件
check_files() {
    echo -e "${YELLOW}🔍 检查必要文件...${NC}"
    
    local files=(
        ".env"
        "$COMPOSE_FILE"
        "frontend/Dockerfile"
        "backend/Dockerfile"
    )
    
    for file in "${files[@]}"; do
        if [ ! -f "$file" ]; then
            echo -e "${RED}❌ 缺少文件: $file${NC}"
            exit 1
        fi
    done
    
    echo -e "${GREEN}✅ 所有必要文件存在${NC}"
}

# 检查环境变量
check_env_vars() {
    echo -e "${YELLOW}🔍 检查环境变量...${NC}"
    
    local required_vars=(
        "MONGO_ROOT_USERNAME"
        "MONGO_ROOT_PASSWORD"
        "MONGO_DATABASE"
        "JWT_SECRET"
        "OPENAI_API_KEY"
        "REACT_APP_API_URL"
    )
    
    local missing_vars=()
    
    for var in "${required_vars[@]}"; do
        if [ -z "${!var}" ]; then
            missing_vars+=("$var")
        fi
    done
    
    if [ ${#missing_vars[@]} -gt 0 ]; then
        echo -e "${RED}❌ 缺少环境变量:${NC}"
        for var in "${missing_vars[@]}"; do
            echo "  - $var"
        done
        echo "请在 .env 文件中配置这些变量"
        exit 1
    fi
    
    echo -e "${GREEN}✅ 所有环境变量已配置${NC}"
}

# 构建镜像
build_images() {
    echo -e "${YELLOW}🔨 构建 Docker 镜像...${NC}"
    
    # 构建共享模块
    echo "构建共享模块..."
    cd shared && npm run build && cd ..
    
    # 构建镜像
    docker-compose -f "$COMPOSE_FILE" build --no-cache
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ 镜像构建成功${NC}"
    else
        echo -e "${RED}❌ 镜像构建失败${NC}"
        exit 1
    fi
}

# 停止旧服务
stop_old_services() {
    echo -e "${YELLOW}🛑 停止旧服务...${NC}"
    
    docker-compose -f "$COMPOSE_FILE" down
    
    # 清理未使用的镜像
    docker image prune -f
    
    echo -e "${GREEN}✅ 旧服务已停止${NC}"
}

# 启动新服务
start_services() {
    echo -e "${YELLOW}🚀 启动新服务...${NC}"
    
    docker-compose -f "$COMPOSE_FILE" up -d
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ 服务启动成功${NC}"
    else
        echo -e "${RED}❌ 服务启动失败${NC}"
        exit 1
    fi
}

# 健康检查
health_check() {
    echo -e "${YELLOW}🏥 执行健康检查...${NC}"
    
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        echo "检查尝试 $attempt/$max_attempts..."
        
        # 检查后端健康状态
        if curl -f -s http://localhost:3001/health > /dev/null; then
            echo -e "${GREEN}✅ 后端服务健康${NC}"
            break
        fi
        
        if [ $attempt -eq $max_attempts ]; then
            echo -e "${RED}❌ 健康检查失败${NC}"
            echo "查看服务日志:"
            docker-compose -f "$COMPOSE_FILE" logs --tail=50
            exit 1
        fi
        
        sleep 10
        attempt=$((attempt + 1))
    done
    
    # 检查前端
    if curl -f -s http://localhost/ > /dev/null; then
        echo -e "${GREEN}✅ 前端服务健康${NC}"
    else
        echo -e "${YELLOW}⚠️  前端服务检查失败，但可能正在启动中${NC}"
    fi
}

# 显示服务状态
show_status() {
    echo -e "${BLUE}📊 服务状态:${NC}"
    docker-compose -f "$COMPOSE_FILE" ps
    
    echo -e "\n${BLUE}📋 服务信息:${NC}"
    echo "前端地址: http://localhost"
    echo "后端 API: http://localhost:3001"
    echo "健康检查: http://localhost:3001/health"
    
    echo -e "\n${BLUE}📝 有用命令:${NC}"
    echo "查看日志: docker-compose -f $COMPOSE_FILE logs -f"
    echo "重启服务: docker-compose -f $COMPOSE_FILE restart"
    echo "停止服务: docker-compose -f $COMPOSE_FILE down"
}

# 备份数据库
backup_database() {
    if [ "$ENVIRONMENT" = "production" ]; then
        echo -e "${YELLOW}💾 创建数据库备份...${NC}"
        
        local backup_dir="./backups/$(date +%Y%m%d_%H%M%S)"
        mkdir -p "$backup_dir"
        
        docker exec ai-resume-mongodb-prod mongodump \
            --username "$MONGO_ROOT_USERNAME" \
            --password "$MONGO_ROOT_PASSWORD" \
            --authenticationDatabase admin \
            --db "$MONGO_DATABASE" \
            --out /tmp/backup
        
        docker cp ai-resume-mongodb-prod:/tmp/backup "$backup_dir/"
        
        echo -e "${GREEN}✅ 数据库备份完成: $backup_dir${NC}"
    fi
}

# 主部署流程
main() {
    echo -e "${BLUE}开始部署流程...${NC}"
    
    # 加载环境变量
    if [ -f .env ]; then
        export $(cat .env | grep -v '^#' | xargs)
    fi
    
    # 执行部署步骤
    check_files
    check_env_vars
    
    if [ "$ENVIRONMENT" = "production" ]; then
        backup_database
    fi
    
    build_images
    stop_old_services
    start_services
    health_check
    show_status
    
    echo -e "\n${GREEN}🎉 部署完成！${NC}"
    echo -e "${BLUE}访问应用: http://localhost${NC}"
}

# 错误处理
trap 'echo -e "${RED}❌ 部署过程中发生错误${NC}"; exit 1' ERR

# 执行主函数
main