import mongoose, { Document, Schema } from 'mongoose';

export interface IUserEvent extends Document {
  userId?: mongoose.Types.ObjectId;
  sessionId: string;
  eventType: 'page_view' | 'feature_use' | 'ai_generate' | 'ai_polish' | 'export' | 'register' | 'login';
  eventData: {
    page?: string;
    feature?: string;
    aiType?: string;
    exportFormat?: string;
    duration?: number;
    success?: boolean;
    errorMessage?: string;
    [key: string]: any;
  };
  userAgent?: string;
  ipAddress?: string;
  timestamp: Date;
}

const UserEventSchema = new Schema<IUserEvent>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  sessionId: {
    type: String,
    required: true,
    index: true
  },
  eventType: {
    type: String,
    required: true,
    enum: ['page_view', 'feature_use', 'ai_generate', 'ai_polish', 'export', 'register', 'login'],
    index: true
  },
  eventData: {
    type: Schema.Types.Mixed,
    required: true
  },
  userAgent: {
    type: String
  },
  ipAddress: {
    type: String
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: false // 我们使用自定义的 timestamp 字段
});

// 索引优化
UserEventSchema.index({ userId: 1, timestamp: -1 });
UserEventSchema.index({ eventType: 1, timestamp: -1 });
UserEventSchema.index({ sessionId: 1, timestamp: -1 });

// TTL 索引 - 90天后自动删除事件数据
UserEventSchema.index({ timestamp: 1 }, { expireAfterSeconds: 90 * 24 * 60 * 60 });

export const UserEvent = mongoose.model<IUserEvent>('UserEvent', UserEventSchema);