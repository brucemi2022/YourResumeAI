#!/bin/bash

echo "🧪 YourResume AI - 自动化测试套件"
echo "=================================="

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m' # No Color

API_BASE="http://localhost:3000"
BACKEND_API="http://localhost:3001"

# 测试结果统计
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# 测试函数
run_test() {
    local test_name="$1"
    local test_command="$2"
    local expected_result="$3"
    
    echo -e "\n${BLUE}🔍 测试: $test_name${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command"; then
        echo -e "${GREEN}✅ 通过${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}❌ 失败${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        return 1
    fi
}

# API 测试函数
test_api_endpoint() {
    local method="$1"
    local endpoint="$2"
    local data="$3"
    local expected_status="$4"
    local description="$5"
    
    echo -e "\n${BLUE}🔍 API测试: $description${NC}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if [ -n "$data" ]; then
        response=$(curl -s -w "\n%{http_code}" -X "$method" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$BACKEND_API$endpoint")
    else
        response=$(curl -s -w "\n%{http_code}" -X "$method" "$BACKEND_API$endpoint")
    fi
    
    status=$(echo "$response" | tail -n 1)
    
    if [ "$status" -eq "$expected_status" ]; then
        echo -e "${GREEN}✅ 通过 (状态码: $status)${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        echo -e "${RED}❌ 失败 (期望: $expected_status, 实际: $status)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        return 1
    fi
}

# 检查服务器状态
check_servers() {
    echo -e "${YELLOW}🔍 检查服务器状态...${NC}"
    
    # 检查后端服务器
    if curl -s "$BACKEND_API/health" > /dev/null; then
        echo -e "${GREEN}✅ 后端服务器运行正常${NC}"
    else
        echo -e "${RED}❌ 后端服务器未运行${NC}"
        echo "请先启动后端服务: cd backend && npm run dev"
        exit 1
    fi
    
    # 检查前端服务器
    if curl -s "$API_BASE" > /dev/null; then
        echo -e "${GREEN}✅ 前端服务器运行正常${NC}"
    else
        echo -e "${YELLOW}⚠️  前端服务器未运行，将跳过前端测试${NC}"
        echo "启动前端服务: cd frontend && npm run dev"
    fi
}

# 基础功能测试
test_basic_functionality() {
    echo -e "\n${PURPLE}=== 基础功能测试 ===${NC}"
    
    # 健康检查
    test_api_endpoint "GET" "/health" "" 200 "健康检查"
    
    # 用户注册
    register_data='{
        "email": "test-'$(date +%s)'@example.com",
        "password": "password123",
        "name": "测试用户"
    }'
    test_api_endpoint "POST" "/api/auth/register" "$register_data" 201 "用户注册"
    
    # 用户登录
    login_data='{
        "email": "test@example.com",
        "password": "password123"
    }'
    
    # 先注册测试用户
    curl -s -X POST \
        -H "Content-Type: application/json" \
        -d "$login_data" \
        "$BACKEND_API/api/auth/register" > /dev/null 2>&1
    
    # 测试登录
    login_response=$(curl -s -X POST \
        -H "Content-Type: application/json" \
        -d "$login_data" \
        "$BACKEND_API/api/auth/login")
    
    token=$(echo "$login_response" | jq -r '.data.token' 2>/dev/null)
    
    if [ "$token" != "null" ] && [ -n "$token" ]; then
        echo -e "${GREEN}✅ 用户登录成功${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        export AUTH_TOKEN="$token"
    else
        echo -e "${RED}❌ 用户登录失败${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

