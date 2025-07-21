import api from './api';

// 生成会话ID
const generateSessionId = (): string => {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// 获取或创建会话ID
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = generateSessionId();
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

// 事件类型定义
export type EventType = 'page_view' | 'feature_use' | 'ai_generate' | 'ai_polish' | 'export' | 'register' | 'login';

// 事件数据接口
export interface EventData {
  page?: string;
  feature?: string;
  aiType?: string;
  exportFormat?: string;
  duration?: number;
  success?: boolean;
  errorMessage?: string;
  [key: string]: any;
}

// 分析服务类
class AnalyticsService {
  private sessionId: string;
  private eventQueue: Array<{ eventType: EventType; eventData: EventData }> = [];
  private isOnline: boolean = navigator.onLine;

  constructor() {
    this.sessionId = getSessionId();
    
    // 监听网络状态变化
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.flushEventQueue();
    });
    
    window.addEventListener('offline', () => {
      this.isOnline = false;
    });

    // 页面卸载时发送剩余事件
    window.addEventListener('beforeunload', () => {
      this.flushEventQueue(true);
    });
  }

  // 记录事件
  async trackEvent(eventType: EventType, eventData: EventData = {}): Promise<void> {
    const event = {
      eventType,
      eventData: {
        ...eventData,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        referrer: document.referrer
      }
    };

    if (this.isOnline) {
      try {
        await this.sendEvent(event);
      } catch (error) {
        console.warn('Failed to send analytics event:', error);
        this.eventQueue.push(event);
      }
    } else {
      this.eventQueue.push(event);
    }
  }

  // 发送单个事件
  private async sendEvent(event: { eventType: EventType; eventData: EventData }): Promise<void> {
    await api.post('/api/analytics/event', {
      sessionId: this.sessionId,
      eventType: event.eventType,
      eventData: event.eventData
    });
  }

  // 批量发送事件队列
  private async flushEventQueue(isSync: boolean = false): Promise<void> {
    if (this.eventQueue.length === 0) return;

    const events = [...this.eventQueue];
    this.eventQueue = [];

    try {
      if (isSync) {
        // 同步发送（页面卸载时）
        const data = JSON.stringify({
          sessionId: this.sessionId,
          events
        });
        
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/analytics/batch', data);
        }
      } else {
        // 异步发送
        for (const event of events) {
          await this.sendEvent(event);
        }
      }
    } catch (error) {
      console.warn('Failed to flush event queue:', error);
      // 重新加入队列
      this.eventQueue.unshift(...events);
    }
  }

  // 页面访问追踪
  trackPageView(page: string): void {
    this.trackEvent('page_view', { page });
  }

  // 功能使用追踪
  trackFeatureUse(feature: string, additionalData: EventData = {}): void {
    this.trackEvent('feature_use', { feature, ...additionalData });
  }

  // AI 功能追踪
  trackAIGenerate(aiType: string, success: boolean, duration?: number, errorMessage?: string): void {
    this.trackEvent('ai_generate', {
      aiType,
      success,
      duration,
      errorMessage
    });
  }

  // AI 润色追踪
  trackAIPolish(type: string, style: string, success: boolean, duration?: number): void {
    this.trackEvent('ai_polish', {
      aiType: type,
      style,
      success,
      duration
    });
  }

  // 导出追踪
  trackExport(format: string, success: boolean, duration?: number): void {
    this.trackEvent('export', {
      exportFormat: format,
      success,
      duration
    });
  }

  // 用户注册追踪
  trackRegister(success: boolean, errorMessage?: string): void {
    this.trackEvent('register', { success, errorMessage });
  }

  // 用户登录追踪
  trackLogin(success: boolean, errorMessage?: string): void {
    this.trackEvent('login', { success, errorMessage });
  }

  // 获取用户统计数据
  async getUserStats(): Promise<any> {
    try {
      const response = await api.get('/api/analytics/user-stats');
      return response.data.data;
    } catch (error) {
      console.error('Failed to get user stats:', error);
      return null;
    }
  }
}

// 创建全局实例
export const analytics = new AnalyticsService();

// React Hook for analytics
export const useAnalytics = () => {
  return {
    trackPageView: analytics.trackPageView.bind(analytics),
    trackFeatureUse: analytics.trackFeatureUse.bind(analytics),
    trackAIGenerate: analytics.trackAIGenerate.bind(analytics),
    trackAIPolish: analytics.trackAIPolish.bind(analytics),
    trackExport: analytics.trackExport.bind(analytics),
    trackRegister: analytics.trackRegister.bind(analytics),
    trackLogin: analytics.trackLogin.bind(analytics),
    getUserStats: analytics.getUserStats.bind(analytics)
  };
};