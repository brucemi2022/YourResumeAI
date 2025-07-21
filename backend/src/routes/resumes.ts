import express from 'express';
import { Resume } from '../models/Resume';
import { ApiResponse } from '@yourresume-ai/shared';
import { authMiddleware } from '../middleware/auth';

const router = express.Router();

// 应用认证中间件
router.use(authMiddleware);

// 获取用户所有简历
router.get('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumes = await Resume.find({ userId })
      .select('title templateId updatedAt createdAt aiOptimizations')
      .sort({ updatedAt: -1 });

    res.json({
      success: true,
      data: { resumes }
    } as ApiResponse);

  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      success: false,
      error: '获取简历列表失败'
    } as ApiResponse);
  }
});

// 创建新简历
router.post('/', async (req, res) => {
  try {
    const userId = req.user.userId;
    const { title, templateId = 'modern-1' } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: '请提供简历标题'
      } as ApiResponse);
    }

    // 创建默认简历结构
    const resume = new Resume({
      userId,
      title,
      templateId,
      personalInfo: {
        name: '',
        email: '',
        phone: '',
        location: ''
      },
      education: [],
      workExperience: [],
      projects: [],
      skills: [],
      certificates: []
    });

    await resume.save();

    res.status(201).json({
      success: true,
      data: { resume },
      message: '简历创建成功'
    } as ApiResponse);

  } catch (error) {
    console.error('Create resume error:', error);
    res.status(500).json({
      success: false,
      error: '创建简历失败'
    } as ApiResponse);
  }
});

// 获取单个简历详情
router.get('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumeId = req.params.id;

    const resume = await Resume.findOne({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        error: '简历不存在'
      } as ApiResponse);
    }

    res.json({
      success: true,
      data: { resume }
    } as ApiResponse);

  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      success: false,
      error: '获取简历失败'
    } as ApiResponse);
  }
});

// 更新简历
router.put('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumeId = req.params.id;
    const updateData = req.body;

    // 移除不应该被更新的字段
    delete updateData._id;
    delete updateData.userId;
    delete updateData.createdAt;

    const resume = await Resume.findOneAndUpdate(
      { _id: resumeId, userId },
      { ...updateData, updatedAt: new Date() },
      { new: true, runValidators: true }
    );

    if (!resume) {
      return res.status(404).json({
        success: false,
        error: '简历不存在'
      } as ApiResponse);
    }

    res.json({
      success: true,
      data: { resume },
      message: '简历更新成功'
    } as ApiResponse);

  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({
      success: false,
      error: '更新简历失败'
    } as ApiResponse);
  }
});

// 删除简历
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumeId = req.params.id;

    const resume = await Resume.findOneAndDelete({ _id: resumeId, userId });
    if (!resume) {
      return res.status(404).json({
        success: false,
        error: '简历不存在'
      } as ApiResponse);
    }

    res.json({
      success: true,
      message: '简历删除成功'
    } as ApiResponse);

  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      error: '删除简历失败'
    } as ApiResponse);
  }
});

// 复制简历
router.post('/:id/duplicate', async (req, res) => {
  try {
    const userId = req.user.userId;
    const resumeId = req.params.id;

    const originalResume = await Resume.findOne({ _id: resumeId, userId });
    if (!originalResume) {
      return res.status(404).json({
        success: false,
        error: '原简历不存在'
      } as ApiResponse);
    }

    // 创建副本
    const duplicatedResume = new Resume({
      ...originalResume.toObject(),
      _id: undefined,
      title: `${originalResume.title} - 副本`,
      createdAt: undefined,
      updatedAt: undefined
    });

    await duplicatedResume.save();

    res.status(201).json({
      success: true,
      data: { resume: duplicatedResume },
      message: '简历复制成功'
    } as ApiResponse);

  } catch (error) {
    console.error('Duplicate resume error:', error);
    res.status(500).json({
      success: false,
      error: '复制简历失败'
    } as ApiResponse);
  }
});

export default router;