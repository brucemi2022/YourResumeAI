import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  FileText, 
  Zap, 
  Target, 
  CheckCircle, 
  ArrowRight,
  Star,
  Users,
  Download
} from 'lucide-react';

const HomePage: React.FC = () => {
  const features = [
    {
      icon: Sparkles,
      title: 'AI 智能生成',
      description: '基于您的背景和目标职位，AI 自动生成专业的工作经历描述和项目亮点'
    },
    {
      icon: Target,
      title: 'ATS 优化分析',
      description: '智能分析职位要求，提取关键词并优化简历内容，提高通过率'
    },
    {
      icon: FileText,
      title: '专业模板',
      description: '多种精美的简历模板，适合不同行业和职位需求'
    },
    {
      icon: Zap,
      title: '实时预览',
      description: '边编辑边预览，所见即所得的编辑体验'
    }
  ];

  const stats = [
    { label: '用户数量', value: '10,000+', icon: Users },
    { label: '简历生成', value: '50,000+', icon: FileText },
    { label: '成功求职', value: '8,000+', icon: CheckCircle },
    { label: 'PDF 下载', value: '100,000+', icon: Download }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* 导航栏 */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-blue-600">YourResume AI</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link
                to="/login"
                className="text-gray-700 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
              >
                登录
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                免费注册
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* 英雄区域 */}
      <section className="bg-gradient-to-br from-blue-50 to-indigo-100 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              用 AI 打造
              <span className="text-blue-600"> 完美简历</span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              智能生成工作经历描述，ATS 关键词优化，专业模板设计。
              让您的简历在众多求职者中脱颖而出。
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="inline-flex items-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-lg font-medium transition-colors"
              >
                免费开始制作
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center px-8 py-3 bg-white text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 text-lg font-medium transition-colors"
              >
                已有账户？登录
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 功能特色 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              为什么选择 YourResume AI？
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              结合人工智能技术，为您提供专业、高效的简历制作体验
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                    <Icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 数据统计 */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-600 rounded-full mb-3">
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {stat.value}
                  </div>
                  <div className="text-sm text-gray-600">
                    {stat.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 用户评价 */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              用户怎么说
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: '张同学',
                role: '应届毕业生',
                content: 'AI 生成的工作描述非常专业，帮我拿到了心仪的 offer！',
                rating: 5
              },
              {
                name: '李工程师',
                role: '前端开发',
                content: 'ATS 优化功能太棒了，简历通过率明显提高。',
                rating: 5
              },
              {
                name: '王经理',
                role: '产品经理',
                content: '模板设计很专业，导出的 PDF 质量很高。',
                rating: 5
              }
            ].map((review, index) => (
              <div key={index} className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">"{review.content}"</p>
                <div>
                  <div className="font-semibold text-gray-900">{review.name}</div>
                  <div className="text-sm text-gray-600">{review.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA 区域 */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            准备好制作您的专业简历了吗？
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            加入数万名用户，使用 AI 技术打造完美简历
          </p>
          <Link
            to="/register"
            className="inline-flex items-center px-8 py-3 bg-white text-blue-600 rounded-lg hover:bg-gray-100 text-lg font-medium transition-colors"
          >
            立即免费开始
            <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </div>
      </section>

      {/* 页脚 */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-xl font-bold mb-4">YourResume AI</h3>
            <p className="text-gray-400 mb-4">
              让每个人都能拥有专业的简历
            </p>
            <div className="text-sm text-gray-500">
              © 2024 YourResume AI. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;