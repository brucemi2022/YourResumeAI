import express from 'express';
import { UserEvent } from '../models/UserEvent';
import { authMiddleware } from '../middleware/auth';
import { ApiResponse } from '@yourresume-ai/shared';

const router = express.Router();

// 记录用户事件（无需认证，支持匿名用户）
router.post('/event', async (req, res) => {
  try {
    const { eventType, eventData, sessionId } = req.body;
    
    if (!eventType || !eventData || !sessionId) {
      return res.status(400).json({
        success: false,
        error: '缺少必要参数'
      } as ApiResponse);
    }

    // 从请求头获取用户信息
    const userAgent = req.headers['user-agent'];
    const ipAddress = req.ip || req.connection.remoteAddress;
    
    // 如果有认证信息，提取用户ID
    let userId = null;
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
        userId = decoded.userId;
      } catch (error) {
        // 忽略认证错误，允许匿名事件记录
      }
    }

    const userEvent = new UserEvent({
      userId,
      sessionId,
      eventType,
      eventData,
      userAgent,
      ipAddress
    });

    await userEvent.save();

    res.json({
      success: true,
      message: '事件记录成功'
    } as ApiResponse);

  } catch (error) {
    console.error('Event tracking error:', error);
    res.status(500).json({
      success: false,
      error: '事件记录失败'
    } as ApiResponse);
  }
});

// 获取分析数据（需要管理员权限）
router.get('/dashboard', authMiddleware, async (req, res) => {
  try {
    const { startDate, endDate, eventType } = req.query;
    
    // 构建查询条件
    const query: any = {};
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate as string);
      if (endDate) query.timestamp.$lte = new Date(endDate as string);
    }
    
    if (eventType) {
      query.eventType = eventType;
    }

    // 获取基础统计数据
    const totalEvents = await UserEvent.countDocuments(query);
    
    // 按事件类型统计
    const eventTypeStats = await UserEvent.aggregate([
      { $match: query },
      { $group: { _id: '$eventType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // 按日期统计（最近30天）
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const dailyStats = await UserEvent.aggregate([
      { 
        $match: { 
          timestamp: { $gte: thirtyDaysAgo },
          ...query 
        } 
      },
      {
        $group: {
          _id: {
            year: { $year: '$timestamp' },
            month: { $month: '$timestamp' },
            day: { $dayOfMonth: '$timestamp' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } }
    ]);

    // AI 功能使用统计
    const aiStats = await UserEvent.aggregate([
      { 
        $match: { 
          eventType: { $in: ['ai_generate', 'ai_polish'] },
          ...query 
        } 
      },
      {
        $group: {
          _id: '$eventData.aiType',
          count: { $sum: 1 },
          successCount: {
            $sum: { $cond: [{ $eq: ['$eventData.success', true] }, 1, 0] }
          }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // 用户活跃度统计
    const activeUsers = await UserEvent.aggregate([
      { 
        $match: { 
          userId: { $exists: true },
          timestamp: { $gte: thirtyDaysAgo },
          ...query 
        } 
      },
      { $group: { _id: '$userId' } },
      { $count: 'activeUsers' }
    ]);

    res.json({
      success: true,
      data: {
        totalEvents,
        eventTypeStats,
        dailyStats,
        aiStats,
        activeUsers: activeUsers[0]?.activeUsers || 0
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Analytics dashboard error:', error);
    res.status(500).json({
      success: false,
      error: '获取分析数据失败'
    } as ApiResponse);
  }
});

// 获取用户个人使用统计
router.get('/user-stats', authMiddleware, async (req, res) => {
  try {
    const userId = req.user.userId;
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // 用户总体统计
    const totalEvents = await UserEvent.countDocuments({ userId });
    
    // AI 功能使用统计
    const aiUsage = await UserEvent.aggregate([
      { 
        $match: { 
          userId: userId,
          eventType: { $in: ['ai_generate', 'ai_polish'] },
          timestamp: { $gte: thirtyDaysAgo }
        } 
      },
      {
        $group: {
          _id: '$eventType',
          count: { $sum: 1 }
        }
      }
    ]);

    // 导出统计
    const exportStats = await UserEvent.aggregate([
      { 
        $match: { 
          userId: userId,
          eventType: 'export',
          timestamp: { $gte: thirtyDaysAgo }
        } 
      },
      {
        $group: {
          _id: '$eventData.exportFormat',
          count: { $sum: 1 }
        }
      }
    ]);

    // 最近活动
    const recentActivity = await UserEvent.find({ userId })
      .sort({ timestamp: -1 })
      .limit(10)
      .select('eventType eventData timestamp');

    res.json({
      success: true,
      data: {
        totalEvents,
        aiUsage,
        exportStats,
        recentActivity
      }
    } as ApiResponse);

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      success: false,
      error: '获取用户统计失败'
    } as ApiResponse);
  }
});

export default router;