import React from 'react';
import { Resume } from '@yourresume-ai/shared';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

interface ResumePreviewProps {
  resume: Resume;
}

const ResumePreview: React.FC<ResumePreviewProps> = ({ resume }) => {
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' });
  };

  return (
    <div className="resume-preview bg-white p-6 text-sm leading-relaxed">
      {/* 个人信息头部 */}
      <div className="text-center mb-6 pb-4 border-b-2 border-blue-600">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          {resume.personalInfo.name || '姓名'}
        </h1>
        
        <div className="flex flex-wrap justify-center gap-4 text-gray-600 text-sm">
          {resume.personalInfo.email && (
            <div className="flex items-center">
              <Mail className="h-4 w-4 mr-1" />
              {resume.personalInfo.email}
            </div>
          )}
          {resume.personalInfo.phone && (
            <div className="flex items-center">
              <Phone className="h-4 w-4 mr-1" />
              {resume.personalInfo.phone}
            </div>
          )}
          {resume.personalInfo.location && (
            <div className="flex items-center">
              <MapPin className="h-4 w-4 mr-1" />
              {resume.personalInfo.location}
            </div>
          )}
        </div>

        {/* 社交链接 */}
        {(resume.personalInfo.linkedIn || resume.personalInfo.github || resume.personalInfo.website) && (
          <div className="flex flex-wrap justify-center gap-4 mt-2 text-blue-600 text-sm">
            {resume.personalInfo.linkedIn && (
              <div className="flex items-center">
                <Linkedin className="h-4 w-4 mr-1" />
                LinkedIn
              </div>
            )}
            {resume.personalInfo.github && (
              <div className="flex items-center">
                <Github className="h-4 w-4 mr-1" />
                GitHub
              </div>
            )}
            {resume.personalInfo.website && (
              <div className="flex items-center">
                <Globe className="h-4 w-4 mr-1" />
                个人网站
              </div>
            )}
          </div>
        )}
      </div>

      {/* 个人总结 */}
      {resume.personalInfo.summary && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            个人总结
          </h2>
          <p className="text-gray-700 leading-relaxed">
            {resume.personalInfo.summary}
          </p>
        </div>
      )}

      {/* 工作经历 */}
      {resume.workExperience.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            工作经历
          </h2>
          <div className="space-y-4">
            {resume.workExperience.map((exp, index) => (
              <div key={exp.id || index} className="print-break-inside-avoid">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900">{exp.position}</h3>
                    <p className="text-blue-600 font-medium">{exp.company}</p>
                    {exp.location && (
                      <p className="text-gray-600 text-sm">{exp.location}</p>
                    )}
                  </div>
                  <div className="text-right text-gray-600 text-sm">
                    <p>
                      {formatDate(exp.startDate)} - {exp.current ? '至今' : formatDate(exp.endDate)}
                    </p>
                  </div>
                </div>
                
                {exp.description.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-2">
                    {exp.description.map((desc, descIndex) => (
                      desc.trim() && (
                        <li key={descIndex} className="leading-relaxed">
                          {desc}
                        </li>
                      )
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 项目经历 */}
      {resume.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            项目经历
          </h2>
          <div className="space-y-4">
            {resume.projects.map((project, index) => (
              <div key={project.id || index} className="print-break-inside-avoid">
                <div className="flex justify-between items-start mb-1">
                  <div>
                    <h3 className="font-semibold text-gray-900">{project.name}</h3>
                    {project.technologies.length > 0 && (
                      <p className="text-gray-600 text-sm">
                        技术栈：{project.technologies.join(' • ')}
                      </p>
                    )}
                  </div>
                  <div className="text-right text-gray-600 text-sm">
                    <p>
                      {formatDate(project.startDate)} - {formatDate(project.endDate)}
                    </p>
                  </div>
                </div>
                
                {project.description && (
                  <p className="text-gray-700 mb-2 leading-relaxed">
                    {project.description}
                  </p>
                )}
                
                {project.highlights.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-2">
                    {project.highlights.map((highlight, highlightIndex) => (
                      highlight.trim() && (
                        <li key={highlightIndex} className="leading-relaxed">
                          {highlight}
                        </li>
                      )
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 教育背景 */}
      {resume.education.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            教育背景
          </h2>
          <div className="space-y-3">
            {resume.education.map((edu, index) => (
              <div key={edu.id || index} className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">
                    {edu.degree} • {edu.major}
                  </h3>
                  <p className="text-blue-600 font-medium">{edu.school}</p>
                  {edu.gpa && (
                    <p className="text-gray-600 text-sm">GPA: {edu.gpa}</p>
                  )}
                </div>
                <div className="text-right text-gray-600 text-sm">
                  <p>
                    {formatDate(edu.startDate)} - {formatDate(edu.endDate)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 专业技能 */}
      {resume.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            专业技能
          </h2>
          <div className="grid grid-cols-1 gap-3">
            {resume.skills.map((skill, index) => (
              <div key={index}>
                <h3 className="font-semibold text-gray-900 mb-1">{skill.category}</h3>
                <div className="flex flex-wrap gap-2">
                  {skill.items.map((item, itemIndex) => (
                    <span
                      key={itemIndex}
                      className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 证书资质 */}
      {resume.certificates.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-blue-600 mb-3 border-b border-blue-200 pb-1">
            证书资质
          </h2>
          <div className="space-y-2">
            {resume.certificates.map((cert, index) => (
              <div key={cert.id || index} className="flex justify-between items-center">
                <div>
                  <h3 className="font-semibold text-gray-900">{cert.name}</h3>
                  <p className="text-gray-600 text-sm">{cert.issuer}</p>
                </div>
                <div className="text-gray-600 text-sm">
                  {formatDate(cert.date)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 如果简历内容为空，显示提示 */}
      {!resume.personalInfo.name && 
       resume.workExperience.length === 0 && 
       resume.education.length === 0 && 
       resume.projects.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p>开始填写简历信息，这里将显示实时预览</p>
        </div>
      )}
    </div>
  );
};

export default ResumePreview;