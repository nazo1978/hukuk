import mongoose, { Schema, Document } from 'mongoose';

// Document Template Types
export enum DocumentTemplateType {
  LEGAL_PETITION = 'legal_petition', // Hukuk dilekçesi
  CRIMINAL_PETITION = 'criminal_petition', // Ceza dilekçesi
  EXECUTION_REQUEST = 'execution_request', // İcra talebi
  ADMINISTRATIVE_PETITION = 'administrative_petition', // İdari dilekçe
  CONTRACT = 'contract', // Sözleşme
  POWER_OF_ATTORNEY = 'power_of_attorney', // Vekaletname
  COURT_MEMORANDUM = 'court_memorandum', // Mahkeme müzekkeresi
  RESPONSE_BRIEF = 'response_brief', // Cevap layihası
  APPEAL_PETITION = 'appeal_petition', // Temyiz dilekçesi
  OBJECTION = 'objection', // İtiraz
  SETTLEMENT_AGREEMENT = 'settlement_agreement', // Uzlaşma sözleşmesi
  NOTIFICATION = 'notification', // Tebligat
  EXPERT_REPORT = 'expert_report', // Bilirkişi raporu
  LEGAL_OPINION = 'legal_opinion', // Hukuki görüş
  CLIENT_CORRESPONDENCE = 'client_correspondence' // Müvekkil yazışması
}

// Template Category
export enum TemplateCategory {
  HUKUK = 'hukuk', // Hukuk
  CEZA = 'ceza', // Ceza
  IDARI = 'idari', // İdari
  ICRA = 'icra', // İcra
  SOZLESME = 'sozlesme', // Sözleşme
  GENEL = 'genel' // Genel
}

// Template Status
export enum TemplateStatus {
  ACTIVE = 'active', // Aktif
  INACTIVE = 'inactive', // Pasif
  DRAFT = 'draft', // Taslak
  ARCHIVED = 'archived' // Arşivlenmiş
}

// Variable Type for dynamic content
export enum VariableType {
  TEXT = 'text', // Metin
  NUMBER = 'number', // Sayı
  DATE = 'date', // Tarih
  CURRENCY = 'currency', // Para birimi
  CLIENT_INFO = 'client_info', // Müvekkil bilgisi
  CASE_INFO = 'case_info', // Dava bilgisi
  COURT_INFO = 'court_info', // Mahkeme bilgisi
  LAWYER_INFO = 'lawyer_info', // Avukat bilgisi
  DROPDOWN = 'dropdown', // Açılır liste
  CHECKBOX = 'checkbox', // Onay kutusu
  TEXTAREA = 'textarea' // Metin alanı
}

// Template Variable Interface
interface ITemplateVariable {
  name: string; // Değişken adı (örn: {{CLIENT_NAME}})
  displayName: string; // Görünen ad
  type: VariableType;
  isRequired: boolean;
  defaultValue?: string;
  description?: string;
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string; // Regex pattern
    options?: string[]; // Dropdown seçenekleri
  };
  dataSource?: {
    model: string; // Hangi modelden çekilecek (Client, Case, etc.)
    field: string; // Hangi alan
    filter?: object; // Filtreleme koşulu
  };
}

// Template Section Interface
interface ITemplateSection {
  title: string;
  content: string;
  order: number;
  isOptional: boolean;
  condition?: string; // Hangi koşullarda gösterilecek
}

// Usage Log Interface
interface IUsageLog {
  usedBy: mongoose.Types.ObjectId;
  usedAt: Date;
  generatedDocumentPath?: string;
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
  };
  variables: Map<string, any>; // Kullanılan değişken değerleri
}

// Document Template Interface
export interface IDocumentTemplate extends Document {
  // Basic Information
  title: string;
  description?: string;
  templateType: DocumentTemplateType;
  category: TemplateCategory;
  
  // Template Content
  content: string; // HTML/Rich text content with variables
  sections: ITemplateSection[];
  
  // Variables and Dynamic Content
  variables: ITemplateVariable[];
  
  // Styling and Format
  formatting: {
    fontSize: number;
    fontFamily: string;
    pageMargins: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
    pageSize: 'A4' | 'A5' | 'Letter';
    orientation: 'portrait' | 'landscape';
  };
  
