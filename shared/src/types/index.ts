// 用户相关类型
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface UserRegistration {
  email: string;
  password: string;
  name: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

// 简历相关类型
export interface PersonalInfo {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedIn?: string;
  github?: string;
  website?: string;
  summary?: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
  gpa?: string;
  achievements?: string[];
}

export interface WorkExperience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  current: boolean;
  location: string;
  description: string[];
  achievements?: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  technologies: string[];
  startDate: string;
  endDate: string;
  url?: string;
  github?: string;
  highlights: string[];
}

export interface Skill {
  category: string;
  items: string[];
}

export interface Certificate {
  id: string;
  name: string;
  issuer: string;
  date: string;
  url?: string;
}

export interface Resume {
  id: string;
  _id?: string; // MongoDB ObjectId
  userId: string;
  title: string;
  personalInfo: PersonalInfo;
  education: Education[];
  workExperience: WorkExperience[];
  projects: Project[];
  skills: Skill[];
  certificates: Certificate[];
  templateId: string;
  aiOptimizations?: {
    lastOptimizedAt?: Date;
    optimizationCount: number;
    targetRole?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// AI 相关类型
export interface AIGenerationRequest {
  type: 'work_experience' | 'project_description' | 'summary';
  context: {
    position?: string;
    company?: string;
    industry?: string;
    skills?: string[];
    achievements?: string[];
  };
  targetRole?: string;
}

export interface AIGenerationResponse {
  suggestions: string[];
  keywords: string[];
}

export interface ATSAnalysisRequest {
  resumeContent: string;
  jobDescription: string;
}

export interface ATSAnalysisResponse {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: string[];
}

// 模板相关类型
export interface ResumeTemplate {
  id: string;
  name: string;
  description: string;
  category: 'modern' | 'classic' | 'creative' | 'minimal';
  previewUrl: string;
  isPremium: boolean;
}

// API 响应类型
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// 导出相关类型
export interface ExportOptions {
  format: 'pdf';
  templateId: string;
  customizations?: {
    fontSize?: number;
    margins?: {
      top: number;
      right: number;
      bottom: number;
      left: number;
    };
    colors?: {
      primary: string;
      secondary: string;
    };
  };
}