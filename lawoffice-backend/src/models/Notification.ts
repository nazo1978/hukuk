import mongoose, { Schema, Document } from 'mongoose';

// Notification Types
export enum NotificationType {
  LEGAL_NOTIFICATION = 'legal_notification', // Tebligat
  COURT_NOTIFICATION = 'court_notification', // Mahkeme tebligatı
  EXECUTION_NOTIFICATION = 'execution_notification', // İcra tebligatı
  OFFICIAL_NOTIFICATION = 'official_notification', // Resmi tebligat
  PRIVATE_NOTIFICATION = 'private_notification', // Özel tebligat
  SUMMONS = 'summons', // Celp
  SUBPOENA = 'subpoena', // Davetiye
  DECISION = 'decision', // Karar tebliği
  JUDGMENT = 'judgment', // Hüküm tebliği
  ORDER = 'order', // Emir tebliği
  REMINDER = 'reminder' // Hatırlatma
}

// Notification Method
export enum NotificationMethod {
  POST = 'post', // Posta yoluyla
  UETS = 'uets', // UETS (Ulusal Elektronik Tebligat Sistemi)
  HAND_DELIVERY = 'hand_delivery', // Elden teslim
  ANNOUNCEMENT = 'announcement', // İlan yoluyla
  ELECTRONIC = 'electronic', // Elektronik tebligat
  BAILIFF = 'bailiff' // İcra müdürü vasıtasıyla
}

// Recipient Type
export enum RecipientType {
  OFFICE = 'office', // Büro
  CLIENT = 'client', // Müvekkil
  OPPOSING_PARTY = 'opposing_party', // Karşı taraf
  COURT = 'court', // Mahkeme
  EXECUTION_OFFICE = 'execution_office', // İcra dairesi
  THIRD_PARTY = 'third_party', // Üçüncü şahıs
  EXPERT = 'expert', // Bilirkişi
  WITNESS = 'witness' // Tanık
}

// Deadline Type
export enum DeadlineType {
  DEFINITIVE = 'definitive', // Kesin süre
  UNTIL_NEXT_HEARING = 'until_next_hearing', // Gelecek celseye kadar
  WORKING_DAYS = 'working_days', // İş günü
  CALENDAR_DAYS = 'calendar_days', // Takvim günü
  WEEKS = 'weeks', // Hafta
  MONTHS = 'months' // Ay
}

// Notification Status
export enum NotificationStatus {
  PENDING = 'pending', // Bekliyor
  DELIVERED = 'delivered', // Teslim edildi
  RECEIVED = 'received', // Alındı
  REJECTED = 'rejected', // Ret edildi
  RETURNED = 'returned', // İade edildi
  EXPIRED = 'expired', // Süresi doldu
  PROCESSING = 'processing', // İşleniyor
  CONFIRMED = 'confirmed' // Onaylandı
}

// Action Required
export enum ActionRequired {
  NONE = 'none', // Eylem gerekmiyor
  RESPONSE_REQUIRED = 'response_required', // Cevap gerekli
  PAYMENT_REQUIRED = 'payment_required', // Ödeme gerekli
  ATTENDANCE_REQUIRED = 'attendance_required', // Katılım gerekli
  DOCUMENT_SUBMISSION = 'document_submission', // Belge ibrazı
  OBJECTION_PERIOD = 'objection_period', // İtiraz süresi
  APPEAL_PERIOD = 'appeal_period', // Temyiz süresi
  COMPLIANCE_REQUIRED = 'compliance_required' // Uyum gerekli
}

// Tracking Information Interface
interface ITrackingInfo {
  trackingNumber?: string; // Takip numarası (PTT, kargo vs.)
  barcode?: string; // Barkod
  courierService?: string; // Kargo şirketi
  sendingDate?: Date; // Gönderim tarihi
  deliveryDate?: Date; // Teslim tarihi
  deliveryAttempts: {
    attemptDate: Date;
    result: 'delivered' | 'not_home' | 'refused' | 'address_wrong';
    notes?: string;
  }[];
  signature?: string; // İmza (teslim alan)
  deliveredTo?: string; // Teslim alan kişi
}

// Fee Information Interface
interface IFeeInfo {
  courtFee?: number; // Mahkeme harcı
  notificationFee?: number; // Tebligat ücreti
  postage?: number; // Posta ücreti
  totalFee?: number; // Toplam ücret
  currency: string; // Para birimi
  paidBy?: string; // Ödeyen
  paymentDate?: Date; // Ödeme tarihi
  receiptNumber?: string; // Makbuz numarası
}

