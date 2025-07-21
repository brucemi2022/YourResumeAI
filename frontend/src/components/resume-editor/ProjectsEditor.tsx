import React from 'react';
import { Project } from '@yourresume-ai/shared';

interface ProjectsEditorProps {
  data: Project[];
  onChange: (data: Project[]) => void;
}

const ProjectsEditor: React.FC<ProjectsEditorProps> = ({ data, onChange }) => {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">项目经历</h2>
        <p className="text-gray-600">展示您参与的重要项目，突出技术栈和个人贡献。</p>
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          🚧 项目经历编辑器正在开发中...
        </p>
        <p className="text-sm text-yellow-700 mt-1">
          此功能将在下个版本中提供完整的编辑界面。
        </p>
      </div>
    </div>
  );
};

export default ProjectsEditor;