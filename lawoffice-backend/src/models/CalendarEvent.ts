import mongoose, { Schema, Document } from 'mongoose';

// Event Types
export enum EventType {
  HEARING = 'hearing', // Duruşma
  CLIENT_MEETING = 'client_meeting', // Müvekkil görüşmesi
  COURT_ATTENDANCE = 'court_attendance', // Mahkeme katılımı
  DEADLINE = 'deadline', // Süre sonu
  TASK_DEADLINE = 'task_deadline', // Görev süresi
  NOTIFICATION_DEADLINE = 'notification_deadline', // Tebligat süresi
  EXECUTION_HEARING = 'execution_hearing', // İcra duruşması
  EXPERTISE_MEETING = 'expertise_meeting', // Bilirkişi toplantısı
  SETTLEMENT_MEETING = 'settlement_meeting', // Uzlaşma toplantısı
  CONSULTATION = 'consultation', // Danışmanlık görüşmesi
  COURT_INSPECTION = 'court_inspection', // Keşif
  AUCTION = 'auction', // Müzayede
  APPOINTMENT = 'appointment', // Randevu
  CONFERENCE = 'conference', // Konferans
  TRAINING = 'training', // Eğitim
  HOLIDAY = 'holiday', // Tatil
  PERSONAL = 'personal', // Kişisel
  REMINDER = 'reminder', // Hatırlatma
  MEETING = 'meeting' // Toplantı
}

// Event Status
export enum EventStatus {
  SCHEDULED = 'scheduled', // Planlandı
  CONFIRMED = 'confirmed', // Onaylandı
  IN_PROGRESS = 'in_progress', // Devam ediyor
  COMPLETED = 'completed', // Tamamlandı
  CANCELLED = 'cancelled', // İptal edildi
  POSTPONED = 'postponed', // Ertelendi
  NO_SHOW = 'no_show' // Gelmedi
}

// Event Priority
export enum EventPriority {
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

// Reminder Type
export enum ReminderType {
  EMAIL = 'email', // E-posta
  SMS = 'sms', // SMS
  WHATSAPP = 'whatsapp', // WhatsApp
  PUSH = 'push', // Push bildirimi
  POPUP = 'popup' // Popup bildirimi
}

// Participant Interface
interface IParticipant {
  user: mongoose.Types.ObjectId;
  role: 'organizer' | 'required' | 'optional' | 'informational';
  status: 'pending' | 'accepted' | 'declined' | 'tentative';
  responseDate?: Date;
  notes?: string;
  remindersSent: number;
  lastReminderSent?: Date;
}

// Location Interface
interface ILocation {
  name: string; // Mahkeme, büro, vs.
  address?: string;
  courtRoom?: string; // Duruşma salonu
  floor?: string;
  building?: string;
  city: string;
  district?: string;
  postalCode?: string;
  country: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  contactInfo?: {
    phone?: string;
    email?: string;
  };
}

// Reminder Interface
interface IReminder {
  type: ReminderType;
  timing: number; // Kaç dakika önce
  isActive: boolean;
  isSent: boolean;
  sentAt?: Date;
  recipients: mongoose.Types.ObjectId[];
  customMessage?: string;
}

// Attachment Interface
interface IAttachment {
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  description?: string;
}

// Calendar Event Interface
export interface ICalendarEvent extends Document {
  // Basic Information
  title: string;
  description?: string;
  eventType: EventType;
  
  // Timing
  startDate: Date;
  endDate: Date;
  isAllDay: boolean;
  timezone: string;
  
  // Recurrence
  recurrence: {
    pattern: RecurrencePattern;
    interval: number; // Her X gün/hafta/ay/yıl
    endDate?: Date;
    occurrences?: number;
    daysOfWeek?: number[]; // 0=Pazar, 1=Pazartesi, etc.
    dayOfMonth?: number; // Ayın kaçıncı günü
    weekOfMonth?: number; // Ayın kaçıncı haftası
    monthOfYear?: number; // Yılın kaçıncı ayı
    exceptions: Date[]; // İstisna tarihler
    nextOccurrence?: Date;
  };
  
  // People
  organizer: mongoose.Types.ObjectId;
  participants: IParticipant[];
  