// Response Information Interface
interface IResponseInfo {
  isResponseRequired: boolean; // Cevap gerekli mi
  responseDeadline?: Date; // Cevap süresi
  responseReceived?: boolean; // Cevap alındı mı
  responseDate?: Date; // Cevap tarihi
  responseContent?: string; // Cevap içeriği
  responseDocument?: string; // Cevap belgesi dosya yolu
  responsePerson?: mongoose.Types.ObjectId; // Cevaplayan kişi
}

// Early Warning Interface
interface IEarlyWarning {
  isEnabled: boolean; // Erken uyarı aktif mi
  warningDays: number[]; // Kaç gün önceden uyarılacak
  warningMethods: ('email' | 'sms' | 'notification' | 'whatsapp')[];
  lastWarningDate?: Date; // Son uyarı tarihi
  warningsSent: {
    warningDate: Date;
    method: string;
    recipient: mongoose.Types.ObjectId;
    isSuccessful: boolean;
  }[];
}

// Notification Document Interface
export interface INotification extends Document {
  // Basic Information
  notificationNumber?: string; // Tebligat numarası
  notificationType: NotificationType;
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
    fileNumber?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Sender Information
  sender: {
    name: string; // Gönderen kurum/kişi
    type: 'court' | 'execution_office' | 'law_office' | 'government' | 'private';
    address?: string;
    phone?: string;
    email?: string;
    officialNumber?: string; // Resmi numarası
  };
  
  // Recipient Information
  recipients: {
    recipientType: RecipientType;
    name: string;
    address: string;
    phone?: string;
    email?: string;
    tcNumber?: string; // T.C. Kimlik No
    taxNumber?: string; // Vergi No
    isMainRecipient: boolean; // Ana alıcı mı
  }[];
  
  // Notification Details
  subject: string; // Konu
  content?: string; // İçerik
  notificationMethod: NotificationMethod;
  
  // Timing Information
  issueDate: Date; // Çıkarılma tarihi
  sendingDate?: Date; // Gönderim tarihi
  deliveryDate?: Date; // Teslim tarihi
  receiveDate?: Date; // Alım tarihi
  
  // Deadline Information
  deadline?: {
    days: number; // Süre (gün)
    deadlineType: DeadlineType;
    calculatedDeadline: Date; // Hesaplanan son tarih
    isHolidaysExcluded: boolean; // Tatiller hariç mi
    workingDaysOnly: boolean; // Sadece iş günleri mi
  };
  
  // Status and Action
  status: NotificationStatus;
  actionRequired: ActionRequired;
  
  // Documents
  documents: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: number;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
    category: 'original' | 'copy' | 'attachment' | 'receipt' | 'response';
    language?: string; // Belge dili
  }[];
  
  // Tracking Information
  tracking: ITrackingInfo;
  
  // Fee Information
  fees: IFeeInfo;
  
  // Response Information
  response: IResponseInfo;
  
  // Early Warning System
  earlyWarning: IEarlyWarning;
  
  // Office Management
  officeInfo: {
    receivedBy?: mongoose.Types.ObjectId; // Bürodan alan kişi
    openedBy?: mongoose.Types.ObjectId; // Açan kişi
    openingDate?: Date; // Açılma tarihi
    assignedLawyer?: mongoose.Types.ObjectId; // Atanan avukat
    assignmentDate?: Date; // Atama tarihi
    isUrgent: boolean; // Acil mi
    priority: 'low' | 'medium' | 'high' | 'urgent' | 'critical';
  };
  
  // Reminder Settings
  reminders: {
    reminderDate: Date;
    reminderType: 'email' | 'sms' | 'notification' | 'whatsapp';
    recipient: mongoose.Types.ObjectId;
    isActive: boolean;
    isSent: boolean;
    sentAt?: Date;
    message?: string;
  }[];
  
  // Notes and Comments
  notes: string;
  internalNotes: string; // Dahili notlar (sadece büro görebilir)
  tags: string[];
  
  // Legal References
  legalReferences: {
    law: string; // Kanun
    article: string; // Madde
    paragraph?: string; // Fıkra
    description?: string; // Açıklama
  }[];
  
  // Quality Control
  qualityControl: {
    isVerified: boolean; // Doğrulandı mı
    verifiedBy?: mongoose.Types.ObjectId; // Doğrulayan
    verificationDate?: Date; // Doğrulama tarihi
    verificationNotes?: string; // Doğrulama notları
  };
  
  // Integration Information
  integration: {
    uetsNumber?: string; // UETS numarası
    uyapNumber?: string; // UYAP numarası
    externalSystemId?: string; // Harici sistem ID
    syncStatus?: 'pending' | 'synced' | 'failed'; // Senkronizasyon durumu
    lastSyncDate?: Date; // Son senkronizasyon tarihi
  };
  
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
  
  // Analytics
  analytics: {
    viewCount: number; // Görüntülenme sayısı
    downloadCount: number; // İndirme sayısı
    shareCount: number; // Paylaşım sayısı
    lastViewedAt?: Date; // Son görüntülenme
    lastDownloadedAt?: Date; // Son indirme
  };
}

