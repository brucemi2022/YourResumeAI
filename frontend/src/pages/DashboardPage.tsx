import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Plus, 
  FileText, 
  Calendar, 
  MoreVertical, 
  Edit, 
  Copy, 
  Trash2,
  Download,
  Eye
} from 'lucide-react';
import { Resume } from '@yourresume-ai/shared';
import api from '../services/api';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedResume, setSelectedResume] = useState<string | null>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 获取简历列表
  const { data: resumesData, isLoading } = useQuery(
    'resumes',
    async () => {
      const response = await api.get('/api/resumes');
      return response.data.data.resumes;
    }
  );

  // 删除简历
  const deleteMutation = useMutation(
    async (resumeId: string) => {
      await api.delete(`/api/resumes/${resumeId}`);
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('resumes');
        toast.success('简历删除成功');
        setSelectedResume(null);
      }
    }
  );

  // 复制简历
  const duplicateMutation = useMutation(
    async (resumeId: string) => {
      const response = await api.post(`/api/resumes/${resumeId}/duplicate`);
      return response.data.data.resume;
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('resumes');
        toast.success('简历复制成功');
      }
    }
  );

  const handleDeleteResume = (resumeId: string) => {
    if (window.confirm('确定要删除这份简历吗？此操作无法撤销。')) {
      deleteMutation.mutate(resumeId);
    }
  };

  const handleDuplicateResume = (resumeId: string) => {
    duplicateMutation.mutate(resumeId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('zh-CN');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const resumes: Resume[] = resumesData || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* 页面头部 */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">我的简历</h1>
          <p className="mt-2 text-gray-600">
            管理您的简历，使用 AI 优化内容，快速生成专业简历
          </p>
        </div>
        <Link
          to="/resume/new"
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="h-5 w-5 mr-2" />
          创建新简历
        </Link>
      </div>

      {/* 简历列表 */}
      {resumes.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">还没有简历</h3>
          <p className="mt-1 text-sm text-gray-500">
            开始创建您的第一份简历吧
          </p>
          <div className="mt-6">
            <Link
              to="/resume/new"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="h-5 w-5 mr-2" />
              创建简历
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {resumes.map((resume) => (
            <div
              key={resume.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900 truncate">
                      {resume.title}
                    </h3>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                      <Calendar className="h-4 w-4 mr-1" />
                      更新于 {formatDate(resume.updatedAt.toString())}
                    </div>
                    {resume.aiOptimizations?.optimizationCount && resume.aiOptimizations.optimizationCount > 0 && (
                      <div className="mt-2">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          AI 优化 {resume.aiOptimizations.optimizationCount} 次
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="relative">
                    <button
                      onClick={() => setSelectedResume(
                        selectedResume === resume.id ? null : resume.id
                      )}
                      className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <MoreVertical className="h-5 w-5 text-gray-400" />
                    </button>
                    
                    {selectedResume === resume.id && (
                      <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-10 border border-gray-200">
                        <div className="py-1">
                          <Link
                            to={`/resume/${resume.id}`}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                            onClick={() => setSelectedResume(null)}
                          >
                            <Edit className="h-4 w-4 mr-2" />
                            编辑
                          </Link>
                          <button
                            onClick={() => {
                              handleDuplicateResume(resume.id);
                              setSelectedResume(null);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Copy className="h-4 w-4 mr-2" />
                            复制
                          </button>
                          <button
                            onClick={() => {
                              // TODO: 实现预览功能
                              toast('预览功能开发中');
                              setSelectedResume(null);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            预览
                          </button>
                          <button
                            onClick={() => {
                              // TODO: 实现下载功能
                              toast('下载功能开发中');
                              setSelectedResume(null);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                          >
                            <Download className="h-4 w-4 mr-2" />
                            下载 PDF
                          </button>
                          <hr className="my-1" />
                          <button
                            onClick={() => {
                              handleDeleteResume(resume.id);
                            }}
                            className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4 mr-2" />
                            删除
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4">
                  <Link
                    to={`/resume/${resume.id}`}
                    className="inline-flex items-center text-sm font-medium text-blue-600 hover:text-blue-500"
                  >
                    继续编辑
                    <Edit className="h-4 w-4 ml-1" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 点击外部关闭下拉菜单 */}
      {selectedResume && (
        <div
          className="fixed inset-0 z-0"
          onClick={() => setSelectedResume(null)}
        />
      )}
    </div>
  );
};

export default DashboardPage;