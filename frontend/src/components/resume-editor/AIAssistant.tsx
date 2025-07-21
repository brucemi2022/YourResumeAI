import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { Resume, AIGenerationRequest, ATSAnalysisRequest } from '@yourresume-ai/shared';
import { 
  X, 
  Sparkles, 
  MessageCircle, 
  Send, 
  Wand2, 
  Target, 
  CheckCircle,
  AlertCircle,
  Copy,
  RefreshCw
} from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface AIAssistantProps {
  resume: Resume;
  onClose: () => void;
  onUpdate: (updates: Partial<Resume>) => void;
}

const AIAssistant: React.FC<AIAssistantProps> = ({ resume, onClose, onUpdate }) => {
  const [activeTab, setActiveTab] = useState<'generate' | 'analyze' | 'chat'>('generate');
  
  // 内容生成相关状态
  const [generateForm, setGenerateForm] = useState({
    type: 'work_experience' as 'work_experience' | 'project_description' | 'summary',
    position: '',
    company: '',
    industry: '',
    skills: '',
    achievements: '',
    targetRole: ''
  });
  const [generatedSuggestions, setGeneratedSuggestions] = useState<string[]>([]);

  // ATS 分析相关状态
  const [jobDescription, setJobDescription] = useState('');
  const [atsResults, setAtsResults] = useState<{
    score: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    suggestions: string[];
  } | null>(null);

  // AI 内容生成
  const generateMutation = useMutation(
    async (data: AIGenerationRequest) => {
      const response = await api.post('/api/ai/generate-content', data);
      return response.data.data;
    },
    {
      onSuccess: (data) => {
        setGeneratedSuggestions(data.suggestions);
        toast.success('AI 内容生成成功！');
      },
      onError: () => {
        toast.error('AI 内容生成失败，请稍后重试');
      }
    }
  );

  // ATS 分析
  const analyzeMutation = useMutation(
    async (data: ATSAnalysisRequest) => {
      const response = await api.post('/api/ai/analyze-ats', data);
      return response.data.data;
    },
    {
      onSuccess: (data) => {
        setAtsResults(data);
        toast.success('ATS 分析完成！');
      },
      onError: () => {
        toast.error('ATS 分析失败，请稍后重试');
      }
    }
  );

  const handleGenerate = () => {
    const request: AIGenerationRequest = {
      type: generateForm.type,
      context: {
        position: generateForm.position,
        company: generateForm.company,
        industry: generateForm.industry,
        skills: generateForm.skills.split(',').map(s => s.trim()).filter(Boolean),
        achievements: generateForm.achievements.split(',').map(s => s.trim()).filter(Boolean)
      },
      targetRole: generateForm.targetRole
    };
    
    generateMutation.mutate(request);
  };

  const handleAnalyze = () => {
    if (!jobDescription.trim()) {
      toast.error('请输入职位描述');
      return;
    }

    // 构建简历内容字符串
    const resumeContent = [
      resume.personalInfo.summary,
      ...resume.workExperience.flatMap(exp => exp.description),
      ...resume.projects.flatMap(proj => proj.highlights),
      ...resume.skills.flatMap(skill => skill.items)
    ].filter(Boolean).join(' ');

    const request: ATSAnalysisRequest = {
      resumeContent,
      jobDescription: jobDescription.trim()
    };

    analyzeMutation.mutate(request);
  };

  const applySuggestion = (suggestion: string) => {
    // 这里可以根据当前的生成类型来决定如何应用建议
    // 暂时复制到剪贴板
    navigator.clipboard.writeText(suggestion);
    toast.success('建议已复制到剪贴板');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl h-5/6 flex flex-col">
        {/* 头部 */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 rounded-lg flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">AI 简历助手</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* 标签页 */}
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setActiveTab('generate')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'generate'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Wand2 className="inline h-4 w-4 mr-1" />
            内容生成
          </button>
          <button
            onClick={() => setActiveTab('analyze')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'analyze'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <Target className="inline h-4 w-4 mr-1" />
            ATS 分析
          </button>
          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'chat'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <MessageCircle className="inline h-4 w-4 mr-1" />
            智能对话
          </button>
        </div>

        {/* 内容区域 */}
        <div className="flex-1 overflow-hidden">
          {activeTab === 'generate' && (
            <div className="h-full flex">
              {/* 左侧表单 */}
              <div className="w-1/2 p-6 border-r border-gray-200 overflow-y-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-4">AI 内容生成</h3>
                
                <div className="space-y-4">
                  {/* 生成类型 */}
                  <div>
                    <label className="form-label">生成类型</label>
                    <select
                      value={generateForm.type}
                      onChange={(e) => setGenerateForm(prev => ({ 
                        ...prev, 
                        type: e.target.value as any 
                      }))}
                      className="form-input"
                    >
                      <option value="work_experience">工作经历描述</option>
                      <option value="project_description">项目经历描述</option>
                      <option value="summary">个人总结</option>
                    </select>
                  </div>

                  {/* 职位信息 */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">职位名称</label>
                      <input
                        type="text"
                        value={generateForm.position}
                        onChange={(e) => setGenerateForm(prev => ({ 
                          ...prev, 
                          position: e.target.value 
                        }))}
                        className="form-input"
                        placeholder="例如：前端开发工程师"
                      />
                    </div>
                    <div>
                      <label className="form-label">公司名称</label>
                      <input
                        type="text"
                        value={generateForm.company}
                        onChange={(e) => setGenerateForm(prev => ({ 
                          ...prev, 
                          company: e.target.value 
                        }))}
                        className="form-input"
                        placeholder="例如：阿里巴巴"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">所属行业</label>
                      <input
                        type="text"
                        value={generateForm.industry}
                        onChange={(e) => setGenerateForm(prev => ({ 
                          ...prev, 
                          industry: e.target.value 
                        }))}
                        className="form-input"
                        placeholder="例如：互联网"
                      />
                    </div>
                    <div>
                      <label className="form-label">目标职位</label>
                      <input
                        type="text"
                        value={generateForm.targetRole}
                        onChange={(e) => setGenerateForm(prev => ({ 
                          ...prev, 
                          targetRole: e.target.value 
                        }))}
                        className="form-input"
                        placeholder="例如：高级前端工程师"
                      />
                    </div>
                  </div>

                  {/* 技能关键词 */}
                  <div>
                    <label className="form-label">技能关键词</label>
                    <input
                      type="text"
                      value={generateForm.skills}
                      onChange={(e) => setGenerateForm(prev => ({ 
                        ...prev, 
                        skills: e.target.value 
                      }))}
                      className="form-input"
                      placeholder="例如：React, Vue.js, TypeScript（用逗号分隔）"
                    />
                  </div>

                  {/* 主要成就 */}
                  <div>
                    <label className="form-label">主要成就</label>
                    <textarea
                      value={generateForm.achievements}
                      onChange={(e) => setGenerateForm(prev => ({ 
                        ...prev, 
                        achievements: e.target.value 
                      }))}
                      className="form-input"
                      rows={3}
                      placeholder="例如：提升用户体验30%, 优化页面加载速度50%（用逗号分隔）"
                    />
                  </div>

                  <button
                    onClick={handleGenerate}
                    disabled={generateMutation.isLoading}
                    className="w-full btn-primary"
                  >
                    {generateMutation.isLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        AI 生成中...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        生成内容
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 右侧结果 */}
              <div className="w-1/2 p-6 overflow-y-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-4">生成结果</h3>
                
                {generatedSuggestions.length > 0 ? (
                  <div className="space-y-3">
                    {generatedSuggestions.map((suggestion, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4 border">
                        <div className="flex justify-between items-start mb-2">
                          <span className="text-sm font-medium text-gray-600">
                            建议 {index + 1}
                          </span>
                          <button
                            onClick={() => applySuggestion(suggestion)}
                            className="text-blue-600 hover:text-blue-700 text-sm flex items-center"
                          >
                            <Copy className="h-4 w-4 mr-1" />
                            复制
                          </button>
                        </div>
                        <p className="text-gray-800 leading-relaxed">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Wand2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>填写左侧信息，点击"生成内容"开始使用 AI 助手</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'analyze' && (
            <div className="h-full flex">
              {/* 左侧输入 */}
              <div className="w-1/2 p-6 border-r border-gray-200 overflow-y-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-4">ATS 关键词分析</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="form-label">职位描述 (JD)</label>
                    <textarea
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      className="form-input"
                      rows={12}
                      placeholder="请粘贴完整的职位描述，包括职位要求、技能需求等..."
                    />
                  </div>

                  <button
                    onClick={handleAnalyze}
                    disabled={analyzeMutation.isLoading || !jobDescription.trim()}
                    className="w-full btn-primary"
                  >
                    {analyzeMutation.isLoading ? (
                      <>
                        <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                        分析中...
                      </>
                    ) : (
                      <>
                        <Target className="h-4 w-4 mr-2" />
                        开始分析
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 右侧结果 */}
              <div className="w-1/2 p-6 overflow-y-auto">
                <h3 className="text-lg font-medium text-gray-900 mb-4">分析结果</h3>
                
                {atsResults ? (
                  <div className="space-y-6">
                    {/* 匹配度评分 */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-600">匹配度评分</span>
                        <span className={`text-2xl font-bold ${
                          atsResults.score >= 80 ? 'text-green-600' :
                          atsResults.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                        }`}>
                          {atsResults.score}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            atsResults.score >= 80 ? 'bg-green-500' :
                            atsResults.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                          }`}
                          style={{ width: `${atsResults.score}%` }}
                        />
                      </div>
                    </div>

                    {/* 已匹配关键词 */}
                    <div>
                      <div className="flex items-center mb-3">
                        <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                        <h4 className="font-medium text-gray-900">已匹配关键词</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {atsResults.matchedKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 缺失关键词 */}
                    <div>
                      <div className="flex items-center mb-3">
                        <AlertCircle className="h-5 w-5 text-red-600 mr-2" />
                        <h4 className="font-medium text-gray-900">缺失关键词</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {atsResults.missingKeywords.map((keyword, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* 优化建议 */}
                    <div>
                      <h4 className="font-medium text-gray-900 mb-3">优化建议</h4>
                      <div className="space-y-2">
                        {atsResults.suggestions.map((suggestion, index) => (
                          <div key={index} className="bg-blue-50 rounded-lg p-3">
                            <p className="text-blue-800 text-sm">{suggestion}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <Target className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>输入职位描述，开始 ATS 关键词分析</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'chat' && (
            <div className="h-full p-6">
              <div className="text-center py-12 text-gray-500">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-medium mb-2">智能对话助手</p>
                <p className="text-sm">此功能将在下个版本中提供，敬请期待！</p>
              </div>
            </div>
          )}
        </div>

        {/* 底部操作 */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex justify-end space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;