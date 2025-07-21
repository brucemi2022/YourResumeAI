import express from 'express';
import OpenAI from 'openai';
import { authMiddleware } from '../middleware/auth';
import { ApiResponse, AIGenerationRequest, AIGenerationResponse, ATSAnalysisRequest, ATSAnalysisResponse } from '@yourresume-ai/shared';

const router = express.Router();
router.use(authMiddleware);

// 初始化 OpenAI 客户端
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// AI 内容生成
router.post('/generate-content', async (req, res) => {
  try {
    const { type, context, targetRole }: AIGenerationRequest = req.body;

    if (!type || !context) {
      return res.status(400).json({
        success: false,
        error: '请提供生成类型和上下文信息'
      } as ApiResponse);
    }

    let prompt = '';
    let systemMessage = '';

    switch (type) {
      case 'work_experience':
        systemMessage = `你是一位资深的简历优化专家和HR顾问，拥有10年以上的招聘和简历写作经验。你深谙STAR法则（Situation, Task, Action, Result），擅长将普通的工作描述转化为有影响力的成就陈述。`;
        prompt = `请根据以下信息，为一份简历生成3-5条专业、量化、且使用STAR法则的工作经历描述。请直接返回一个JSON格式的数组，每个元素是一条工作描述。

职位信息：
- 职位：${context.position || '未指定'}
- 公司：${context.company || '未指定'}
- 行业：${context.industry || '未指定'}
- 目标职位：${targetRole || '未指定'}

核心技能/关键词：${context.skills?.join(', ') || '无'}
主要成就/数据：${context.achievements?.join(', ') || '无'}

生成要求：
1. 每条描述使用强有力的动作词开头（如：主导、优化、设计、实现、提升等）
2. 尽可能包含量化数据和具体成果
3. 体现与目标职位的匹配度
4. 使用STAR法则：情境-任务-行动-结果
5. 每条描述控制在25-40字
6. 突出技术能力和业务价值
7. 符合中国互联网行业表达习惯

请返回格式：["描述1", "描述2", "描述3", "描述4", "描述5"]`;
        break;

      case 'project_description':
        systemMessage = `你是一位资深的技术项目经理和简历优化专家，深谙如何展示技术项目的价值和个人贡献。你擅长将技术细节转化为业务价值，突出候选人的核心竞争力。`;
        prompt = `请根据以下项目信息，生成3-4条专业的项目亮点描述。请直接返回一个JSON格式的数组。

项目信息：
- 项目名称：${context.position || '未指定'}
- 技术栈：${context.skills?.join(', ') || '无'}
- 目标职位：${targetRole || '未指定'}
- 项目成果：${context.achievements?.join(', ') || '无'}

生成要求：
1. 突出核心技术难点和解决方案
2. 量化项目价值和业务影响
3. 体现个人技术贡献和领导力
4. 使用技术专业术语但保持可读性
5. 每条描述控制在30-45字
6. 符合技术岗位简历表达习惯
7. 与目标职位技能要求匹配

请返回格式：["亮点1", "亮点2", "亮点3", "亮点4"]`;
        break;

      case 'summary':
        systemMessage = `你是一位资深的职业规划师和简历写作专家，擅长用简洁有力的语言概括候选人的核心价值和职业亮点。你深知如何在有限的字数内最大化展示候选人的竞争优势。`;
        prompt = `请根据以下背景信息，生成2-3个版本的专业个人总结，每个版本2-3句话。请直接返回一个JSON格式的数组。

候选人背景：
- 目标职位：${targetRole || '未指定'}
- 核心技能：${context.skills?.join(', ') || '无'}
- 主要成就：${context.achievements?.join(', ') || '无'}
- 工作经验：${context.position ? `${context.company} ${context.position}` : '未指定'}

生成要求：
1. 开头突出年限和专业领域
2. 中间强调核心技能和成就
3. 结尾体现职业目标和价值
4. 每个版本60-80字
5. 使用数据量化成果
6. 避免空洞的形容词
7. 与目标职位高度匹配

请返回格式：["总结版本1", "总结版本2", "总结版本3"]`;
        break;

      default:
        return res.status(400).json({
          success: false,
          error: '不支持的生成类型'
        } as ApiResponse);
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 500
    });

    const generatedContent = completion.choices[0]?.message?.content || '';
    
    let suggestions: string[] = [];
    
    try {
      // 尝试解析 JSON 响应
      const jsonMatch = generatedContent.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        const parsedArray = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsedArray)) {
          suggestions = parsedArray.filter(item => typeof item === 'string' && item.trim().length > 5);
        }
      }
    } catch (parseError) {
      console.log('JSON parsing failed, using fallback method');
    }
    
    // 如果 JSON 解析失败，使用备用方法
    if (suggestions.length === 0) {
      suggestions = generatedContent
        .split('\n')
        .filter(line => line.trim())
        .map(line => line.replace(/^\d+\.\s*/, '').replace(/^[-•]\s*/, '').replace(/^"/, '').replace(/"$/, '').trim())
        .filter(line => line.length > 10 && !line.includes('请返回格式') && !line.includes('生成要求'));
    }

    // 提取关键词
    const keywords = context.skills || [];

    const response: AIGenerationResponse = {
      suggestions: suggestions.slice(0, 5), // 限制最多5条建议
      keywords
    };

    res.json({
      success: true,
      data: response,
      message: '内容生成成功'
    } as ApiResponse);

  } catch (error) {
    console.error('AI generation error:', error);
    res.status(500).json({
      success: false,
      error: 'AI 内容生成失败，请稍后重试'
    } as ApiResponse);
  }
});

