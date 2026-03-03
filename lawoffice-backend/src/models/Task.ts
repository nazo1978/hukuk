import mongoose, { Schema, Document } from 'mongoose';

// Task Types
export enum TaskType {
  GENERAL = 'general', // Genel görev
  CASE_RELATED = 'case_related', // Dava ile ilgili
  EXECUTION_RELATED = 'execution_related', // İcra ile ilgili
  CONSULTATION_RELATED = 'consultation_related', // Danışmanlık ile ilgili
  NOTIFICATION = 'notification', // Tebligat ile ilgili
  HEARING = 'hearing', // Duruşma ile ilgili
  DOCUMENT_PREPARATION = 'document_preparation', // Belge hazırlama
  CLIENT_MEETING = 'client_meeting', // Müvekkil görüşmesi
  COURT_ATTENDANCE = 'court_attendance', // Mahkeme katılımı
  RESEARCH = 'research', // Araştırma
  DEADLINE_TRACKING = 'deadline_tracking', // Süre takibi
  PAYMENT_TRACKING = 'payment_tracking', // Ödeme takibi
  REMINDER = 'reminder' // Hatırlatma
}

// Task Status
export enum TaskStatus {
  PENDING = 'pending', // Bekliyor
  IN_PROGRESS = 'in_progress', // Devam ediyor
  COMPLETED = 'completed', // Tamamlandı
  CANCELLED = 'cancelled', // İptal edildi
  OVERDUE = 'overdue', // Süresi geçmiş
  ON_HOLD = 'on_hold' // Beklemede
}

// Task Priority
export enum TaskPriority {
  LOW = 'low', // Düşük
  MEDIUM = 'medium', // Orta
  HIGH = 'high', // Yüksek
  URGENT = 'urgent', // Acil
  CRITICAL = 'critical' // Kritik
}

// Recurrence Pattern
export enum RecurrencePattern {
  NONE = 'none', // Tekrar yok
  DAILY = 'daily', // Günlük
  WEEKLY = 'weekly', // Haftalık
  MONTHLY = 'monthly', // Aylık
  YEARLY = 'yearly' // Yıllık
}

// Subtask Interface
interface ISubtask {
  title: string;
  description?: string;
  isCompleted: boolean;
  completedAt?: Date;
  completedBy?: mongoose.Types.ObjectId;
  dueDate?: Date;
  priority: TaskPriority;
}

// Reminder Interface
interface IReminder {
  reminderDate: Date;
  reminderType: 'email' | 'notification' | 'sms' | 'whatsapp';
  isActive: boolean;
  isSent: boolean;
  sentAt?: Date;
  message?: string;
  recipients: mongoose.Types.ObjectId[];
}

// Time Tracking Interface
interface ITimeTracking {
  startTime?: Date;
  endTime?: Date;
  totalMinutes: number; // Toplam çalışma süresi (dakika)
  billableMinutes: number; // Faturalanabilir süre
  description?: string;
  loggedBy: mongoose.Types.ObjectId;
  loggedAt: Date;
}

// Approval Process Interface
interface IApprovalProcess {
  isRequired: boolean;
  approver: mongoose.Types.ObjectId;
  status: 'pending' | 'approved' | 'rejected';
  approvalDate?: Date;
  approvalNotes?: string;
  requestedAt: Date;
}

// Task Comment Interface
interface ITaskComment {
  author: mongoose.Types.ObjectId;
  content: string;
  createdAt: Date;
  editedAt?: Date;
  isPrivate: boolean; // Sadece görevli kişiler görebilir
  attachments?: string[]; // Dosya eklentileri
}

// Task Document Interface
export interface ITask extends Document {
  // Basic Information
  title: string;
  description?: string;
  taskType: TaskType;
  
  // Assignment Information
  assignedTo: mongoose.Types.ObjectId[]; // Görevli kişiler (birden fazla olabilir)
  assignedBy: mongoose.Types.ObjectId; // Görevi veren
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Timing
  dueDate?: Date; // Hedef tarih
  startDate?: Date; // Başlangıç tarihi
  completedAt?: Date; // Tamamlanma tarihi
  estimatedDuration?: number; // Tahmini süre (dakika)
  
  // Status and Priority
  status: TaskStatus;
  priority: TaskPriority;
  
  // Progress Tracking
  progress: number; // 0-100 arası yüzde
  subtasks: ISubtask[];
  
  // Recurrence
  recurrence: {
    pattern: RecurrencePattern;
    interval: number; // Her X gün/hafta/ay/yıl
    endDate?: Date; // Tekrarın bitiş tarihi
    occurrences?: number; // Kaç kez tekrar edeceği
    nextOccurrence?: Date; // Sonraki tekrar tarihi
  };
  