  // Header and Footer
  header?: {
    content: string;
    showPageNumber: boolean;
    showDate: boolean;
    logoPath?: string;
  };
  
  footer?: {
    content: string;
    showPageNumber: boolean;
    showDate: boolean;
  };
  
  // Version Control
  version: string;
  previousVersions: {
    version: string;
    content: string;
    updatedAt: Date;
    updatedBy: mongoose.Types.ObjectId;
    changeLog?: string;
  }[];
  
  // Access Control
  isPublic: boolean; // Tüm kullanıcılar erişebilir mi
  allowedRoles: string[]; // Hangi roller kullanabilir
  allowedUsers: mongoose.Types.ObjectId[]; // Belirli kullanıcılar
  
  // Approval Process
  requiresApproval: boolean;
  approver?: mongoose.Types.ObjectId;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvalDate?: Date;
  approvalNotes?: string;
  
  // Usage Statistics
  usageCount: number;
  lastUsedAt?: Date;
  usageLogs: IUsageLog[];
  
  // Tags and Search
  tags: string[];
  keywords: string[];
  
  // File Information
  fileFormat: 'html' | 'docx' | 'pdf' | 'txt';
  originalFileName?: string;
  fileSize?: number;
  
  // Integration
  uyapCompatible: boolean; // UYAP uyumlu mu
  digitalSignatureRequired: boolean;
  
  // Legal Specifics
  courtTypes: string[]; // Hangi mahkeme türleri için uygun
  caseTypes: string[]; // Hangi dava türleri için uygun
  
  // Workflow
  workflow: {
    step: number;
    action: string;
    responsible: mongoose.Types.ObjectId;
    dueDate?: Date;
    isCompleted: boolean;
    completedAt?: Date;
  }[];
  
  // Quality Control
  qualityChecks: {
    checkType: string;
    isPassed: boolean;
    checkedBy: mongoose.Types.ObjectId;
    checkedAt: Date;
    notes?: string;
  }[];
  
  // Status and Metadata
  status: TemplateStatus;
  isArchived: boolean;
  archivedAt?: Date;
  archivedBy?: mongoose.Types.ObjectId;
  
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Performance Metrics
  metrics: {
    avgGenerationTime: number; // Ortalama oluşturma süresi (ms)
    successRate: number; // Başarı oranı (%)
    errorCount: number;
    lastError?: string;
  };
}

