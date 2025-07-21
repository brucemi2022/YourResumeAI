import express from 'express';
import puppeteer from 'puppeteer';
import { authMiddleware } from '../middleware/auth';
import { Resume } from '../models/Resume';
import { ApiResponse, ExportOptions } from '@yourresume-ai/shared';

const router = express.Router();
router.use(authMiddleware);

// PDF 导出
router.post('/pdf', async (req, res) => {
  let browser;
  
  try {
    const { resumeId, options }: { resumeId: string; options?: ExportOptions } = req.body;
    const userId = req.user.userId;

    if (!resumeId) {
      return res.status(400).json({
        success: false,
        error: '请提供简历ID'
      } as ApiResponse);
    }

    // 获取简历数据
    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        error: '简历不存在'
      } as ApiResponse);
    }

    // 生成 HTML 内容
    const htmlContent = generateResumeHTML(resume, options);

    // 启动 Puppeteer
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    
    // 设置页面内容
    await page.setContent(htmlContent, {
      waitUntil: 'networkidle0'
    });

    // 生成 PDF
    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: options?.customizations?.margins || {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm'
      }
    });

    // 设置响应头
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${resume.title}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);

    // 发送 PDF
    res.send(pdfBuffer);

  } catch (error) {
    console.error('PDF export error:', error);
    res.status(500).json({
      success: false,
      error: 'PDF 导出失败，请稍后重试'
    } as ApiResponse);
  } finally {
    if (browser) {
      await browser.close();
    }
  }
});