  // Reminders
  reminders: IReminder[];
  
  // Time Tracking
  timeTracking: ITimeTracking[];
  totalTimeSpent: number; // Toplam harcanan süre (dakika)
  
  // Approval Process
  approvalProcess?: IApprovalProcess;
  
  // Dependencies
  dependencies: {
    taskId: mongoose.Types.ObjectId;
    dependencyType: 'blocks' | 'blocked_by' | 'related_to';
  }[];
  
  // Location Information
  location?: {
    name: string; // Mahkeme, büro, vs.
    address?: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  
  // Attachments and Documents
  attachments: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: number;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
  }[];
  
  // Communication
  comments: ITaskComment[];
  
  // Notification Settings
  notificationSettings: {
    emailReminders: boolean;
    smsReminders: boolean;
    whatsappReminders: boolean;
    reminderIntervals: number[]; // Kaç gün/saat önceden hatırlatılacak
  };
  
  // Categories and Tags
  category?: string; // Kategori
  tags: string[]; // Etiketler
  
  // Billing Information
  billing: {
    isBillable: boolean;
    hourlyRate?: number;
    estimatedCost?: number;
    actualCost?: number;
    currency: string;
  };
  
  // Checklist
  checklist: {
    item: string;
    isCompleted: boolean;
    completedAt?: Date;
    completedBy?: mongoose.Types.ObjectId;
  }[];
  
  // Quality Control
  qualityControl: {
    isReviewRequired: boolean;
    reviewer?: mongoose.Types.ObjectId;
    reviewStatus?: 'pending' | 'approved' | 'needs_revision';
    reviewNotes?: string;
    reviewedAt?: Date;
  };
  
  // External Links
  externalLinks: {
    title: string;
    url: string;
    description?: string;
  }[];
  
  // Archive Information
  isArchived: boolean;
  archivedAt?: Date;
  archivedBy?: mongoose.Types.ObjectId;
  archiveReason?: string;
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Performance Metrics
  metrics: {
    viewCount: number; // Kaç kez görüntülendi
    editCount: number; // Kaç kez düzenlendi
    lastViewedAt?: Date;
    lastEditedAt?: Date;
  };
}

