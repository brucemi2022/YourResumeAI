import React, { useState } from 'react';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { WorkExperience } from '@yourresume-ai/shared';
import { 
  Plus, 
  Trash2, 
  Briefcase, 
  Calendar, 
  MapPin, 
  Sparkles,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import AIGenerateButton from './AIGenerateButton';
import PolishButton from './PolishButton';

interface WorkExperienceEditorProps {
  data: WorkExperience[];
  onChange: (data: WorkExperience[]) => void;
}

const WorkExperienceEditor: React.FC<WorkExperienceEditorProps> = ({ data, onChange }) => {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set([0]));
  
  const { control, watch } = useForm({
    defaultValues: { workExperience: data }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'workExperience'
  });

  const watchedData = watch('workExperience');
  
  React.useEffect(() => {
    onChange(watchedData);
  }, [watchedData, onChange]);

  const addWorkExperience = () => {
    const newExperience: WorkExperience = {
      id: Date.now().toString(),
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      location: '',
      description: [''],
      achievements: []
    };
    append(newExperience);
    setExpandedItems(prev => new Set([...prev, fields.length]));
  };

  const toggleExpanded = (index: number) => {
    setExpandedItems(prev => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  const addDescription = (index: number) => {
    const currentDescriptions = watchedData[index]?.description || [];
    const updatedDescriptions = [...currentDescriptions, ''];
    // 这里需要手动更新，因为嵌套数组的处理比较复杂
    const updatedData = [...watchedData];
    updatedData[index] = { ...updatedData[index], description: updatedDescriptions };
    onChange(updatedData);
  };

  const removeDescription = (expIndex: number, descIndex: number) => {
    const updatedData = [...watchedData];
    updatedData[expIndex].description = updatedData[expIndex].description.filter((_, i) => i !== descIndex);
    onChange(updatedData);
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">工作经历</h2>
        <p className="text-gray-600">
          详细描述您的工作经历，突出关键成就和技能。可以使用 AI 助手来优化描述。
        </p>
      </div>

      <div className="space-y-6">
        {fields.map((field, index) => {
          const isExpanded = expandedItems.has(index);
          const experience = watchedData[index];
          
          return (
            <div key={field.id} className="bg-white border border-gray-200 rounded-lg">
              {/* 头部 - 可折叠 */}
              <div 
                className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => toggleExpanded(index)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                    <div>
                      <h3 className="font-medium text-gray-900">
                        {experience?.position || '新工作经历'}
                      </h3>
                      {experience?.company && (
                        <p className="text-sm text-gray-600">{experience.company}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        remove(index);
                      }}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* 详细内容 */}
              {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-100">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {/* 职位名称 */}
                    <div>
                      <label className="form-label">
                        职位名称 *
                      </label>
                      <Controller
                        name={`workExperience.${index}.position`}
                        control={control}
                        rules={{ required: '请输入职位名称' }}
                        render={({ field, fieldState }) => (
                          <>
                            <input
                              {...field}
                              type="text"
                              className={`form-input ${fieldState.error ? 'form-input-error' : ''}`}
                              placeholder="例如：前端开发工程师"
                            />
                            {fieldState.error && (
                              <p className="form-error">{fieldState.error.message}</p>
                            )}
                          </>
                        )}
                      />
                    </div>

                    {/* 公司名称 */}
                    <div>
                      <label className="form-label">
                        公司名称 *
                      </label>
                      <Controller
                        name={`workExperience.${index}.company`}
                        control={control}
                        rules={{ required: '请输入公司名称' }}
                        render={({ field, fieldState }) => (
                          <>
                            <input
                              {...field}
                              type="text"
                              className={`form-input ${fieldState.error ? 'form-input-error' : ''}`}
                              placeholder="例如：阿里巴巴集团"
                            />
                            {fieldState.error && (
                              <p className="form-error">{fieldState.error.message}</p>
                            )}
                          </>
                        )}
                      />
                    </div>

                    {/* 工作地点 */}
                    <div>
                      <label className="form-label">
                        <MapPin className="inline h-4 w-4 mr-1" />
                        工作地点
                      </label>
                      <Controller
                        name={`workExperience.${index}.location`}
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="text"
                            className="form-input"
                            placeholder="例如：北京市朝阳区"
                          />
                        )}
                      />
                    </div>

                    {/* 在职状态 */}
                    <div className="flex items-center space-x-4 pt-6">
                      <Controller
                        name={`workExperience.${index}.current`}
                        control={control}
                        render={({ field }) => (
                          <label className="flex items-center">
                            <input
                              type="checkbox"
                              checked={field.value}
                              onChange={field.onChange}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="ml-2 text-sm text-gray-700">目前在职</span>
                          </label>
                        )}
                      />
                    </div>
                  </div>

                  {/* 工作时间 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="form-label">
                        <Calendar className="inline h-4 w-4 mr-1" />
                        开始时间 *
                      </label>
                      <Controller
                        name={`workExperience.${index}.startDate`}
                        control={control}
                        rules={{ required: '请选择开始时间' }}
                        render={({ field, fieldState }) => (
                          <>
                            <input
                              {...field}
                              type="month"
                              className={`form-input ${fieldState.error ? 'form-input-error' : ''}`}
                            />
                            {fieldState.error && (
                              <p className="form-error">{fieldState.error.message}</p>
                            )}
                          </>
                        )}
                      />
                    </div>

                    <div>
                      <label className="form-label">
                        <Calendar className="inline h-4 w-4 mr-1" />
                        结束时间
                      </label>
                      <Controller
                        name={`workExperience.${index}.endDate`}
                        control={control}
                        render={({ field }) => (
                          <input
                            {...field}
                            type="month"
                            className="form-input"
                            disabled={watchedData[index]?.current}
                            placeholder={watchedData[index]?.current ? '至今' : ''}
                          />
                        )}
                      />
                    </div>
                  </div>

                  {/* 工作描述 */}
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="form-label mb-0">工作描述</label>
                      <div className="flex space-x-2">
                        <AIGenerateButton
                          experience={experience}
                          onGenerate={(suggestions) => {
                            const updatedData = [...watchedData];
                            updatedData[index] = { 
                              ...updatedData[index], 
                              description: suggestions 
                            };
                            onChange(updatedData);
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => addDescription(index)}
                          className="inline-flex items-center px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          添加描述
                        </button>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      {(experience?.description || ['']).map((desc, descIndex) => (
                        <div key={descIndex} className="flex items-start space-x-2">
                          <span className="text-gray-400 mt-2">•</span>
                          <div className="flex-1 space-y-2">
                            <Controller
                              name={`workExperience.${index}.description.${descIndex}`}
                              control={control}
                              render={({ field }) => (
                                <textarea
                                  {...field}
                                  rows={2}
                                  className="form-input resize-none"
                                  placeholder="描述您在这个职位的主要工作内容和成就..."
                                />
                              )}
                            />
                            {desc && desc.trim() && (
                              <div className="flex justify-end">
                                <PolishButton
                                  content={desc}
                                  type="work_description"
                                  onApply={(polishedContent) => {
                                    const updatedData = [...watchedData];
                                    updatedData[index].description[descIndex] = polishedContent;
                                    onChange(updatedData);
                                  }}
                                  targetRole={experience?.position}
                                  className="text-xs"
                                />
                              </div>
                            )}
                          </div>
                          {experience?.description && experience.description.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeDescription(index, descIndex)}
                              className="p-1 text-red-600 hover:bg-red-50 rounded mt-1"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    <p className="mt-2 text-sm text-gray-500">
                      使用具体的数据和成果来描述您的工作成就，例如："负责开发用户管理系统，提升用户体验 30%"
                    </p>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* 添加新工作经历按钮 */}
        <button
          type="button"
          onClick={addWorkExperience}
          className="w-full p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors group"
        >
          <div className="flex items-center justify-center space-x-2 text-gray-600 group-hover:text-blue-600">
            <Plus className="h-5 w-5" />
            <span>添加工作经历</span>
          </div>
        </button>
      </div>
    </div>
  );
};

export default WorkExperienceEditor;