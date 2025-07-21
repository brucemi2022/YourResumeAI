import React from 'react';
import { useForm } from 'react-hook-form';
import { PersonalInfo } from '@yourresume-ai/shared';
import { User, Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';
import PolishButton from './PolishButton';

interface PersonalInfoEditorProps {
  data: PersonalInfo;
  onChange: (data: PersonalInfo) => void;
}

const PersonalInfoEditor: React.FC<PersonalInfoEditorProps> = ({ data, onChange }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm<PersonalInfo>({
    defaultValues: data
  });

  // 监听表单变化并实时更新
  const watchedData = watch();
  React.useEffect(() => {
    onChange(watchedData);
  }, [watchedData, onChange]);

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">个人信息</h2>
        <p className="text-gray-600">填写您的基本信息，这些信息将显示在简历的顶部。</p>
      </div>

      <form className="space-y-6">
        {/* 姓名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <User className="inline h-4 w-4 mr-1" />
            姓名 *
          </label>
          <input
            {...register('name', { required: '请输入姓名' })}
            type="text"
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.name ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="请输入您的姓名"
          />
          {errors.name && (
            <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* 邮箱和电话 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Mail className="inline h-4 w-4 mr-1" />
              邮箱地址 *
            </label>
            <input
              {...register('email', {
                required: '请输入邮箱地址',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: '请输入有效的邮箱地址'
                }
              })}
              type="email"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.email ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="your@email.com"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone className="inline h-4 w-4 mr-1" />
              手机号码 *
            </label>
            <input
              {...register('phone', { required: '请输入手机号码' })}
              type="tel"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.phone ? 'border-red-300' : 'border-gray-300'
              }`}
              placeholder="请输入手机号码"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
            )}
          </div>
        </div>

        {/* 所在地 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <MapPin className="inline h-4 w-4 mr-1" />
            所在地 *
          </label>
          <input
            {...register('location', { required: '请输入所在地' })}
            type="text"
            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.location ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="例如：北京市朝阳区"
          />
          {errors.location && (
            <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
          )}
        </div>

        {/* 社交链接 */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">社交链接（可选）</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Linkedin className="inline h-4 w-4 mr-1" />
                LinkedIn
              </label>
              <input
                {...register('linkedIn')}
                type="url"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Github className="inline h-4 w-4 mr-1" />
                GitHub
              </label>
              <input
                {...register('github')}
                type="url"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="https://github.com/yourusername"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Globe className="inline h-4 w-4 mr-1" />
              个人网站
            </label>
            <input
              {...register('website')}
              type="url"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="https://yourwebsite.com"
            />
          </div>
        </div>

        {/* 个人总结 */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-gray-700">
              个人总结
            </label>
            {watchedData.summary && (
              <PolishButton
                content={watchedData.summary}
                type="summary"
                onApply={(polishedContent) => {
                  onChange({ ...watchedData, summary: polishedContent });
                }}
              />
            )}
          </div>
          <textarea
            {...register('summary')}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="简要描述您的专业背景、核心技能和职业目标（2-3句话）"
          />
          <p className="mt-1 text-sm text-gray-500">
            个人总结将显示在简历顶部，建议突出您的核心竞争力和职业亮点。
          </p>
        </div>
      </form>
    </div>
  );
};

export default PersonalInfoEditor;