const TaskSchema = new Schema<ITask>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
    index: true
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: 5000
  },
  
  taskType: {
    type: String,
    enum: Object.values(TaskType),
    required: true,
    index: true
  },
  
  assignedTo: [{
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  }],
  
  assignedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  relatedFile: {
    fileType: {
      type: String,
      enum: ['case', 'execution', 'consultation']
    },
    fileId: {
      type: Schema.Types.ObjectId
    },
    fileName: String
  },
  
  relatedClient: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    index: true
  },
  
  dueDate: {
    type: Date,
    index: true
  },
  
  startDate: {
    type: Date,
    index: true
  },
  
  completedAt: Date,
  
  estimatedDuration: {
    type: Number,
    min: 0
  },
  
  status: {
    type: String,
    enum: Object.values(TaskStatus),
    default: TaskStatus.PENDING,
    required: true,
    index: true
  },
  
  priority: {
    type: String,
    enum: Object.values(TaskPriority),
    default: TaskPriority.MEDIUM,
    required: true,
    index: true
  },
  
  progress: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  subtasks: [{
    title: { type: String, required: true },
    description: String,
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    completedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    dueDate: Date,
    priority: {
      type: String,
      enum: Object.values(TaskPriority),
      default: TaskPriority.MEDIUM
    }
  }],
  
  recurrence: {
    pattern: {
      type: String,
      enum: Object.values(RecurrencePattern),
      default: RecurrencePattern.NONE
    },
    interval: { type: Number, default: 1 },
    endDate: Date,
    occurrences: Number,
    nextOccurrence: Date
  },
  
  reminders: [{
    reminderDate: { type: Date, required: true },
    reminderType: {
      type: String,
      enum: ['email', 'notification', 'sms', 'whatsapp'],
      required: true
    },
    isActive: { type: Boolean, default: true },
    isSent: { type: Boolean, default: false },
    sentAt: Date,
    message: String,
    recipients: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }]
  }],
  
  timeTracking: [{
    startTime: Date,
    endTime: Date,
    totalMinutes: { type: Number, required: true },
    billableMinutes: { type: Number, default: 0 },
    description: String,
    loggedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    loggedAt: { type: Date, default: Date.now }
  }],
  
  totalTimeSpent: { type: Number, default: 0 },
  
  approvalProcess: {
    isRequired: { type: Boolean, default: false },
    approver: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected']
    },
    approvalDate: Date,
    approvalNotes: String,
    requestedAt: Date
  },
  
  dependencies: [{
    taskId: {
      type: Schema.Types.ObjectId,
      ref: 'Task',
      required: true
    },
    dependencyType: {
      type: String,
      enum: ['blocks', 'blocked_by', 'related_to'],
      required: true
    }
  }],
  
  location: {
    name: String,
    address: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  attachments: [{
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  comments: [{
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    editedAt: Date,
    isPrivate: { type: Boolean, default: false },
    attachments: [String]
  }],
  
  notificationSettings: {
    emailReminders: { type: Boolean, default: true },
    smsReminders: { type: Boolean, default: false },
    whatsappReminders: { type: Boolean, default: false },
    reminderIntervals: [Number] // dakika olarak
  },
  
  category: {
    type: String,
    trim: true,
    index: true
  },
  
  tags: [{
    type: String,
    trim: true,
    index: true
  }],
  
  billing: {
    isBillable: { type: Boolean, default: false },
    hourlyRate: Number,
    estimatedCost: Number,
    actualCost: Number,
    currency: { type: String, default: 'TRY' }
  },
  
  checklist: [{
    item: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    completedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  
  qualityControl: {
    isReviewRequired: { type: Boolean, default: false },
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    reviewStatus: {
      type: String,
      enum: ['pending', 'approved', 'needs_revision']
    },
    reviewNotes: String,
    reviewedAt: Date
  },
  
  externalLinks: [{
    title: { type: String, required: true },
    url: { type: String, required: true },
    description: String
  }],
  
  isArchived: {
    type: Boolean,
    default: false,
    index: true
  },
  
  archivedAt: Date,
  archivedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  archiveReason: String,
  
  createdBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  lastModifiedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  metrics: {
    viewCount: { type: Number, default: 0 },
    editCount: { type: Number, default: 0 },
    lastViewedAt: Date,
    lastEditedAt: Date
  }

}, {
  timestamps: true,
  collection: 'tasks'
});

// Compound indexes for efficient queries
TaskSchema.index({ assignedTo: 1, status: 1 });
TaskSchema.index({ dueDate: 1, status: 1 });
TaskSchema.index({ priority: 1, status: 1 });
TaskSchema.index({ taskType: 1, status: 1 });
TaskSchema.index({ createdAt: -1 });
TaskSchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });
TaskSchema.index({ relatedClient: 1 });
TaskSchema.index({ tags: 1 });
TaskSchema.index({ category: 1 });

// Pre-save middleware to update total time spent
TaskSchema.pre('save', function(next) {
  if (this.timeTracking && this.timeTracking.length > 0) {
    this.totalTimeSpent = this.timeTracking.reduce((total, entry) => total + entry.totalMinutes, 0);
  }
  
  // Auto-update status based on progress
  if (this.progress === 100 && this.status !== TaskStatus.COMPLETED) {
    this.status = TaskStatus.COMPLETED;
    this.completedAt = new Date();
  }
  
  // Check if task is overdue
  if (this.dueDate && new Date() > this.dueDate && this.status === TaskStatus.PENDING) {
    this.status = TaskStatus.OVERDUE;
  }
  
  next();
});

// Virtual for remaining time
TaskSchema.virtual('remainingTime').get(function() {
  if (!this.dueDate) return null;
  
  const now = new Date();
  const due = new Date(this.dueDate);
  const diff = due.getTime() - now.getTime();
  
  if (diff <= 0) return { isOverdue: true, message: 'Overdue' };
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  
  return {
    isOverdue: false,
    days,
    hours,
    message: `${days} gün ${hours} saat kaldı`
  };
});

// Virtual for completion percentage
TaskSchema.virtual('completionPercentage').get(function() {
  if (this.subtasks.length === 0) return this.progress;
  
  const completedSubtasks = this.subtasks.filter(subtask => subtask.isCompleted).length;
  const subtaskProgress = (completedSubtasks / this.subtasks.length) * 100;
  
  return Math.max(this.progress, subtaskProgress);
});

// Static method to find overdue tasks
TaskSchema.statics.findOverdue = function() {
  return this.find({
    dueDate: { $lt: new Date() },
    status: { $in: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] },
    isArchived: false
  });
};

// Static method to find tasks due soon
TaskSchema.statics.findDueSoon = function(hours = 24) {
  const now = new Date();
  const soon = new Date(now.getTime() + (hours * 60 * 60 * 1000));
  
  return this.find({
    dueDate: { $gte: now, $lte: soon },
    status: { $in: [TaskStatus.PENDING, TaskStatus.IN_PROGRESS] },
    isArchived: false
  });
};

export const Task = mongoose.model<ITask>('Task', TaskSchema);