  // Location
  location?: ILocation;
  isOnline: boolean;
  onlineInfo?: {
    platform: 'zoom' | 'teams' | 'google-meet' | 'other';
    meetingId?: string;
    meetingLink?: string;
    password?: string;
    dialInNumbers?: string[];
  };
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation' | 'task';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Legal Specifics
  courtInfo?: {
    courtName: string;
    courtType: string;
    judgeNumber?: string;
    judgeName?: string;
    docketNumber?: string;
    caseNumber?: string;
  };
  
  // Status and Priority
  status: EventStatus;
  priority: EventPriority;
  
  // Reminders and Notifications
  reminders: IReminder[];
  
  // Documentation
  attachments: IAttachment[];
  notes: string;
  
  // Preparation
  preparation: {
    documentsNeeded: string[];
    tasksToComplete: string[];
    peopleToContact: string[];
    deadline?: Date;
    isCompleted: boolean;
    completedBy?: mongoose.Types.ObjectId;
    completedAt?: Date;
  };
  
  // Follow-up
  followUp: {
    isRequired: boolean;
    dueDate?: Date;
    assignedTo?: mongoose.Types.ObjectId;
    tasks: string[];
    notes?: string;
    isCompleted: boolean;
    completedAt?: Date;
  };
  
  // Cost and Billing
  billing: {
    isBillable: boolean;
    estimatedDuration?: number; // dakika
    actualDuration?: number; // dakika
    hourlyRate?: number;
    estimatedCost?: number;
    actualCost?: number;
    currency: string;
    expenseCategories: string[];
  };
  
  // Access Control
  visibility: 'public' | 'private' | 'confidential';
  allowedRoles: string[];
  allowedUsers: mongoose.Types.ObjectId[];
  
  // Integration
  syncedCalendars: {
    calendarType: 'google' | 'outlook' | 'apple' | 'uyap';
    externalId?: string;
    lastSyncAt?: Date;
    syncStatus: 'synced' | 'pending' | 'error';
    syncError?: string;
  }[];
  
  // Workflow
  workflow: {
    step: number;
    action: string;
    responsible: mongoose.Types.ObjectId;
    dueDate?: Date;
    isCompleted: boolean;
    completedAt?: Date;
    notes?: string;
  }[];
  
  // Quality Control
  checklist: {
    item: string;
    isCompleted: boolean;
    completedBy?: mongoose.Types.ObjectId;
    completedAt?: Date;
    notes?: string;
  }[];
  
  // History and Changes
  changeHistory: {
    changedBy: mongoose.Types.ObjectId;
    changedAt: Date;
    changes: Map<string, { from: any; to: any }>;
    reason?: string;
  }[];
  
  // Weather (for outdoor events)
  weatherInfo?: {
    temperature?: number;
    condition?: string;
    forecast?: string;
    lastUpdated?: Date;
  };
  
  // Tags and Categories
  tags: string[];
  category?: string;
  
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
    viewCount: number;
    editCount: number;
    attendanceRate?: number; // Katılım oranı
    punctualityRate?: number; // Dakiklik oranı
    lastViewedAt?: Date;
    lastEditedAt?: Date;
  };
}

