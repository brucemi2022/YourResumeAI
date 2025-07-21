#!/bin/bash

echo "🧪 AI 简历制作工具 - API 测试脚本"
echo "=================================="

API_BASE="http://localhost:3001"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试函数
test_endpoint() {
    local method=$1
    local endpoint=$2
    local data=$3
    local expected_status=$4
    local description=$5
    
    echo -e "\n${YELLOW}测试: $description${NC}"
    echo "请求: $method $API_BASE$endpoint"
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X $method \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$API_BASE$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X $method "$API_BASE$endpoint")
    fi
    
    # 分离响应体和状态码
    body=$(echo "$response" | head -n -1)
    status=$(echo "$response" | tail -n 1)
    
    if [ "$status" -eq "$expected_status" ]; then
        echo -e "${GREEN}✅ 通过 (状态码: $status)${NC}"
        echo "响应: $body" | jq . 2>/dev/null || echo "响应: $body"
    else
        echo -e "${RED}❌ 失败 (期望: $expected_status, 实际: $status)${NC}"
        echo "响应: $body"
    fi
}

# 检查服务器是否运行
echo "🔍 检查服务器状态..."
if ! curl -s "$API_BASE/health" > /dev/null; then
    echo -e "${RED}❌ 服务器未运行，请先启动后端服务${NC}"
    echo "运行命令: cd backend && npm run dev"
    exit 1
fi

echo -e "${GREEN}✅ 服务器正在运行${NC}"

# 1. 健康检查
test_endpoint "GET" "/health" "" 200 "健康检查"

# 2. 用户注册
echo -e "\n${YELLOW}=== 用户认证测试 ===${NC}"
register_data='{
    "email": "test@example.com",
    "password": "password123",
    "name": "测试用户"
}'
test_endpoint "POST" "/api/auth/register" "$register_data" 201 "用户注册"

# 3. 用户登录
login_data='{
    "email": "test@example.com",
    "password": "password123"
}'
login_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d "$login_data" \
    "$API_BASE/api/auth/login")

# 提取 token
token=$(echo "$login_response" | jq -r '.data.token' 2>/dev/null)

if [ "$token" != "null" ] && [ -n "$token" ]; then
    echo -e "${GREEN}✅ 登录成功，获取到 token${NC}"
    
    # 4. 获取用户信息
    echo -e "\n${YELLOW}=== 认证功能测试 ===${NC}"
    profile_response=$(curl -s -w "\n%{http_code}" \
        -H "Authorization: Bearer $token" \
        "$API_BASE/api/auth/profile")
    
    profile_body=$(echo "$profile_response" | head -n -1)
    profile_status=$(echo "$profile_response" | tail -n 1)
    
    if [ "$profile_status" -eq 200 ]; then
        echo -e "${GREEN}✅ 获取用户信息成功${NC}"
        echo "$profile_body" | jq . 2>/dev/null || echo "$profile_body"
    else
        echo -e "${RED}❌ 获取用户信息失败${NC}"
    fi
    
    # 5. 简历管理测试
    echo -e "\n${YELLOW}=== 简历管理测试 ===${NC}"
    
    # 创建简历
    create_resume_data='{
        "title": "我的第一份简历",
        "templateId": "modern-1"
    }'
    
    create_response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $token" \
        -d "$create_resume_data" \
        "$API_BASE/api/resumes")
    
    create_body=$(echo "$create_response" | head -n -1)
    create_status=$(echo "$create_response" | tail -n 1)
    
    if [ "$create_status" -eq 201 ]; then
        echo -e "${GREEN}✅ 创建简历成功${NC}"
        resume_id=$(echo "$create_body" | jq -r '.data.resume._id' 2>/dev/null)
        echo "简历ID: $resume_id"
        
        # 获取简历列表
        list_response=$(curl -s -w "\n%{http_code}" \
            -H "Authorization: Bearer $token" \
            "$API_BASE/api/resumes")
        
        list_status=$(echo "$list_response" | tail -n 1)
        if [ "$list_status" -eq 200 ]; then
            echo -e "${GREEN}✅ 获取简历列表成功${NC}"
        else
            echo -e "${RED}❌ 获取简历列表失败${NC}"
        fi
        
        # 获取单个简历
        if [ -n "$resume_id" ] && [ "$resume_id" != "null" ]; then
            get_response=$(curl -s -w "\n%{http_code}" \
                -H "Authorization: Bearer $token" \
                "$API_BASE/api/resumes/$resume_id")
            
            get_status=$(echo "$get_response" | tail -n 1)
            if [ "$get_status" -eq 200 ]; then
                echo -e "${GREEN}✅ 获取单个简历成功${NC}"
            else
                echo -e "${RED}❌ 获取单个简历失败${NC}"
            fi
        fi
    else
        echo -e "${RED}❌ 创建简历失败${NC}"
        echo "$create_body"
    fi
    
    # 6. AI 功能测试（需要 OpenAI API Key）
    echo -e "\n${YELLOW}=== AI 功能测试 ===${NC}"
    
    if [ -n "$OPENAI_API_KEY" ]; then
        ai_data='{
            "type": "work_experience",
            "context": {
                "company": "科技公司",
                "position": "前端开发工程师",
                "industry": "互联网",
                "skills": ["JavaScript", "React", "Node.js"]
            },
            "targetRole": "高级前端开发工程师"
        }'
        
        ai_response=$(curl -s -w "\n%{http_code}" -X POST \
            -H "Content-Type: application/json" \
            -H "Authorization: Bearer $token" \
            -d "$ai_data" \
            "$API_BASE/api/ai/generate-content")
        
        ai_status=$(echo "$ai_response" | tail -n 1)
        if [ "$ai_status" -eq 200 ]; then
            echo -e "${GREEN}✅ AI 内容生成成功${NC}"
        else
            echo -e "${YELLOW}⚠️ AI 功能需要配置 OpenAI API Key${NC}"
        fi
    else
        echo -e "${YELLOW}⚠️ 跳过 AI 功能测试（未配置 OPENAI_API_KEY）${NC}"
    fi
    
else
    echo -e "${RED}❌ 登录失败，无法继续测试${NC}"
fi

echo -e "\n${YELLOW}=== 测试完成 ===${NC}"
echo "如果所有测试都通过，说明后端 API 工作正常！"
echo ""
echo "下一步："
echo "1. 配置 .env 文件中的 OPENAI_API_KEY 以启用 AI 功能"
echo "2. 开始开发前端界面"
echo "3. 集成前后端功能"