// 生成简历 HTML 内容
function generateResumeHTML(resume: any, options?: ExportOptions): string {
  const primaryColor = options?.customizations?.colors?.primary || '#2563eb';
  const secondaryColor = options?.customizations?.colors?.secondary || '#64748b';
  const fontSize = options?.customizations?.fontSize || 14;

  return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${resume.title}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif;
            font-size: ${fontSize}px;
            line-height: 1.6;
            color: #333;
            background: white;
        }
        
        .resume-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 40px;
        }
        
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid ${primaryColor};
            padding-bottom: 20px;
        }
        
        .name {
            font-size: 28px;
            font-weight: bold;
            color: ${primaryColor};
            margin-bottom: 10px;
        }
        
        .contact-info {
            display: flex;
            justify-content: center;
            flex-wrap: wrap;
            gap: 20px;
            color: ${secondaryColor};
        }
        
        .section {
            margin-bottom: 25px;
        }
        
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: ${primaryColor};
            margin-bottom: 15px;
            border-left: 4px solid ${primaryColor};
            padding-left: 10px;
        }
        
        .summary {
            background: #f8fafc;
            padding: 15px;
            border-radius: 5px;
            margin-bottom: 20px;
        }
        
        .experience-item, .education-item, .project-item {
            margin-bottom: 20px;
            padding-bottom: 15px;
            border-bottom: 1px solid #e2e8f0;
        }
        
        .experience-item:last-child,
        .education-item:last-child,
        .project-item:last-child {
            border-bottom: none;
        }
        
        .item-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 8px;
        }
        
        .item-title {
            font-weight: bold;
            color: #1e293b;
        }
        
        .item-company {
            color: ${primaryColor};
            font-weight: 500;
        }
        
        .item-date {
            color: ${secondaryColor};
            font-size: 12px;
        }
        
        .item-description {
            margin-top: 8px;
        }
        
        .item-description ul {
            padding-left: 20px;
        }
        
        .item-description li {
            margin-bottom: 5px;
        }
        
        .skills-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }
        
        .skill-category {
            background: #f1f5f9;
            padding: 12px;
            border-radius: 5px;
        }
        
        .skill-category-title {
            font-weight: bold;
            color: ${primaryColor};
            margin-bottom: 8px;
        }
        
        .skill-items {
            display: flex;
            flex-wrap: wrap;
            gap: 5px;
        }
        
        .skill-item {
            background: white;
            padding: 4px 8px;
            border-radius: 3px;
            font-size: 12px;
            border: 1px solid #e2e8f0;
        }
        
        @media print {
            body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
            }
            
            .resume-container {
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="resume-container">
        <!-- 个人信息头部 -->
        <div class="header">
            <div class="name">${resume.personalInfo.name}</div>
            <div class="contact-info">
                <span>${resume.personalInfo.email}</span>
                <span>${resume.personalInfo.phone}</span>
                <span>${resume.personalInfo.location}</span>
                ${resume.personalInfo.linkedIn ? `<span>${resume.personalInfo.linkedIn}</span>` : ''}
                ${resume.personalInfo.github ? `<span>${resume.personalInfo.github}</span>` : ''}
            </div>
        </div>

        <!-- 个人总结 -->
        ${resume.personalInfo.summary ? `
        <div class="section">
            <div class="section-title">个人总结</div>
            <div class="summary">${resume.personalInfo.summary}</div>
        </div>
        ` : ''}

        <!-- 工作经历 -->
        ${resume.workExperience.length > 0 ? `
        <div class="section">
            <div class="section-title">工作经历</div>
            ${resume.workExperience.map((exp: any) => `
            <div class="experience-item">
                <div class="item-header">
                    <div>
                        <div class="item-title">${exp.position}</div>
                        <div class="item-company">${exp.company} · ${exp.location}</div>
                    </div>
                    <div class="item-date">${exp.startDate} - ${exp.current ? '至今' : exp.endDate}</div>
                </div>
                ${exp.description.length > 0 ? `
                <div class="item-description">
                    <ul>
                        ${exp.description.map((desc: string) => `<li>${desc}</li>`).join('')}
                    </ul>
                </div>
                ` : ''}
            </div>
            `).join('')}
        </div>
        ` : ''}

        <!-- 项目经历 -->
        ${resume.projects.length > 0 ? `
        <div class="section">
            <div class="section-title">项目经历</div>
            ${resume.projects.map((project: any) => `
            <div class="project-item">
                <div class="item-header">
                    <div>
                        <div class="item-title">${project.name}</div>
                        <div style="color: ${secondaryColor}; font-size: 12px;">
                            ${project.technologies.join(' · ')}
                        </div>
                    </div>
                    <div class="item-date">${project.startDate} - ${project.endDate}</div>
                </div>
                <div class="item-description">
                    <p>${project.description}</p>
                    ${project.highlights.length > 0 ? `
                    <ul>
                        ${project.highlights.map((highlight: string) => `<li>${highlight}</li>`).join('')}
                    </ul>
                    ` : ''}
                </div>
            </div>
            `).join('')}
        </div>
        ` : ''}

        <!-- 教育背景 -->
        ${resume.education.length > 0 ? `
        <div class="section">
            <div class="section-title">教育背景</div>
            ${resume.education.map((edu: any) => `
            <div class="education-item">
                <div class="item-header">
                    <div>
                        <div class="item-title">${edu.degree} · ${edu.major}</div>
                        <div class="item-company">${edu.school}</div>
                    </div>
                    <div class="item-date">${edu.startDate} - ${edu.endDate}</div>
                </div>
                ${edu.gpa ? `<div style="color: ${secondaryColor};">GPA: ${edu.gpa}</div>` : ''}
            </div>
            `).join('')}
        </div>
        ` : ''}

        <!-- 技能 -->
        ${resume.skills.length > 0 ? `
        <div class="section">
            <div class="section-title">专业技能</div>
            <div class="skills-grid">
                ${resume.skills.map((skill: any) => `
                <div class="skill-category">
                    <div class="skill-category-title">${skill.category}</div>
                    <div class="skill-items">
                        ${skill.items.map((item: string) => `<span class="skill-item">${item}</span>`).join('')}
                    </div>
                </div>
                `).join('')}
            </div>
        </div>
        ` : ''}

        <!-- 证书 -->
        ${resume.certificates.length > 0 ? `
        <div class="section">
            <div class="section-title">证书资质</div>
            ${resume.certificates.map((cert: any) => `
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                <span><strong>${cert.name}</strong> - ${cert.issuer}</span>
                <span style="color: ${secondaryColor};">${cert.date}</span>
            </div>
            `).join('')}
        </div>
        ` : ''}
    </div>
</body>
</html>
  `;
}

export default router;