const CalendarEventSchema = new Schema<ICalendarEvent>({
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
  
  eventType: {
    type: String,
    enum: Object.values(EventType),
    required: true,
    index: true
  },
  
  startDate: {
    type: Date,
    required: true,
    index: true
  },
  
  endDate: {
    type: Date,
    required: true,
    index: true
  },
  
  isAllDay: {
    type: Boolean,
    default: false
  },
  
  timezone: {
    type: String,
    default: 'Europe/Istanbul'
  },
  
  recurrence: {
    pattern: {
      type: String,
      enum: Object.values(RecurrencePattern),
      default: RecurrencePattern.NONE
    },
    interval: { type: Number, default: 1 },
    endDate: Date,
    occurrences: Number,
    daysOfWeek: [Number],
    dayOfMonth: Number,
    weekOfMonth: Number,
    monthOfYear: Number,
    exceptions: [Date],
    nextOccurrence: Date
  },
  
  organizer: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  participants: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['organizer', 'required', 'optional', 'informational'],
      default: 'required'
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'tentative'],
      default: 'pending'
    },
    responseDate: Date,
    notes: String,
    remindersSent: { type: Number, default: 0 },
    lastReminderSent: Date
  }],
  
  location: {
    name: { type: String, required: true },
    address: String,
    courtRoom: String,
    floor: String,
    building: String,
    city: { type: String, required: true },
    district: String,
    postalCode: String,
    country: { type: String, default: 'Türkiye' },
    coordinates: {
      latitude: Number,
      longitude: Number
    },
    contactInfo: {
      phone: String,
      email: String
    }
  },
  
  isOnline: {
    type: Boolean,
    default: false
  },
  
  onlineInfo: {
    platform: {
      type: String,
      enum: ['zoom', 'teams', 'google-meet', 'other']
    },
    meetingId: String,
    meetingLink: String,
    password: String,
    dialInNumbers: [String]
  },
  
  relatedFile: {
    fileType: {
      type: String,
      enum: ['case', 'execution', 'consultation', 'task']
    },
    fileId: Schema.Types.ObjectId,
    fileName: String
  },
  
  relatedClient: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    index: true
  },
  
  courtInfo: {
    courtName: String,
    courtType: String,
    judgeNumber: String,
    judgeName: String,
    docketNumber: String,
    caseNumber: String
  },
  
  status: {
    type: String,
    enum: Object.values(EventStatus),
    default: EventStatus.SCHEDULED,
    index: true
  },
  
  priority: {
    type: String,
    enum: Object.values(EventPriority),
    default: EventPriority.MEDIUM,
    index: true
  },
  
  reminders: [{
    type: {
      type: String,
      enum: Object.values(ReminderType),
      required: true
    },
    timing: { type: Number, required: true }, // dakika olarak
    isActive: { type: Boolean, default: true },
    isSent: { type: Boolean, default: false },
    sentAt: Date,
    recipients: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    customMessage: String
  }],
  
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
    uploadedAt: { type: Date, default: Date.now },
    description: String
  }],
  
  notes: {
    type: String,
    default: ''
  },
  
  preparation: {
    documentsNeeded: [String],
    tasksToComplete: [String],
    peopleToContact: [String],
    deadline: Date,
    isCompleted: { type: Boolean, default: false },
    completedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    completedAt: Date
  },
  
  followUp: {
    isRequired: { type: Boolean, default: false },
    dueDate: Date,
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    tasks: [String],
    notes: String,
    isCompleted: { type: Boolean, default: false },
    completedAt: Date
  },
  
  billing: {
    isBillable: { type: Boolean, default: false },
    estimatedDuration: Number,
    actualDuration: Number,
    hourlyRate: Number,
    estimatedCost: Number,
    actualCost: Number,
    currency: { type: String, default: 'TRY' },
    expenseCategories: [String]
  },
  
  visibility: {
    type: String,
    enum: ['public', 'private', 'confidential'],
    default: 'public'
  },
  
  allowedRoles: [{
    type: String,
    enum: ['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'intern']
  }],
  
  allowedUsers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  syncedCalendars: [{
    calendarType: {
      type: String,
      enum: ['google', 'outlook', 'apple', 'uyap'],
      required: true
    },
    externalId: String,
    lastSyncAt: Date,
    syncStatus: {
      type: String,
      enum: ['synced', 'pending', 'error'],
      default: 'pending'
    },
    syncError: String
  }],
  
  workflow: [{
    step: { type: Number, required: true },
    action: { type: String, required: true },
    responsible: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    dueDate: Date,
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    notes: String
  }],
  
  checklist: [{
    item: { type: String, required: true },
    isCompleted: { type: Boolean, default: false },
    completedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    completedAt: Date,
    notes: String
  }],
  
  changeHistory: [{
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changedAt: { type: Date, default: Date.now },
    changes: {
      type: Map,
      of: Schema.Types.Mixed
    },
    reason: String
  }],
  
  weatherInfo: {
    temperature: Number,
    condition: String,
    forecast: String,
    lastUpdated: Date
  },
  
  tags: [{
    type: String,
    trim: true,
    index: true
  }],
  
  category: {
    type: String,
    trim: true,
    index: true
  },
  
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
    attendanceRate: Number,
    punctualityRate: Number,
    lastViewedAt: Date,
    lastEditedAt: Date
  }

}, {
  timestamps: true,
  collection: 'calendar_events'
});

// Compound indexes for efficient queries
CalendarEventSchema.index({ startDate: 1, endDate: 1 });
CalendarEventSchema.index({ organizer: 1, startDate: 1 });
CalendarEventSchema.index({ 'participants.user': 1, startDate: 1 });
CalendarEventSchema.index({ eventType: 1, status: 1 });
CalendarEventSchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });
CalendarEventSchema.index({ relatedClient: 1 });
CalendarEventSchema.index({ tags: 1 });
CalendarEventSchema.index({ category: 1 });
CalendarEventSchema.index({ priority: 1, startDate: 1 });

