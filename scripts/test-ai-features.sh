#!/bin/bash

echo "🤖 YourResume AI - AI 功能测试脚本"
echo "=================="

API_BASE="http://localhost:3001"

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 检查环境变量
if [ -z "$OPENAI_API_KEY" ]; then
    echo -e "${YELLOW}⚠️  OPENAI_API_KEY 环境变量未设置${NC}"
    echo "请在 .env 文件中配置 OPENAI_API_KEY"
    echo "或者运行: export OPENAI_API_KEY=your-api-key"
    echo ""
fi

# 测试函数
test_ai_endpoint() {
    local endpoint=$1
    local data=$2
    local description=$3
    
    echo -e "\n${BLUE}测试: $description${NC}"
    echo "请求: POST $API_BASE$endpoint"
    
    # 首先获取认证令牌
    login_response=$(curl -s -X POST \
        -H "Content-Type: application/json" \
        -d '{"email": "test@example.com", "password": "password123"}' \
        "$API_BASE/api/auth/login")
    
    token=$(echo "$login_response" | jq -r '.data.token' 2>/dev/null)
    
    if [ "$token" = "null" ] || [ -z "$token" ]; then
        echo -e "${RED}❌ 无法获取认证令牌，请先运行用户注册${NC}"
        return 1
    fi
    
    response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $token" \
        -d "$data" \
        "$API_BASE$endpoint")
    
    # 分离响应体和状态码
    body=$(echo "$response" | head -n -1)
    status=$(echo "$response" | tail -n 1)
    
    if [ "$status" -eq 200 ]; then
        echo -e "${GREEN}✅ 请求成功 (状态码: $status)${NC}"
        echo "响应预览:"
        echo "$body" | jq . 2>/dev/null | head -20 || echo "$body" | head -20
        
        # 检查是否有 AI 生成的内容
        suggestions_count=$(echo "$body" | jq '.data.suggestions | length' 2>/dev/null)
        if [ "$suggestions_count" -gt 0 ] 2>/dev/null; then
            echo -e "${GREEN}🎉 AI 成功生成了 $suggestions_count 条建议${NC}"
        fi
        
    else
        echo -e "${RED}❌ 请求失败 (状态码: $status)${NC}"
        echo "错误响应: $body"
    fi
}

# 检查服务器状态
echo "🔍 检查服务器状态..."
if ! curl -s "$API_BASE/health" > /dev/null; then
    echo -e "${RED}❌ 服务器未运行，请先启动后端服务${NC}"
    echo "运行命令: cd backend && npm run dev"
    exit 1
fi

echo -e "${GREEN}✅ 服务器正在运行${NC}"

# 确保测试用户存在
echo -e "\n${YELLOW}📝 准备测试用户...${NC}"
register_response=$(curl -s -X POST \
    -H "Content-Type: application/json" \
    -d '{"email": "test@example.com", "password": "password123", "name": "AI测试用户"}' \
    "$API_BASE/api/auth/register" 2>/dev/null)

echo "测试用户准备完成"

# 测试 AI 内容生成 - 工作经历
echo -e "\n${YELLOW}=== AI 内容生成测试 ===${NC}"

work_experience_data='{
    "type": "work_experience",
    "context": {
        "position": "前端开发工程师",
        "company": "阿里巴巴集团",
        "industry": "互联网",
        "skills": ["React", "Vue.js", "TypeScript", "Node.js"],
        "achievements": ["提升用户体验30%", "优化页面加载速度50%", "负责核心业务模块开发"]
    },
    "targetRole": "高级前端开发工程师"
}'

test_ai_endpoint "/api/ai/generate-content" "$work_experience_data" "工作经历描述生成"

# 测试 AI 内容生成 - 项目经历
project_data='{
    "type": "project_description",
    "context": {
        "position": "电商平台重构项目",
        "skills": ["React", "Redux", "Webpack", "微前端"],
        "achievements": ["提升系统性能40%", "减少代码冗余60%", "支持千万级用户访问"]
    },
    "targetRole": "前端架构师"
}'

test_ai_endpoint "/api/ai/generate-content" "$project_data" "项目经历描述生成"

# 测试 AI 内容生成 - 个人总结
summary_data='{
    "type": "summary",
    "context": {
        "skills": ["React", "Vue.js", "Node.js", "Python", "微服务架构"],
        "achievements": ["5年前端开发经验", "负责多个大型项目", "团队技术负责人"]
    },
    "targetRole": "前端技术专家"
}'

test_ai_endpoint "/api/ai/generate-content" "$summary_data" "个人总结生成"

# 测试 ATS 分析
echo -e "\n${YELLOW}=== ATS 关键词分析测试 ===${NC}"

ats_data='{
    "resumeContent": "5年前端开发经验，精通React、Vue.js、TypeScript等技术栈。曾在阿里巴巴担任高级前端工程师，负责电商平台核心模块开发，提升用户体验30%。熟悉微前端架构、性能优化、团队协作。",
    "jobDescription": "招聘高级前端开发工程师，要求：1. 5年以上前端开发经验 2. 精通React、Vue.js框架 3. 熟悉TypeScript、Webpack等工具 4. 有大型项目经验 5. 了解微前端、性能优化 6. 良好的团队协作能力 7. 熟悉Node.js、Python优先"
}'

test_ai_endpoint "/api/ai/analyze-ats" "$ats_data" "ATS关键词匹配分析"

# 测试关键词优化
echo -e "\n${YELLOW}=== 关键词优化测试 ===${NC}"

optimize_data='{
    "content": "负责前端开发工作，使用React技术栈，完成了多个项目的开发任务。",
    "targetKeywords": ["React", "TypeScript", "性能优化", "微前端", "团队协作"],
    "context": "前端开发工程师工作经历描述"
}'

test_ai_endpoint "/api/ai/optimize-keywords" "$optimize_data" "关键词优化建议"

echo -e "\n${YELLOW}=== 测试完成 ===${NC}"
echo ""
echo "📊 测试总结："
echo "1. 如果所有测试都通过，说明 AI 功能正常工作"
echo "2. 如果出现错误，请检查："
echo "   - OPENAI_API_KEY 是否正确配置"
echo "   - 网络连接是否正常"
echo "   - OpenAI API 余额是否充足"
echo ""
echo "💡 使用建议："
echo "- 在前端界面中测试 AI 助手功能"
echo "- 尝试不同的输入参数组合"
echo "- 观察 AI 生成内容的质量和相关性"