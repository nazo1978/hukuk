import mongoose, { Schema, Document } from 'mongoose';

// Consultation Types
export enum ConsultationType {
  LEGAL_ADVICE = 'legal_advice', // Hukuki danışmanlık
  CONTRACT_REVIEW = 'contract_review', // Sözleşme inceleme
  COMPLIANCE = 'compliance', // Uyum danışmanlığı
  LITIGATION_STRATEGY = 'litigation_strategy', // Dava stratejisi
  CORPORATE_LAW = 'corporate_law', // Şirketler hukuku
  LABOR_LAW = 'labor_law', // İş hukuku
  REAL_ESTATE = 'real_estate', // Gayrimenkul hukuku
  INTELLECTUAL_PROPERTY = 'intellectual_property', // Fikri mülkiyet
  TAX_LAW = 'tax_law', // Vergi hukuku
  CRIMINAL_LAW = 'criminal_law', // Ceza hukuku
  FAMILY_LAW = 'family_law', // Aile hukuku
  ADMINISTRATIVE_LAW = 'administrative_law', // İdare hukuku
  BANKRUPTCY = 'bankruptcy', // İflas hukuku
  INSURANCE = 'insurance', // Sigorta hukuku
  BANKING = 'banking', // Bankacılık hukuku
  ENERGY = 'energy', // Enerji hukuku
  ENVIRONMENT = 'environment', // Çevre hukuku
  IMMIGRATION = 'immigration', // Göçmenlik hukuku
  INTERNATIONAL = 'international', // Uluslararası hukuk
  OTHER = 'other' // Diğer
}

// Consultation Status
export enum ConsultationStatus {
  PENDING = 'pending', // Bekliyor
  IN_PROGRESS = 'in_progress', // Devam ediyor
  COMPLETED = 'completed', // Tamamlandı
  ON_HOLD = 'on_hold', // Beklemede
  CANCELLED = 'cancelled', // İptal edildi
  ARCHIVED = 'archived' // Arşivlendi
}

// Priority Level
export enum PriorityLevel {
  LOW = 'low', // Düşük
  MEDIUM = 'medium', // Orta
  HIGH = 'high', // Yüksek
  URGENT = 'urgent', // Acil
  CRITICAL = 'critical' // Kritik
}

// Consultation Document Interface
export interface IConsultation extends Document {
  // Basic Information
  consultationNumber: string; // Danışmanlık numarası
  consultationType: ConsultationType;
  
  // Client Information
  clientInfo: {
    clientId: mongoose.Types.ObjectId;
    contactPerson?: string; // İletişim kişisi (tüzel kişiler için)
    department?: string; // Departman
  };
  
  // Subject and Description
  subject: string; // Konu
  description: string; // Detaylı açıklama
  legalArea: string; // Hukuk alanı
  
  // Assignment Information
  assignedLawyers: {
    lawyerId: mongoose.Types.ObjectId;
    assignmentDate: Date;
    isPrimary: boolean; // Ana sorumlu mu
    role?: string; // Rol açıklaması
  }[];
  
  // Timing
  requestDate: Date; // Talep tarihi
  startDate?: Date; // Başlangıç tarihi
  targetCompletionDate?: Date; // Hedef tamamlanma tarihi
  actualCompletionDate?: Date; // Gerçek tamamlanma tarihi
  estimatedHours?: number; // Tahmini çalışma saati
  actualHours?: number; // Gerçek çalışma saati
  
  // Status and Priority
  status: ConsultationStatus;
  priority: PriorityLevel;
  
  // Opinion/Advice
  legalOpinion?: {
    summary: string; // Özet
    detailedOpinion: string; // Detaylı mütalaa
    recommendations: string[]; // Öneriler
    riskAssessment?: string; // Risk değerlendirmesi
    legalBasis: string[]; // Hukuki dayanak
    precedents?: string[]; // İçtihatlar
    preparedBy: mongoose.Types.ObjectId; // Hazırlayan
    reviewedBy?: mongoose.Types.ObjectId; // İnceleyen
    approvedBy?: mongoose.Types.ObjectId; // Onaylayan
    preparationDate: Date; // Hazırlanma tarihi
    deliveryDate?: Date; // Teslim tarihi
  };
  