# 简历管理测试
test_resume_management() {
    echo -e "\n${PURPLE}=== 简历管理测试 ===${NC}"
    
    if [ -z "$AUTH_TOKEN" ]; then
        echo -e "${YELLOW}⚠️  跳过简历管理测试（需要认证令牌）${NC}"
        return
    fi
    
    # 创建简历
    create_data='{"title": "测试简历", "templateId": "modern-1"}'
    create_response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $AUTH_TOKEN" \
        -d "$create_data" \
        "$BACKEND_API/api/resumes")
    
    create_status=$(echo "$create_response" | tail -n 1)
    create_body=$(echo "$create_response" | head -n -1)
    
    if [ "$create_status" -eq 201 ]; then
        echo -e "${GREEN}✅ 创建简历成功${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        
        resume_id=$(echo "$create_body" | jq -r '.data.resume._id' 2>/dev/null)
        export RESUME_ID="$resume_id"
    else
        echo -e "${RED}❌ 创建简历失败${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    # 获取简历列表
    list_response=$(curl -s -w "\n%{http_code}" \
        -H "Authorization: Bearer $AUTH_TOKEN" \
        "$BACKEND_API/api/resumes")
    
    list_status=$(echo "$list_response" | tail -n 1)
    
    if [ "$list_status" -eq 200 ]; then
        echo -e "${GREEN}✅ 获取简历列表成功${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ 获取简历列表失败${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

# AI 功能测试
test_ai_functionality() {
    echo -e "\n${PURPLE}=== AI 功能测试 ===${NC}"
    
    if [ -z "$AUTH_TOKEN" ]; then
        echo -e "${YELLOW}⚠️  跳过 AI 功能测试（需要认证令牌）${NC}"
        return
    fi
    
    if [ -z "$OPENAI_API_KEY" ]; then
        echo -e "${YELLOW}⚠️  跳过 AI 功能测试（需要 OPENAI_API_KEY）${NC}"
        return
    fi
    
    # AI 内容生成测试
    ai_data='{
        "type": "work_experience",
        "context": {
            "position": "前端开发工程师",
            "company": "测试公司",
            "industry": "互联网",
            "skills": ["React", "TypeScript"],
            "achievements": ["提升性能30%"]
        },
        "targetRole": "高级前端工程师"
    }'
    
    ai_response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $AUTH_TOKEN" \
        -d "$ai_data" \
        "$BACKEND_API/api/ai/generate-content")
    
    ai_status=$(echo "$ai_response" | tail -n 1)
    ai_body=$(echo "$ai_response" | head -n -1)
    
    if [ "$ai_status" -eq 200 ]; then
        suggestions_count=$(echo "$ai_body" | jq '.data.suggestions | length' 2>/dev/null)
        if [ "$suggestions_count" -gt 0 ] 2>/dev/null; then
            echo -e "${GREEN}✅ AI 内容生成成功 (生成 $suggestions_count 条建议)${NC}"
            PASSED_TESTS=$((PASSED_TESTS + 1))
        else
            echo -e "${RED}❌ AI 内容生成失败 (无有效建议)${NC}"
            FAILED_TESTS=$((FAILED_TESTS + 1))
        fi
    else
        echo -e "${RED}❌ AI 内容生成失败 (状态码: $ai_status)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    # ATS 分析测试
    ats_data='{
        "resumeContent": "5年前端开发经验，精通React、Vue.js、TypeScript",
        "jobDescription": "招聘前端工程师，要求熟悉React、TypeScript、有5年经验"
    }'
    
    ats_response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $AUTH_TOKEN" \
        -d "$ats_data" \
        "$BACKEND_API/api/ai/analyze-ats")
    
    ats_status=$(echo "$ats_response" | tail -n 1)
    ats_body=$(echo "$ats_response" | head -n -1)
    
    if [ "$ats_status" -eq 200 ]; then
        score=$(echo "$ats_body" | jq '.data.score' 2>/dev/null)
        if [ "$score" -gt 0 ] 2>/dev/null; then
            echo -e "${GREEN}✅ ATS 分析成功 (评分: $score)${NC}"
            PASSED_TESTS=$((PASSED_TESTS + 1))
        else
            echo -e "${RED}❌ ATS 分析失败 (无有效评分)${NC}"
            FAILED_TESTS=$((FAILED_TESTS + 1))
        fi
    else
        echo -e "${RED}❌ ATS 分析失败 (状态码: $ats_status)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

