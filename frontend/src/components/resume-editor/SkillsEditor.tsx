import React from 'react';
import { Skill } from '@yourresume-ai/shared';

interface SkillsEditorProps {
  data: Skill[];
  onChange: (data: Skill[]) => void;
}

const SkillsEditor: React.FC<SkillsEditorProps> = ({ data, onChange }) => {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">专业技能</h2>
        <p className="text-gray-600">按类别组织您的技能，突出与目标职位相关的能力。</p>
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          🚧 专业技能编辑器正在开发中...
        </p>
        <p className="text-sm text-yellow-700 mt-1">
          此功能将在下个版本中提供完整的编辑界面。
        </p>
      </div>
    </div>
  );
};

export default SkillsEditor;