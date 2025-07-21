import mongoose, { Document, Schema } from 'mongoose';
import { PersonalInfo, Education, WorkExperience, Project, Skill, Certificate } from '@yourresume-ai/shared';

export interface IResume extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  personalInfo: PersonalInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projects: Project[];
  skills: Skill[];
  certificates: Certificate[];
  templateId: string;
  isPublic: boolean;
  aiOptimizations: {
    lastOptimizedAt?: Date;
    optimizationCount: number;
    targetRole?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// 个人信息子模式
const PersonalInfoSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  location: { type: String, required: true },
  linkedIn: { type: String },
  github: { type: String },
  website: { type: String },
  summary: { type: String }
}, { _id: false });

// 教育背景子模式
const EducationSchema = new Schema({
  id: { type: String, required: true },
  school: { type: String, required: true },
  degree: { type: String, required: true },
  major: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  gpa: { type: String },
  achievements: [{ type: String }]
}, { _id: false });

// 工作经历子模式
const WorkExperienceSchema = new Schema({
  id: { type: String, required: true },
  company: { type: String, required: true },
  position: { type: String, required: true },
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  current: { type: Boolean, default: false },
  location: { type: String, required: true },
  description: [{ type: String }],
  achievements: [{ type: String }],
  aiGenerated: { type: Boolean, default: false },
  aiPrompt: { type: String }
}, { _id: false });

// 项目经历子模式
const ProjectSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  technologies: [{ type: String }],
  startDate: { type: String, required: true },
  endDate: { type: String, required: true },
  url: { type: String },
  github: { type: String },
  highlights: [{ type: String }],
  aiGenerated: { type: Boolean, default: false }
}, { _id: false });

// 技能子模式
const SkillSchema = new Schema({
  category: { type: String, required: true },
  items: [{ type: String }]
}, { _id: false });

// 证书子模式
const CertificateSchema = new Schema({
  id: { type: String, required: true },
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  date: { type: String, required: true },
  url: { type: String }
}, { _id: false });

const ResumeSchema = new Schema<IResume>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  personalInfo: {
    type: PersonalInfoSchema,
    required: true
  },
  education: [EducationSchema],
  workExperience: [WorkExperienceSchema],
  projects: [ProjectSchema],
  skills: [SkillSchema],
  certificates: [CertificateSchema],
  templateId: {
    type: String,
    required: true,
    default: 'modern-1'
  },
  isPublic: {
    type: Boolean,
    default: false
  },
  aiOptimizations: {
    lastOptimizedAt: { type: Date },
    optimizationCount: { type: Number, default: 0 },
    targetRole: { type: String }
  }
}, {
  timestamps: true
});

// 索引优化
ResumeSchema.index({ userId: 1, updatedAt: -1 });
ResumeSchema.index({ userId: 1, title: 1 });
ResumeSchema.index({ isPublic: 1, updatedAt: -1 });

export const Resume = mongoose.model<IResume>('Resume', ResumeSchema);