# PDF 导出测试
test_pdf_export() {
    echo -e "\n${PURPLE}=== PDF 导出测试 ===${NC}"
    
    if [ -z "$AUTH_TOKEN" ] || [ -z "$RESUME_ID" ]; then
        echo -e "${YELLOW}⚠️  跳过 PDF 导出测试（需要认证令牌和简历ID）${NC}"
        return
    fi
    
    pdf_data="{\"resumeId\": \"$RESUME_ID\"}"
    
    pdf_response=$(curl -s -w "\n%{http_code}" -X POST \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer $AUTH_TOKEN" \
        -d "$pdf_data" \
        "$BACKEND_API/api/export/pdf")
    
    pdf_status=$(echo "$pdf_response" | tail -n 1)
    
    if [ "$pdf_status" -eq 200 ]; then
        echo -e "${GREEN}✅ PDF 导出成功${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${RED}❌ PDF 导出失败 (状态码: $pdf_status)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

# 性能测试
test_performance() {
    echo -e "\n${PURPLE}=== 性能测试 ===${NC}"
    
    # 测试 API 响应时间
    echo -e "${BLUE}🔍 测试 API 响应时间${NC}"
    
    start_time=$(date +%s%N)
    curl -s "$BACKEND_API/health" > /dev/null
    end_time=$(date +%s%N)
    
    response_time=$(( (end_time - start_time) / 1000000 ))
    
    if [ "$response_time" -lt 1000 ]; then
        echo -e "${GREEN}✅ API 响应时间良好 (${response_time}ms)${NC}"
        PASSED_TESTS=$((PASSED_TESTS + 1))
    else
        echo -e "${YELLOW}⚠️  API 响应时间较慢 (${response_time}ms)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
}

# 生成测试报告
generate_report() {
    echo -e "\n${PURPLE}=== 测试报告 ===${NC}"
    echo "测试时间: $(date)"
    echo "总测试数: $TOTAL_TESTS"
    echo -e "通过测试: ${GREEN}$PASSED_TESTS${NC}"
    echo -e "失败测试: ${RED}$FAILED_TESTS${NC}"
    
    if [ "$TOTAL_TESTS" -gt 0 ]; then
        pass_rate=$(( PASSED_TESTS * 100 / TOTAL_TESTS ))
        echo "通过率: $pass_rate%"
        
        if [ "$pass_rate" -ge 90 ]; then
            echo -e "\n${GREEN}🎉 测试结果优秀！产品质量良好，可以考虑发布。${NC}"
        elif [ "$pass_rate" -ge 70 ]; then
            echo -e "\n${YELLOW}⚠️  测试结果一般，建议修复失败的测试后再发布。${NC}"
        else
            echo -e "\n${RED}❌ 测试结果不理想，需要修复大部分问题后再发布。${NC}"
        fi
    fi
    
    # 生成测试报告文件
    cat > test-report.md << EOF
# 测试报告

**测试时间**: $(date)
**测试环境**: 开发环境

## 测试结果统计
- 总测试数: $TOTAL_TESTS
- 通过测试: $PASSED_TESTS
- 失败测试: $FAILED_TESTS
- 通过率: $pass_rate%

## 测试建议
$(if [ "$pass_rate" -ge 90 ]; then
    echo "✅ 产品质量良好，可以考虑发布"
elif [ "$pass_rate" -ge 70 ]; then
    echo "⚠️ 建议修复失败的测试后再发布"
else
    echo "❌ 需要修复大部分问题后再发布"
fi)

## 下一步行动
1. 修复失败的测试用例
2. 进行用户体验测试
3. 完善文档和部署准备
4. 准备生产环境发布
EOF

    echo -e "\n📄 详细测试报告已保存到: test-report.md"
}

# 主测试流程
main() {
    echo -e "${BLUE}开始执行自动化测试...${NC}"
    
    # 检查服务器状态
    check_servers
    
    # 执行各项测试
    test_basic_functionality
    test_resume_management
    test_ai_functionality
    test_pdf_export
    test_performance
    
    # 生成测试报告
    generate_report
    
    echo -e "\n${BLUE}测试完成！${NC}"
}

# 执行主函数
main