// Text index for search
CalendarEventSchema.index({ 
  title: 'text', 
  description: 'text', 
  notes: 'text' 
});

// Pre-save middleware
CalendarEventSchema.pre('save', function(next) {
  // Validate date range
  if (this.endDate <= this.startDate) {
    return next(new Error('End date must be after start date'));
  }
  
  // Calculate next occurrence for recurring events
  if (this.recurrence.pattern !== RecurrencePattern.NONE && !this.recurrence.nextOccurrence) {
    const next = new Date(this.startDate);
    
    switch (this.recurrence.pattern) {
      case RecurrencePattern.DAILY:
        next.setDate(next.getDate() + this.recurrence.interval);
        break;
      case RecurrencePattern.WEEKLY:
        next.setDate(next.getDate() + (7 * this.recurrence.interval));
        break;
      case RecurrencePattern.MONTHLY:
        next.setMonth(next.getMonth() + this.recurrence.interval);
        break;
      case RecurrencePattern.YEARLY:
        next.setFullYear(next.getFullYear() + this.recurrence.interval);
        break;
      default:
        this.recurrence.nextOccurrence = null;
        break;
    }
    
    this.recurrence.nextOccurrence = next;
  }
  
  next();
});

// Virtual for duration
CalendarEventSchema.virtual('duration').get(function() {
  const diffMs = this.endDate.getTime() - this.startDate.getTime();
  return {
    milliseconds: diffMs,
    minutes: Math.floor(diffMs / (1000 * 60)),
    hours: Math.floor(diffMs / (1000 * 60 * 60)),
    days: Math.floor(diffMs / (1000 * 60 * 60 * 24))
  };
});

// Virtual for time until event
CalendarEventSchema.virtual('timeUntilEvent').get(function() {
  const now = new Date();
  const diffMs = this.startDate.getTime() - now.getTime();
  
  if (diffMs <= 0) {
    return { isPast: true, message: 'Event has passed' };
  }
  
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return {
    isPast: false,
    days,
    hours,
    minutes,
    message: `${days} gün ${hours} saat ${minutes} dakika kaldı`
  };
});

// Method to calculate next occurrence
CalendarEventSchema.methods.calculateNextOccurrence = function() {
  // Implementation for calculating next recurring event date
  // This would be a complex function based on recurrence pattern
  const next = new Date(this.startDate);
  
  switch (this.recurrence.pattern) {
    case RecurrencePattern.DAILY:
      next.setDate(next.getDate() + this.recurrence.interval);
      break;
    case RecurrencePattern.WEEKLY:
      next.setDate(next.getDate() + (7 * this.recurrence.interval));
      break;
    case RecurrencePattern.MONTHLY:
      next.setMonth(next.getMonth() + this.recurrence.interval);
      break;
    case RecurrencePattern.YEARLY:
      next.setFullYear(next.getFullYear() + this.recurrence.interval);
      break;
    default:
      return null;
  }
  
  return next;
};

// Static method to find upcoming events
CalendarEventSchema.statics.findUpcoming = function(userId?: string, days = 7) {
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + days);
  
  const query: any = {
    startDate: { $gte: startDate, $lte: endDate },
    status: { $in: [EventStatus.SCHEDULED, EventStatus.CONFIRMED] },
    isArchived: false
  };
  
  if (userId) {
    query.$or = [
      { organizer: userId },
      { 'participants.user': userId }
    ];
  }
  
  return this.find(query).sort({ startDate: 1 });
};

// Static method to find conflicting events
CalendarEventSchema.statics.findConflicts = function(startDate: Date, endDate: Date, excludeEventId?: string) {
  const query: any = {
    $or: [
      {
        startDate: { $lt: endDate },
        endDate: { $gt: startDate }
      }
    ],
    isArchived: false,
    status: { $ne: EventStatus.CANCELLED }
  };
  
  if (excludeEventId) {
    query._id = { $ne: excludeEventId };
  }
  
  return this.find(query);
};

export const CalendarEvent = mongoose.model<ICalendarEvent>('CalendarEvent', CalendarEventSchema);