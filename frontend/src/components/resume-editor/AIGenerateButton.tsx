import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { WorkExperience, AIGenerationRequest } from '@yourresume-ai/shared';
import { Sparkles, RefreshCw, X, Check } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface AIGenerateButtonProps {
  experience: WorkExperience;
  onGenerate: (suggestions: string[]) => void;
}

const AIGenerateButton: React.FC<AIGenerateButtonProps> = ({ experience, onGenerate }) => {
  const [showModal, setShowModal] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState<Set<number>>(new Set());

  const generateMutation = useMutation(
    async () => {
      const request: AIGenerationRequest = {
        type: 'work_experience',
        context: {
          position: experience.position,
          company: experience.company,
          industry: '', // 可以从其他地方获取
          skills: [], // 可以从简历的技能部分获取
          achievements: experience.achievements || []
        }
      };
      
      const response = await api.post('/api/ai/generate-content', request);
      return response.data.data;
    },
    {
      onSuccess: (data) => {
        setSuggestions(data.suggestions);
        toast.success('AI 内容生成成功！');
      },
      onError: () => {
        toast.error('AI 内容生成失败，请稍后重试');
      }
    }
  );

  const handleGenerate = () => {
    if (!experience.position || !experience.company) {
      toast.error('请先填写职位名称和公司名称');
      return;
    }
    
    setShowModal(true);
    generateMutation.mutate();
  };

  const handleApply = () => {
    const selectedItems = suggestions.filter((_, index) => selectedSuggestions.has(index));
    if (selectedItems.length > 0) {
      onGenerate(selectedItems);
      toast.success(`已应用 ${selectedItems.length} 条建议`);
    }
    setShowModal(false);
    setSuggestions([]);
    setSelectedSuggestions(new Set());
  };

  const toggleSelection = (index: number) => {
    setSelectedSuggestions(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  return (
    <>
      <button
        type="button"
        onClick={handleGenerate}
        className="inline-flex items-center px-3 py-1 text-sm bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors"
      >
        <Sparkles className="h-4 w-4 mr-1" />
        AI 优化
      </button>

      {/* AI 生成弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-3/4 flex flex-col">
            {/* 头部 */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">AI 工作描述生成</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 p-4 overflow-y-auto">
              {generateMutation.isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <RefreshCw className="h-8 w-8 mx-auto mb-4 text-blue-600 animate-spin" />
                    <p className="text-gray-600">AI 正在为您生成专业的工作描述...</p>
                  </div>
                </div>
              ) : suggestions.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 mb-4">
                    选择您想要应用的工作描述（可多选）：
                  </p>
                  {suggestions.map((suggestion, index) => (
                    <div
                      key={index}
                      className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                        selectedSuggestions.has(index)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleSelection(index)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 ${
                          selectedSuggestions.has(index)
                            ? 'border-blue-500 bg-blue-500'
                            : 'border-gray-300'
                        }`}>
                          {selectedSuggestions.has(index) && (
                            <Check className="h-3 w-3 text-white" />
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="text-gray-800 leading-relaxed">{suggestion}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>点击生成按钮开始使用 AI 助手</p>
                </div>
              )}
            </div>

            {/* 底部操作 */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  {selectedSuggestions.size > 0 && (
                    <span>已选择 {selectedSuggestions.size} 条建议</span>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    取消
                  </button>
                  {suggestions.length > 0 && (
                    <>
                      <button
                        onClick={() => generateMutation.mutate()}
                        disabled={generateMutation.isLoading}
                        className="px-4 py-2 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors disabled:opacity-50"
                      >
                        重新生成
                      </button>
                      <button
                        onClick={handleApply}
                        disabled={selectedSuggestions.size === 0}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        应用选中项
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIGenerateButton;