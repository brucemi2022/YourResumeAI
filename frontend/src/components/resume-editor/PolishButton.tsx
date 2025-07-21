import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { Wand2, RefreshCw, X, Check, Sparkles } from 'lucide-react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useAnalytics } from '../../services/analytics';

interface PolishButtonProps {
  content: string;
  type: 'work_description' | 'project_description' | 'summary';
  onApply: (polishedContent: string) => void;
  targetRole?: string;
  className?: string;
}

const PolishButton: React.FC<PolishButtonProps> = ({ 
  content, 
  type, 
  onApply, 
  targetRole,
  className = ''
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<'professional' | 'concise' | 'achievement_focused'>('professional');
  const [polishedVersions, setPolishedVersions] = useState<string[]>([]);
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const { trackAIPolish } = useAnalytics();

  const polishMutation = useMutation(
    async (style: string) => {
      const startTime = Date.now();
      try {
        const response = await api.post('/api/ai/polish-content', {
          content,
          type,
          style,
          targetRole
        });
        
        // 追踪成功事件
        const duration = Date.now() - startTime;
        trackAIPolish(type, style, true, duration);
        
        return response.data.data;
      } catch (error) {
        // 追踪失败事件
        const duration = Date.now() - startTime;
        trackAIPolish(type, style, false, duration);
        throw error;
      }
    },
    {
      onSuccess: (data) => {
        setPolishedVersions(data.polishedVersions);
        setSelectedVersion(null);
        toast.success('内容润色完成！');
      },
      onError: () => {
        toast.error('内容润色失败，请稍后重试');
      }
    }
  );

  const handlePolish = () => {
    if (!content.trim()) {
      toast.error('请先输入内容再进行润色');
      return;
    }
    
    setShowModal(true);
    polishMutation.mutate(selectedStyle);
  };

  const handleApply = () => {
    if (selectedVersion !== null && polishedVersions[selectedVersion]) {
      onApply(polishedVersions[selectedVersion]);
      toast.success('润色内容已应用');
      setShowModal(false);
      setPolishedVersions([]);
      setSelectedVersion(null);
    }
  };

  const styleOptions = [
    {
      value: 'professional',
      label: '专业正式',
      description: '使内容更加专业和正式'
    },
    {
      value: 'concise',
      label: '简洁精炼',
      description: '使内容更加简洁和精炼'
    },
    {
      value: 'achievement_focused',
      label: '突出成就',
      description: '突出成就和量化结果'
    }
  ];

  return (
    <>
      <button
        type="button"
        onClick={handlePolish}
        className={`inline-flex items-center px-3 py-1 text-sm bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 rounded-lg hover:from-purple-200 hover:to-blue-200 transition-colors ${className}`}
        disabled={!content.trim()}
      >
        <Wand2 className="h-4 w-4 mr-1" />
        润色
      </button>

      {/* 润色弹窗 */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-5/6 flex flex-col">
            {/* 头部 */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="w-6 h-6 bg-gradient-to-r from-purple-600 to-blue-600 rounded flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">AI 内容润色</h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded transition-colors"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            {/* 内容区域 */}
            <div className="flex-1 overflow-hidden">
              <div className="h-full flex">
                {/* 左侧：原始内容和风格选择 */}
                <div className="w-1/3 p-4 border-r border-gray-200 overflow-y-auto">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">原始内容</h4>
                      <div className="bg-gray-50 rounded-lg p-3 text-sm text-gray-700 max-h-32 overflow-y-auto">
                        {content}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">润色风格</h4>
                      <div className="space-y-2">
                        {styleOptions.map((option) => (
                          <label key={option.value} className="flex items-start space-x-2 cursor-pointer">
                            <input
                              type="radio"
                              name="style"
                              value={option.value}
                              checked={selectedStyle === option.value}
                              onChange={(e) => setSelectedStyle(e.target.value as any)}
                              className="mt-1 text-blue-600 focus:ring-blue-500"
                            />
                            <div>
                              <div className="font-medium text-sm text-gray-900">{option.label}</div>
                              <div className="text-xs text-gray-500">{option.description}</div>
                            </div>
                          </label>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => polishMutation.mutate(selectedStyle)}
                      disabled={polishMutation.isLoading}
                      className="w-full btn-primary"
                    >
                      {polishMutation.isLoading ? (
                        <>
                          <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                          润色中...
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-4 w-4 mr-2" />
                          重新润色
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* 右侧：润色结果 */}
                <div className="flex-1 p-4 overflow-y-auto">
                  <h4 className="font-medium text-gray-900 mb-4">润色结果</h4>
                  
                  {polishMutation.isLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="text-center">
                        <RefreshCw className="h-8 w-8 mx-auto mb-4 text-blue-600 animate-spin" />
                        <p className="text-gray-600">AI 正在为您润色内容...</p>
                      </div>
                    </div>
                  ) : polishedVersions.length > 0 ? (
                    <div className="space-y-4">
                      <p className="text-sm text-gray-600 mb-4">
                        选择您喜欢的润色版本：
                      </p>
                      {polishedVersions.map((version, index) => (
                        <div
                          key={index}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            selectedVersion === index
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedVersion(index)}
                        >
                          <div className="flex items-start space-x-3">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                              selectedVersion === index
                                ? 'border-blue-500 bg-blue-500'
                                : 'border-gray-300'
                            }`}>
                              {selectedVersion === index && (
                                <Check className="h-3 w-3 text-white" />
                              )}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-gray-700">
                                  版本 {index + 1}
                                </span>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(version);
                                    toast.success('已复制到剪贴板');
                                  }}
                                  className="text-blue-600 hover:text-blue-700 text-sm"
                                >
                                  复制
                                </button>
                              </div>
                              <p className="text-gray-800 leading-relaxed">{version}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <Wand2 className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>选择润色风格，点击"重新润色"开始</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 底部操作 */}
            <div className="p-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-500">
                  {selectedVersion !== null && (
                    <span>已选择版本 {selectedVersion + 1}</span>
                  )}
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleApply}
                    disabled={selectedVersion === null}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    应用选中版本
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PolishButton;