const NotificationSchema = new Schema<INotification>({
  notificationNumber: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  
  notificationType: {
    type: String,
    enum: Object.values(NotificationType),
    required: true,
    index: true
  },
  
  relatedFile: {
    fileType: {
      type: String,
      enum: ['case', 'execution', 'consultation']
    },
    fileId: {
      type: Schema.Types.ObjectId,
      index: true
    },
    fileName: String,
    fileNumber: String
  },
  
  relatedClient: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    index: true
  },
  
  sender: {
    name: { type: String, required: true },
    type: {
      type: String,
      enum: ['court', 'execution_office', 'law_office', 'government', 'private'],
      required: true
    },
    address: String,
    phone: String,
    email: String,
    officialNumber: String
  },
  
  recipients: [{
    recipientType: {
      type: String,
      enum: Object.values(RecipientType),
      required: true
    },
    name: { type: String, required: true },
    address: { type: String, required: true },
    phone: String,
    email: String,
    tcNumber: String,
    taxNumber: String,
    isMainRecipient: { type: Boolean, default: false }
  }],
  
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000,
    index: true
  },
  
  content: {
    type: String,
    trim: true,
    maxlength: 10000
  },
  
  notificationMethod: {
    type: String,
    enum: Object.values(NotificationMethod),
    required: true,
    index: true
  },
  
  issueDate: {
    type: Date,
    required: true,
    index: true
  },
  
  sendingDate: Date,
  deliveryDate: Date,
  receiveDate: Date,
  
  deadline: {
    days: { type: Number, required: true },
    deadlineType: {
      type: String,
      enum: Object.values(DeadlineType),
      required: true
    },
    calculatedDeadline: { type: Date, required: true, index: true },
    isHolidaysExcluded: { type: Boolean, default: true },
    workingDaysOnly: { type: Boolean, default: true }
  },
  
  status: {
    type: String,
    enum: Object.values(NotificationStatus),
    default: NotificationStatus.PENDING,
    required: true,
    index: true
  },
  
  actionRequired: {
    type: String,
    enum: Object.values(ActionRequired),
    default: ActionRequired.NONE,
    index: true
  },
  
  documents: [{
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
    category: {
      type: String,
      enum: ['original', 'copy', 'attachment', 'receipt', 'response'],
      default: 'original'
    },
    language: String
  }],
  
  tracking: {
    trackingNumber: String,
    barcode: String,
    courierService: String,
    sendingDate: Date,
    deliveryDate: Date,
    deliveryAttempts: [{
      attemptDate: { type: Date, required: true },
      result: {
        type: String,
        enum: ['delivered', 'not_home', 'refused', 'address_wrong'],
        required: true
      },
      notes: String
    }],
    signature: String,
    deliveredTo: String
  },
  
  fees: {
    courtFee: Number,
    notificationFee: Number,
    postage: Number,
    totalFee: Number,
    currency: { type: String, default: 'TRY' },
    paidBy: String,
    paymentDate: Date,
    receiptNumber: String
  },
  
  response: {
    isResponseRequired: { type: Boolean, default: false },
    responseDeadline: Date,
    responseReceived: { type: Boolean, default: false },
    responseDate: Date,
    responseContent: String,
    responseDocument: String,
    responsePerson: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  earlyWarning: {
    isEnabled: { type: Boolean, default: true },
    warningDays: [Number],
    warningMethods: [{
      type: String,
      enum: ['email', 'sms', 'notification', 'whatsapp']
    }],
    lastWarningDate: Date,
    warningsSent: [{
      warningDate: { type: Date, required: true },
      method: { type: String, required: true },
      recipient: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      isSuccessful: { type: Boolean, default: false }
    }]
  },
  
  officeInfo: {
    receivedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    openedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    openingDate: Date,
    assignedLawyer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      index: true
    },
    assignmentDate: Date,
    isUrgent: { type: Boolean, default: false, index: true },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent', 'critical'],
      default: 'medium',
      index: true
    }
  },
  
  reminders: [{
    reminderDate: { type: Date, required: true },
    reminderType: {
      type: String,
      enum: ['email', 'sms', 'notification', 'whatsapp'],
      required: true
    },
    recipient: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    isActive: { type: Boolean, default: true },
    isSent: { type: Boolean, default: false },
    sentAt: Date,
    message: String
  }],
  
  notes: String,
  internalNotes: String,
  tags: [String],
  
  legalReferences: [{
    law: { type: String, required: true },
    article: { type: String, required: true },
    paragraph: String,
    description: String
  }],
  
  qualityControl: {
    isVerified: { type: Boolean, default: false },
    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    verificationDate: Date,
    verificationNotes: String
  },
  
  integration: {
    uetsNumber: String,
    uyapNumber: String,
    externalSystemId: String,
    syncStatus: {
      type: String,
      enum: ['pending', 'synced', 'failed']
    },
    lastSyncDate: Date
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
  
  analytics: {
    viewCount: { type: Number, default: 0 },
    downloadCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    lastViewedAt: Date,
    lastDownloadedAt: Date
  }

}, {
  timestamps: true,
  collection: 'notifications'
});