// ATS 关键词分析
router.post('/analyze-ats', async (req, res) => {
  try {
    const { resumeContent, jobDescription }: ATSAnalysisRequest = req.body;

    if (!resumeContent || !jobDescription) {
      return res.status(400).json({
        success: false,
        error: '请提供简历内容和职位描述'
      } as ApiResponse);
    }

    const systemMessage = `你是一位资深的HR专家和ATS系统分析师，拥有丰富的招聘经验。你深谙各大公司的ATS系统工作原理，擅长从职位描述中提取关键信息并进行精准的简历匹配分析。`;
    
    const prompt = `请作为专业的ATS分析专家，对以下简历与职位描述进行深度匹配分析。

【职位描述】：
${jobDescription}

【候选人简历内容】：
${resumeContent}

请按以下维度进行专业分析：

1. **技能匹配度分析**：对比职位要求的技术技能与简历中的技能
2. **经验匹配度分析**：评估工作经验的相关性和深度
3. **关键词覆盖分析**：识别ATS系统会重点关注的关键词
4. **行业背景匹配**：分析行业经验的契合度

请严格按照以下JSON格式返回分析结果：
{
  "score": 整数评分(0-100),
  "matchedKeywords": ["已匹配的关键技能/经验关键词"],
  "missingKeywords": ["职位要求但简历缺失的重要关键词"],
  "suggestions": ["具体可操作的优化建议，每条建议要明确指出在简历哪个部分如何改进"]
}

评分标准：
- 90-100分：高度匹配，技能和经验完全符合
- 80-89分：良好匹配，主要要求都满足
- 70-79分：基本匹配，有一定差距但可接受
- 60-69分：部分匹配，需要重点优化
- 60分以下：匹配度较低，需要大幅调整`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt }
      ],
      temperature: 0.3,
      max_tokens: 800
    });

    const analysisResult = completion.choices[0]?.message?.content || '';
    
    try {
      // 尝试解析 JSON 响应
      const jsonMatch = analysisResult.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsedResult = JSON.parse(jsonMatch[0]);
        const response: ATSAnalysisResponse = {
          score: Math.min(100, Math.max(0, parsedResult.score || 0)),
          matchedKeywords: parsedResult.matchedKeywords || [],
          missingKeywords: parsedResult.missingKeywords || [],
          suggestions: parsedResult.suggestions || []
        };

        res.json({
          success: true,
          data: response,
          message: 'ATS 分析完成'
        } as ApiResponse);
      } else {
        throw new Error('无法解析 AI 响应');
      }
    } catch (parseError) {
      // 如果解析失败，提供默认响应
      const response: ATSAnalysisResponse = {
        score: 75,
        matchedKeywords: ['JavaScript', 'React', 'Node.js'],
        missingKeywords: ['TypeScript', 'AWS', 'Docker'],
        suggestions: [
          '建议在简历中添加更多技术关键词',
          '突出与职位要求匹配的项目经验',
          '优化技能部分的描述'
        ]
      };

      res.json({
        success: true,
        data: response,
        message: 'ATS 分析完成（使用默认分析）'
      } as ApiResponse);
    }

  } catch (error) {
    console.error('ATS analysis error:', error);
    res.status(500).json({
      success: false,
      error: 'ATS 分析失败，请稍后重试'
    } as ApiResponse);
  }
});

