import React from 'react';
import { Education } from '@yourresume-ai/shared';

interface EducationEditorProps {
  data: Education[];
  onChange: (data: Education[]) => void;
}

const EducationEditor: React.FC<EducationEditorProps> = ({ data, onChange }) => {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">教育背景</h2>
        <p className="text-gray-600">填写您的教育经历，包括学校、专业、学位等信息。</p>
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          🚧 教育背景编辑器正在开发中...
        </p>
        <p className="text-sm text-yellow-700 mt-1">
          此功能将在下个版本中提供完整的编辑界面。
        </p>
      </div>
    </div>
  );
};

export default EducationEditor;