const DocumentTemplateSchema = new Schema<IDocumentTemplate>({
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
    maxlength: 2000
  },
  
  templateType: {
    type: String,
    enum: Object.values(DocumentTemplateType),
    required: true,
    index: true
  },
  
  category: {
    type: String,
    enum: Object.values(TemplateCategory),
    required: true,
    index: true
  },
  
  content: {
    type: String,
    required: true
  },
  
  sections: [{
    title: { type: String, required: true },
    content: { type: String, required: true },
    order: { type: Number, required: true },
    isOptional: { type: Boolean, default: false },
    condition: String
  }],
  
  variables: [{
    name: { type: String, required: true },
    displayName: { type: String, required: true },
    type: {
      type: String,
      enum: Object.values(VariableType),
      required: true
    },
    isRequired: { type: Boolean, default: false },
    defaultValue: String,
    description: String,
    validation: {
      minLength: Number,
      maxLength: Number,
      pattern: String,
      options: [String]
    },
    dataSource: {
      model: String,
      field: String,
      filter: Schema.Types.Mixed
    }
  }],
  
  formatting: {
    fontSize: { type: Number, default: 12 },
    fontFamily: { type: String, default: 'Times New Roman' },
    pageMargins: {
      top: { type: Number, default: 2.5 },
      bottom: { type: Number, default: 2.5 },
      left: { type: Number, default: 2.5 },
      right: { type: Number, default: 2.5 }
    },
    pageSize: {
      type: String,
      enum: ['A4', 'A5', 'Letter'],
      default: 'A4'
    },
    orientation: {
      type: String,
      enum: ['portrait', 'landscape'],
      default: 'portrait'
    }
  },
  
  header: {
    content: String,
    showPageNumber: { type: Boolean, default: false },
    showDate: { type: Boolean, default: false },
    logoPath: String
  },
  
  footer: {
    content: String,
    showPageNumber: { type: Boolean, default: true },
    showDate: { type: Boolean, default: true }
  },
  
  version: {
    type: String,
    default: '1.0'
  },
  
  previousVersions: [{
    version: { type: String, required: true },
    content: { type: String, required: true },
    updatedAt: { type: Date, required: true },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changeLog: String
  }],
  
  isPublic: {
    type: Boolean,
    default: false
  },
  
  allowedRoles: [{
    type: String,
    enum: ['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'intern']
  }],
  
  allowedUsers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  requiresApproval: {
    type: Boolean,
    default: false
  },
  
  approver: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'approved'
  },
  
  approvalDate: Date,
  approvalNotes: String,
  
  usageCount: {
    type: Number,
    default: 0
  },
  
  lastUsedAt: Date,
  
  usageLogs: [{
    usedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    usedAt: { type: Date, default: Date.now },
    generatedDocumentPath: String,
    relatedFile: {
      fileType: {
        type: String,
        enum: ['case', 'execution', 'consultation']
      },
      fileId: Schema.Types.ObjectId
    },
    variables: {
      type: Map,
      of: Schema.Types.Mixed
    }
  }],
  
  tags: [{
    type: String,
    trim: true,
    index: true
  }],
  
  keywords: [{
    type: String,
    trim: true,
    index: true
  }],
  
  fileFormat: {
    type: String,
    enum: ['html', 'docx', 'pdf', 'txt'],
    default: 'html'
  },
  
  originalFileName: String,
  fileSize: Number,
  
  uyapCompatible: {
    type: Boolean,
    default: false
  },
  
  digitalSignatureRequired: {
    type: Boolean,
    default: false
  },
  
  courtTypes: [String],
  caseTypes: [String],
  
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
    completedAt: Date
  }],
  
  qualityChecks: [{
    checkType: { type: String, required: true },
    isPassed: { type: Boolean, required: true },
    checkedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    checkedAt: { type: Date, default: Date.now },
    notes: String
  }],
  
  status: {
    type: String,
    enum: Object.values(TemplateStatus),
    default: TemplateStatus.ACTIVE,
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
    avgGenerationTime: { type: Number, default: 0 },
    successRate: { type: Number, default: 100 },
    errorCount: { type: Number, default: 0 },
    lastError: String
  }

}, {
  timestamps: true,
  collection: 'document_templates'
});

// Indexes for efficient queries
DocumentTemplateSchema.index({ title: 'text', description: 'text', keywords: 'text' });
DocumentTemplateSchema.index({ templateType: 1, category: 1 });
DocumentTemplateSchema.index({ status: 1, isArchived: 1 });
DocumentTemplateSchema.index({ tags: 1 });
DocumentTemplateSchema.index({ createdBy: 1, createdAt: -1 });
DocumentTemplateSchema.index({ usageCount: -1 });
DocumentTemplateSchema.index({ lastUsedAt: -1 });

// Pre-save middleware
DocumentTemplateSchema.pre('save', function(next) {
  // Update usage count when template is used
  if (this.isModified('usageLogs')) {
    this.usageCount = this.usageLogs.length;
    if (this.usageLogs.length > 0) {
      this.lastUsedAt = this.usageLogs[this.usageLogs.length - 1].usedAt;
    }
  }
  
  next();
});

// Virtual for template complexity score
DocumentTemplateSchema.virtual('complexityScore').get(function() {
  const variableCount = this.variables.length;
  const sectionCount = this.sections.length;
  const workflowSteps = this.workflow.length;
  
  // Simple complexity calculation
  return (variableCount * 2) + (sectionCount * 1) + (workflowSteps * 3);
});

// Static method to find popular templates
DocumentTemplateSchema.statics.findPopular = function(limit = 10) {
  return this.find({ status: TemplateStatus.ACTIVE, isArchived: false })
    .sort({ usageCount: -1 })
    .limit(limit);
};

// Static method to find templates by category
DocumentTemplateSchema.statics.findByCategory = function(category: TemplateCategory) {
  return this.find({ 
    category, 
    status: TemplateStatus.ACTIVE, 
    isArchived: false 
  });
};

export const DocumentTemplate = mongoose.model<IDocumentTemplate>('DocumentTemplate', DocumentTemplateSchema);