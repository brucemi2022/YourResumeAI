import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Save, 
  Eye, 
  Download, 
  ArrowLeft, 
  Sparkles,
  FileText,
  User,
  GraduationCap,
  Briefcase,
  Code,
  Award,
  Settings
} from 'lucide-react';
import { Resume } from '@yourresume-ai/shared';
import api from '../services/api';
import toast from 'react-hot-toast';

// 导入编辑器组件
import PersonalInfoEditor from '../components/resume-editor/PersonalInfoEditor';
import WorkExperienceEditor from '../components/resume-editor/WorkExperienceEditor';
import EducationEditor from '../components/resume-editor/EducationEditor';
import ProjectsEditor from '../components/resume-editor/ProjectsEditor';
import SkillsEditor from '../components/resume-editor/SkillsEditor';
import CertificatesEditor from '../components/resume-editor/CertificatesEditor';
import ResumePreview from '../components/resume-editor/ResumePreview';
import AIAssistant from '../components/resume-editor/AIAssistant';

type EditorSection = 'personal' | 'work' | 'education' | 'projects' | 'skills' | 'certificates';

const ResumeEditorPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isNewResume = id === 'new';

  const [activeSection, setActiveSection] = useState<EditorSection>('personal');
  const [resumeData, setResumeData] = useState<Resume | null>(null);
  const [showAIAssistant, setShowAIAssistant] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // 获取简历数据
  const { data, isLoading } = useQuery(
    ['resume', id],
    async () => {
      if (isNewResume) {
        // 创建新简历
        const response = await api.post('/api/resumes', {
          title: '新建简历',
          templateId: 'modern-1'
        });
        return response.data.data.resume;
      } else {
        const response = await api.get(`/api/resumes/${id}`);
        return response.data.data.resume;
      }
    },
    {
      onSuccess: (data) => {
        setResumeData(data);
        if (isNewResume) {
          // 新建简历后更新 URL
          navigate(`/resume/${data._id}`, { replace: true });
        }
      }
    }
  );

  // 保存简历
  const saveMutation = useMutation(
    async (data: Partial<Resume>) => {
      if (!resumeData?._id) return;
      const response = await api.put(`/api/resumes/${resumeData._id}`, data);
      return response.data.data.resume;
    },
    {
      onSuccess: (updatedResume) => {
        setResumeData(updatedResume);
        setHasUnsavedChanges(false);
        toast.success('简历保存成功');
        queryClient.invalidateQueries(['resume', id]);
      }
    }
  );

  // 导出 PDF
  const exportMutation = useMutation(
    async () => {
      if (!resumeData?._id) return;
      const response = await api.post('/api/export/pdf', {
        resumeId: resumeData._id
      }, {
        responseType: 'blob'
      });
      
      // 创建下载链接
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${resumeData.title}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    },
    {
      onSuccess: () => {
        toast.success('PDF 导出成功');
      }
    }
  );

  // 更新简历数据
  const updateResumeData = (updates: Partial<Resume>) => {
    if (!resumeData) return;
    
    const updatedResume = { ...resumeData, ...updates };
    setResumeData(updatedResume);
    setHasUnsavedChanges(true);
  };

  // 自动保存
  useEffect(() => {
    if (hasUnsavedChanges && resumeData) {
      const timer = setTimeout(() => {
        saveMutation.mutate(resumeData);
      }, 2000); // 2秒后自动保存

      return () => clearTimeout(timer);
    }
  }, [hasUnsavedChanges, resumeData]);

  // 页面离开提醒
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const sidebarSections = [
    { id: 'personal', label: '个人信息', icon: User },
    { id: 'work', label: '工作经历', icon: Briefcase },
    { id: 'education', label: '教育背景', icon: GraduationCap },
    { id: 'projects', label: '项目经历', icon: Code },
    { id: 'skills', label: '专业技能', icon: Settings },
    { id: 'certificates', label: '证书资质', icon: Award }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!resumeData) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <FileText className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">简历不存在</h3>
          <button
            onClick={() => navigate('/dashboard')}
            className="mt-4 inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回仪表盘
          </button>
        </div>
      </div>
    );
  }

  const renderEditor = () => {
    switch (activeSection) {
      case 'personal':
        return (
          <PersonalInfoEditor
            data={resumeData.personalInfo}
            onChange={(personalInfo) => updateResumeData({ personalInfo })}
          />
        );
      case 'work':
        return (
          <WorkExperienceEditor
            data={resumeData.workExperience}
            onChange={(workExperience) => updateResumeData({ workExperience })}
          />
        );
      case 'education':
        return (
          <EducationEditor
            data={resumeData.education}
            onChange={(education) => updateResumeData({ education })}
          />
        );
      case 'projects':
        return (
          <ProjectsEditor
            data={resumeData.projects}
            onChange={(projects) => updateResumeData({ projects })}
          />
        );
      case 'skills':
        return (
          <SkillsEditor
            data={resumeData.skills}
            onChange={(skills) => updateResumeData({ skills })}
          />
        );
      case 'certificates':
        return (
          <CertificatesEditor
            data={resumeData.certificates}
            onChange={(certificates) => updateResumeData({ certificates })}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex bg-gray-50">
      {/* 左侧导航 */}
      <div className="w-64 bg-white shadow-sm border-r border-gray-200 flex flex-col">
        {/* 头部 */}
        <div className="p-4 border-b border-gray-200">
          <button
            onClick={() => navigate('/dashboard')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-3"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            返回仪表盘
          </button>
          <h2 className="text-lg font-semibold text-gray-900 truncate">
            {resumeData.title}
          </h2>
          <div className="flex items-center mt-2 text-sm text-gray-500">
            {hasUnsavedChanges ? (
              <span className="text-orange-600">未保存的更改</span>
            ) : (
              <span className="text-green-600">已保存</span>
            )}
          </div>
        </div>

        {/* 导航菜单 */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {sidebarSections.map((section) => {
              const Icon = section.icon;
              return (
                <li key={section.id}>
                  <button
                    onClick={() => setActiveSection(section.id as EditorSection)}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                      activeSection === section.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {section.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* 底部操作 */}
        <div className="p-4 border-t border-gray-200 space-y-2">
          <button
            onClick={() => setShowAIAssistant(true)}
            className="w-full flex items-center justify-center px-4 py-2 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-colors"
          >
            <Sparkles className="h-4 w-4 mr-2" />
            AI 助手
          </button>
          <button
            onClick={() => saveMutation.mutate(resumeData)}
            disabled={saveMutation.isLoading || !hasUnsavedChanges}
            className="w-full flex items-center justify-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="h-4 w-4 mr-2" />
            {saveMutation.isLoading ? '保存中...' : '保存'}
          </button>
          <button
            onClick={() => exportMutation.mutate()}
            disabled={exportMutation.isLoading}
            className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Download className="h-4 w-4 mr-2" />
            {exportMutation.isLoading ? '导出中...' : '导出 PDF'}
          </button>
        </div>
      </div>

      {/* 中间编辑区域 */}
      <div className="flex-1 flex">
        <div className="flex-1 overflow-y-auto">
          <div className="p-6">
            {renderEditor()}
          </div>
        </div>

        {/* 右侧预览区域 */}
        <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto">
          <div className="p-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">实时预览</h3>
              <button className="p-2 text-gray-400 hover:text-gray-600">
                <Eye className="h-5 w-5" />
              </button>
            </div>
          </div>
          <ResumePreview resume={resumeData} />
        </div>
      </div>

      {/* AI 助手弹窗 */}
      {showAIAssistant && (
        <AIAssistant
          resume={resumeData}
          onClose={() => setShowAIAssistant(false)}
          onUpdate={updateResumeData}
        />
      )}
    </div>
  );
};

export default ResumeEditorPage;