  // Follow-up Actions
  followUpActions: {
    actionId: string;
    description: string;
    assignedTo: mongoose.Types.ObjectId;
    dueDate?: Date;
    isCompleted: boolean;
    completedAt?: Date;
    notes?: string;
  }[];
  
  // Communications
  communications: {
    communicationId: string;
    type: 'phone' | 'email' | 'meeting' | 'video_call' | 'letter' | 'fax';
    date: Date;
    participants: mongoose.Types.ObjectId[];
    subject: string;
    summary?: string;
    duration?: number; // Dakika cinsinden
    recordedBy: mongoose.Types.ObjectId;
    attachments?: string[]; // Dosya yolları
  }[];
  
  // Documents
  documents: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: number;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
    category: 'consultation_request' | 'legal_opinion' | 'supporting_document' | 'correspondence' | 'research' | 'other';
    isConfidential: boolean;
    version?: number; // Versiyon numarası
    description?: string;
  }[];
  
  // Research Information
  research?: {
    researchAreas: string[]; // Araştırma alanları
    keyWords: string[]; // Anahtar kelimeler
    sourcesConsulted: string[]; // Başvurulan kaynaklar
    timeSpent: number; // Harcanan süre (saat)
    findings: string; // Bulgular
    researchedBy: mongoose.Types.ObjectId;
    researchDate: Date;
  };
  
  // Meeting Information
  meetings: {
    meetingId: string;
    type: 'initial_consultation' | 'progress_review' | 'final_presentation' | 'follow_up';
    scheduledDate: Date;
    actualDate?: Date;
    duration?: number; // Dakika
    location?: string;
    attendees: {
      userId?: mongoose.Types.ObjectId;
      name: string;
      role: string;
      isExternal: boolean;
    }[];
    agenda: string[];
    minutes?: string; // Toplantı tutanağı
    actionItems: string[];
    nextMeeting?: Date;
  }[];
  
  // Financial Information
  financial: {
    hourlyRate?: number; // Saatlik ücret
    fixedFee?: number; // Sabit ücret
    estimatedCost?: number; // Tahmini maliyet
    actualCost?: number; // Gerçek maliyet
    currency: string; // Para birimi
    paymentTerms?: string; // Ödeme koşulları
    invoicingSchedule?: string; // Faturalama planı
    expenses: {
      description: string;
      amount: number;
      date: Date;
      category: string;
      receiptPath?: string;
    }[];
  };
  
  // Quality Control
  qualityControl: {
    peerReview?: {
      reviewerId: mongoose.Types.ObjectId;
      reviewDate: Date;
      rating: number; // 1-5 arası
      comments: string;
      isApproved: boolean;
    };
    clientFeedback?: {
      rating: number; // 1-5 arası
      comments: string;
      receivedDate: Date;
      followUpRequired: boolean;
    };
    internalReview?: {
      reviewerId: mongoose.Types.ObjectId;
      reviewDate: Date;
      qualityScore: number;
      improvementAreas: string[];
      commendations: string[];
    };
  };
  
  // Confidentiality and Security
  confidentiality: {
    classificationLevel: 'public' | 'internal' | 'confidential' | 'restricted';
    accessRestrictions: mongoose.Types.ObjectId[]; // Erişim yetkisi olanlar
    ndaRequired: boolean; // Gizlilik sözleşmesi gerekli mi
    ndaSignedDate?: Date;
    retentionPeriod?: number; // Saklama süresi (yıl)
    disposalDate?: Date; // İmha tarihi
  };
  
  // Related Information
  relatedCases?: {
    caseId: mongoose.Types.ObjectId;
    relationship: string; // İlişki açıklaması
  }[];
  
  relatedExecutions?: {
    executionId: mongoose.Types.ObjectId;
    relationship: string;
  }[];
  
  precedingConsultations?: {
    consultationId: mongoose.Types.ObjectId;
    relationship: string;
  }[];
  
  // External Collaborations
  externalCollaborations?: {
    type: 'expert_witness' | 'co_counsel' | 'local_counsel' | 'translator' | 'investigator';
    name: string;
    organization?: string;
    contactInfo: {
      phone?: string;
      email?: string;
      address?: string;
    };
    role: string;
    engagementDate: Date;
    fee?: number;
    status: 'active' | 'completed' | 'terminated';
  }[];
  
  // Performance Metrics
  metrics: {
    clientSatisfactionScore?: number;
    timeEfficiency?: number; // Planlanan vs gerçek süre
    budgetEfficiency?: number; // Planlanan vs gerçek maliyet
    qualityScore?: number;
    complexityLevel?: number; // 1-5 arası
  };
  
  // Tags and Categories
  tags: string[];
  customFields?: {
    fieldName: string;
    fieldValue: any;
    fieldType: 'text' | 'number' | 'date' | 'boolean' | 'select';
  }[];
  
  // Notes and Comments
  notes: string;
  internalNotes: string; // Sadece büro çalışanları görebilir
  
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
}