// Indexes for efficient queries
NotificationSchema.index({ notificationType: 1, status: 1 });
NotificationSchema.index({ 'deadline.calculatedDeadline': 1 });
NotificationSchema.index({ 'officeInfo.assignedLawyer': 1, status: 1 });
NotificationSchema.index({ 'officeInfo.priority': 1, status: 1 });
NotificationSchema.index({ issueDate: -1 });
NotificationSchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });
NotificationSchema.index({ tags: 1 });
NotificationSchema.index({ 'tracking.barcode': 1 });
NotificationSchema.index({ 'integration.uetsNumber': 1 });

// Pre-save middleware to calculate deadline
NotificationSchema.pre('save', function(next) {
  if (this.deadline && this.issueDate) {
    const issueDate = new Date(this.issueDate);
    let calculatedDeadline = new Date(issueDate);
    
    if (this.deadline.workingDaysOnly) {
      // İş günü hesaplaması (Cumartesi-Pazar hariç)
      let addedDays = 0;
      while (addedDays < this.deadline.days) {
        calculatedDeadline.setDate(calculatedDeadline.getDate() + 1);
        const dayOfWeek = calculatedDeadline.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Pazar=0, Cumartesi=6
          addedDays++;
        }
      }
    } else {
      calculatedDeadline.setDate(calculatedDeadline.getDate() + this.deadline.days);
    }
    
    this.deadline.calculatedDeadline = calculatedDeadline;
  }
  next();
});

// Virtual for days remaining
NotificationSchema.virtual('daysRemaining').get(function() {
  if (!this.deadline || !this.deadline.calculatedDeadline) return null;
  
  const now = new Date();
  const deadline = new Date(this.deadline.calculatedDeadline);
  const diff = deadline.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  
  return {
    days: days,
    isOverdue: days < 0,
    isDueToday: days === 0,
    isDueSoon: days <= 3 && days > 0
  };
});

// Static method to find notifications due soon
NotificationSchema.statics.findDueSoon = function(days = 3) {
  const now = new Date();
  const soon = new Date();
  soon.setDate(soon.getDate() + days);
  
  return this.find({
    'deadline.calculatedDeadline': { $gte: now, $lte: soon },
    status: { $in: [NotificationStatus.PENDING, NotificationStatus.DELIVERED] },
    isArchived: false
  });
};

// Static method to find overdue notifications
NotificationSchema.statics.findOverdue = function() {
  const now = new Date();
  
  return this.find({
    'deadline.calculatedDeadline': { $lt: now },
    status: { $in: [NotificationStatus.PENDING, NotificationStatus.DELIVERED] },
    isArchived: false
  });
};

export const Notification = mongoose.model<INotification>('Notification', NotificationSchema);