import React from 'react';
import { Certificate } from '@yourresume-ai/shared';

interface CertificatesEditorProps {
  data: Certificate[];
  onChange: (data: Certificate[]) => void;
}

const CertificatesEditor: React.FC<CertificatesEditorProps> = ({ data, onChange }) => {
  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">证书资质</h2>
        <p className="text-gray-600">添加您获得的专业证书和资质认证。</p>
      </div>
      
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-yellow-800">
          🚧 证书资质编辑器正在开发中...
        </p>
        <p className="text-sm text-yellow-700 mt-1">
          此功能将在下个版本中提供完整的编辑界面。
        </p>
      </div>
    </div>
  );
};

export default CertificatesEditor;