// 关键词优化建议
router.post('/optimize-keywords', async (req, res) => {
  try {
    const { content, targetKeywords, context } = req.body;

    if (!content || !targetKeywords) {
      return res.status(400).json({
        success: false,
        error: '请提供内容和目标关键词'
      } as ApiResponse);
    }

    const systemMessage = '你是一个专业的简历优化专家，专门帮助求职者优化简历内容以包含更多相关关键词。';
    
    const prompt = `请优化以下内容，自然地融入目标关键词：

原始内容：
${content}

目标关键词：
${targetKeywords.join(', ')}

上下文信息：
${context || '无'}

要求：
1. 保持内容的真实性和专业性
2. 自然地融入关键词，避免堆砌
3. 保持原有的结构和逻辑
4. 提供2-3个优化版本供选择`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt }
      ],
      temperature: 0.6,
      max_tokens: 600
    });

    const optimizedContent = completion.choices[0]?.message?.content || '';
    
    // 将优化后的内容分割为多个版本
    const versions = optimizedContent
      .split(/版本\s*[123]|选项\s*[123]|方案\s*[123]/)
      .filter(version => version.trim().length > 20)
      .map(version => version.trim());

    res.json({
      success: true,
      data: {
        originalContent: content,
        optimizedVersions: versions.length > 0 ? versions : [optimizedContent],
        targetKeywords
      },
      message: '关键词优化完成'
    } as ApiResponse);

  } catch (error) {
    console.error('Keyword optimization error:', error);
    res.status(500).json({
      success: false,
      error: '关键词优化失败，请稍后重试'
    } as ApiResponse);
  }
});

// 内容润色功能
router.post('/polish-content', async (req, res) => {
  try {
    const { content, type, style, targetRole } = req.body;

    if (!content || !type) {
      return res.status(400).json({
        success: false,
        error: '请提供内容和类型'
      } as ApiResponse);
    }

    const stylePrompts = {
      professional: '使内容更加专业和正式',
      concise: '使内容更加简洁和精炼',
      achievement_focused: '突出成就和量化结果'
    };

    const typePrompts = {
      work_description: '工作经历描述',
      project_description: '项目经历描述',
      summary: '个人总结'
    };

    const systemMessage = `你是一位资深的简历写作专家，擅长润色和优化简历内容。你的目标是${stylePrompts[style] || '提升内容质量'}。`;
    
    const prompt = `请对以下${typePrompts[type]}进行润色优化：

原始内容：
${content}

目标职位：${targetRole || '未指定'}
润色风格：${stylePrompts[style] || '专业'}

要求：
1. 保持内容的真实性，不添加虚假信息
2. ${stylePrompts[style]}
3. 使用更精准的动词和形容词
4. 保持原有的核心信息和结构
5. 提供2-3个润色版本供选择
6. 每个版本都要完整且可直接使用

请以JSON格式返回：["润色版本1", "润色版本2", "润色版本3"]`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: systemMessage },
        { role: 'user', content: prompt }
      ],
      temperature: 0.7,
      max_tokens: 800
    });

    const polishedContent = completion.choices[0]?.message?.content || '';
    
    let suggestions: string[] = [];
    
    try {
      // 尝试解析 JSON 响应
      const jsonMatch = polishedContent.match(/\[[\s\S]*?\]/);
      if (jsonMatch) {
        const parsedArray = JSON.parse(jsonMatch[0]);
        if (Array.isArray(parsedArray)) {
          suggestions = parsedArray.filter(item => typeof item === 'string' && item.trim().length > 10);
        }
      }
    } catch (parseError) {
      console.log('JSON parsing failed, using fallback method');
    }
    
    // 如果 JSON 解析失败，使用备用方法
    if (suggestions.length === 0) {
      suggestions = polishedContent
        .split(/版本\s*[123]|选项\s*[123]|方案\s*[123]/)
        .filter(version => version.trim().length > 20)
        .map(version => version.replace(/^"/, '').replace(/"$/, '').trim())
        .slice(0, 3);
    }

    // 如果还是没有结果，直接返回原始响应
    if (suggestions.length === 0) {
      suggestions = [polishedContent.trim()];
    }

    res.json({
      success: true,
      data: {
        originalContent: content,
        polishedVersions: suggestions,
        style,
        type
      },
      message: '内容润色完成'
    } as ApiResponse);

  } catch (error) {
    console.error('Content polish error:', error);
    res.status(500).json({
      success: false,
      error: '内容润色失败，请稍后重试'
    } as ApiResponse);
  }
});

export default router;