const ConsultationSchema = new Schema<IConsultation>({
  consultationNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  consultationType: {
    type: String,
    enum: Object.values(ConsultationType),
    required: true,
    index: true
  },
  
  clientInfo: {
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
      index: true
    },
    contactPerson: String,
    department: String
  },
  
  subject: {
    type: String,
    required: true,
    trim: true,
    maxlength: 500,
    index: true
  },
  
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 5000
  },
  
  legalArea: {
    type: String,
    required: true,
    index: true
  },
  
  assignedLawyers: [{
    lawyerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    assignmentDate: {
      type: Date,
      default: Date.now
    },
    isPrimary: {
      type: Boolean,
      default: false
    },
    role: String
  }],
  
  requestDate: {
    type: Date,
    required: true,
    index: true
  },
  
  startDate: Date,
  targetCompletionDate: Date,
  actualCompletionDate: Date,
  estimatedHours: Number,
  actualHours: Number,
  
  status: {
    type: String,
    enum: Object.values(ConsultationStatus),
    default: ConsultationStatus.PENDING,
    required: true,
    index: true
  },
  
  priority: {
    type: String,
    enum: Object.values(PriorityLevel),
    default: PriorityLevel.MEDIUM,
    required: true,
    index: true
  },
  
  legalOpinion: {
    summary: { type: String, required: true },
    detailedOpinion: { type: String, required: true },
    recommendations: [String],
    riskAssessment: String,
    legalBasis: [String],
    precedents: [String],
    preparedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    preparationDate: { type: Date, required: true },
    deliveryDate: Date
  },
  
  followUpActions: [{
    actionId: { type: String, required: true },
    description: { type: String, required: true },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    dueDate: Date,
    isCompleted: { type: Boolean, default: false },
    completedAt: Date,
    notes: String
  }],
  
  communications: [{
    communicationId: { type: String, required: true },
    type: {
      type: String,
      enum: ['phone', 'email', 'meeting', 'video_call', 'letter', 'fax'],
      required: true
    },
    date: { type: Date, required: true },
    participants: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    subject: { type: String, required: true },
    summary: String,
    duration: Number,
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    attachments: [String]
  }],
  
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
      enum: ['consultation_request', 'legal_opinion', 'supporting_document', 'correspondence', 'research', 'other'],
      default: 'other'
    },
    isConfidential: { type: Boolean, default: false },
    version: Number,
    description: String
  }],
  
  research: {
    researchAreas: [String],
    keyWords: [String],
    sourcesConsulted: [String],
    timeSpent: Number,
    findings: String,
    researchedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    researchDate: Date
  },
  
  meetings: [{
    meetingId: { type: String, required: true },
    type: {
      type: String,
      enum: ['initial_consultation', 'progress_review', 'final_presentation', 'follow_up'],
      required: true
    },
    scheduledDate: { type: Date, required: true },
    actualDate: Date,
    duration: Number,
    location: String,
    attendees: [{
      userId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      name: { type: String, required: true },
      role: { type: String, required: true },
      isExternal: { type: Boolean, default: false }
    }],
    agenda: [String],
    minutes: String,
    actionItems: [String],
    nextMeeting: Date
  }],
  
  financial: {
    hourlyRate: Number,
    fixedFee: Number,
    estimatedCost: Number,
    actualCost: Number,
    currency: { type: String, default: 'TRY' },
    paymentTerms: String,
    invoicingSchedule: String,
    expenses: [{
      description: { type: String, required: true },
      amount: { type: Number, required: true },
      date: { type: Date, required: true },
      category: { type: String, required: true },
      receiptPath: String
    }]
  },
  
  qualityControl: {
    peerReview: {
      reviewerId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      reviewDate: Date,
      rating: { type: Number, min: 1, max: 5 },
      comments: String,
      isApproved: Boolean
    },
    clientFeedback: {
      rating: { type: Number, min: 1, max: 5 },
      comments: String,
      receivedDate: Date,
      followUpRequired: Boolean
    },
    internalReview: {
      reviewerId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      reviewDate: Date,
      qualityScore: Number,
      improvementAreas: [String],
      commendations: [String]
    }
  },
  
  confidentiality: {
    classificationLevel: {
      type: String,
      enum: ['public', 'internal', 'confidential', 'restricted'],
      default: 'confidential'
    },
    accessRestrictions: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    ndaRequired: { type: Boolean, default: false },
    ndaSignedDate: Date,
    retentionPeriod: Number,
    disposalDate: Date
  },
  
  relatedCases: [{
    caseId: {
      type: Schema.Types.ObjectId,
      ref: 'Case'
    },
    relationship: String
  }],
  
  relatedExecutions: [{
    executionId: {
      type: Schema.Types.ObjectId,
      ref: 'Execution'
    },
    relationship: String
  }],
  
  precedingConsultations: [{
    consultationId: {
      type: Schema.Types.ObjectId,
      ref: 'Consultation'
    },
    relationship: String
  }],
  
  externalCollaborations: [{
    type: {
      type: String,
      enum: ['expert_witness', 'co_counsel', 'local_counsel', 'translator', 'investigator']
    },
    name: { type: String, required: true },
    organization: String,
    contactInfo: {
      phone: String,
      email: String,
      address: String
    },
    role: String,
    engagementDate: Date,
    fee: Number,
    status: {
      type: String,
      enum: ['active', 'completed', 'terminated'],
      default: 'active'
    }
  }],
  
  metrics: {
    clientSatisfactionScore: Number,
    timeEfficiency: Number,
    budgetEfficiency: Number,
    qualityScore: Number,
    complexityLevel: { type: Number, min: 1, max: 5 }
  },
  
  tags: [String],
  
  customFields: [{
    fieldName: { type: String, required: true },
    fieldValue: Schema.Types.Mixed,
    fieldType: {
      type: String,
      enum: ['text', 'number', 'date', 'boolean', 'select'],
      required: true
    }
  }],
  
  notes: String,
  internalNotes: String,
  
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
  }

}, {
  timestamps: true,
  collection: 'consultations'
});

// Indexes for efficient queries
ConsultationSchema.index({ consultationType: 1, status: 1 });
ConsultationSchema.index({ 'assignedLawyers.lawyerId': 1, status: 1 });
ConsultationSchema.index({ priority: 1, status: 1 });
ConsultationSchema.index({ requestDate: -1 });
ConsultationSchema.index({ targetCompletionDate: 1 });
ConsultationSchema.index({ legalArea: 1 });
ConsultationSchema.index({ tags: 1 });

// Virtual for consultation display name
ConsultationSchema.virtual('displayName').get(function() {
  return `${this.consultationNumber} - ${this.subject}`;
});

// Virtual for duration calculation
ConsultationSchema.virtual('actualDuration').get(function() {
  if (!this.startDate || !this.actualCompletionDate) return null;
  
  const diff = this.actualCompletionDate.getTime() - this.startDate.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24)); // Days
});

export const Consultation = mongoose.model<IConsultation>('Consultation', ConsultationSchema);