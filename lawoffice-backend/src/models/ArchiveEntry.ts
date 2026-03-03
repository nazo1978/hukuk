import mongoose, { Schema, Document } from 'mongoose';

// Archive Types
export enum ArchiveType {
  CASE_FILE = 'case_file', // Dava dosyası
  EXECUTION_FILE = 'execution_file', // İcra dosyası
  CONSULTATION_FILE = 'consultation_file', // Danışmanlık dosyası
  CLIENT_DOCUMENT = 'client_document', // Müvekkil belgesi
  COURT_DOCUMENT = 'court_document', // Mahkeme belgesi
  CONTRACT = 'contract', // Sözleşme
  CORRESPONDENCE = 'correspondence', // Yazışma
  FINANCIAL_DOCUMENT = 'financial_document', // Mali belge
  LEGAL_OPINION = 'legal_opinion', // Hukuki görüş
  EXPERT_REPORT = 'expert_report', // Bilirkişi raporu
  POWER_OF_ATTORNEY = 'power_of_attorney', // Vekaletname
  COURT_DECISION = 'court_decision', // Mahkeme kararı
  REGULATION = 'regulation', // Mevzuat
  PRECEDENT = 'precedent', // İçtihat
  TEMPLATE = 'template', // Şablon
  BACKUP = 'backup', // Yedek
  OTHER = 'other' // Diğer
}

// Archive Status
export enum ArchiveStatus {
  ACTIVE = 'active', // Aktif
  INACTIVE = 'inactive', // Pasif
  INDEXED = 'indexed', // İndekslenmiş
  MIGRATED = 'migrated', // Taşınmış
  CORRUPTED = 'corrupted', // Bozuk
  PENDING_DELETION = 'pending_deletion', // Silinmeyi bekliyor
  DELETED = 'deleted' // Silinmiş
}

// Storage Type
export enum StorageType {
  LOCAL = 'local', // Yerel depolama
  CLOUD = 'cloud', // Bulut depolama
  EXTERNAL = 'external', // Harici depolama
  HYBRID = 'hybrid' // Hibrit depolama
}

// Access Level
export enum AccessLevel {
  PUBLIC = 'public', // Herkese açık
  INTERNAL = 'internal', // Dahili
  CONFIDENTIAL = 'confidential', // Gizli
  RESTRICTED = 'restricted', // Kısıtlı
  CLASSIFIED = 'classified' // Sınıflandırılmış
}

// File Metadata Interface
interface IFileMetadata {
  fileName: string;
  originalFileName: string;
  fileSize: number;
  fileType: string;
  mimeType: string;
  extension: string;
  encoding?: string;
  checksum: string; // MD5 or SHA256 hash
  version: string;
  isEncrypted: boolean;
  encryptionType?: string;
}

// Storage Location Interface
interface IStorageLocation {
  storageType: StorageType;
  path: string;
  serverId?: string;
  bucketName?: string;
  region?: string;
  backupLocations: {
    path: string;
    storageType: StorageType;
    lastBackupDate: Date;
    isActive: boolean;
  }[];
}

// Access Control Interface
interface IAccessControl {
  accessLevel: AccessLevel;
  allowedRoles: string[];
  allowedUsers: mongoose.Types.ObjectId[];
  deniedUsers: mongoose.Types.ObjectId[];
  requiresApproval: boolean;
  approver?: mongoose.Types.ObjectId;
  expiryDate?: Date;
  downloadLimit?: number;
  currentDownloads: number;
}

// Indexing Information Interface
interface IIndexingInfo {
  isIndexed: boolean;
  indexedAt?: Date;
  indexedBy?: mongoose.Types.ObjectId;
  extractedText?: string;
  ocrText?: string;
  keywords: string[];
  entities: {
    type: string; // person, organization, location, date, etc.
    value: string;
    confidence: number;
  }[];
  summary?: string;
  language?: string;
}

// Retention Policy Interface
interface IRetentionPolicy {
  retentionPeriod: number; // Years
  isSubjectToRetention: boolean;
  retentionStartDate: Date;
  retentionEndDate: Date;
  legalBasis?: string;
  canBeDestroyed: boolean;
  destructionDate?: Date;
  destructionMethod?: string;
  witnessRequired: boolean;
}

// Archive Entry Interface
export interface IArchiveEntry extends Document {
  // Basic Information
  title: string;
  description?: string;
  archiveType: ArchiveType;
  
  // File Information
  fileMetadata: IFileMetadata[];
  
  // Storage Information
  storageLocation: IStorageLocation;
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Categorization
  category: string;
  subcategory?: string;
  tags: string[];
  
  // Legal Classification
  legalCategory?: {
    area: 'hukuk' | 'ceza' | 'idari' | 'icra';
    subArea?: string;
    lawReferences: string[];
    courtType?: string;
    jurisdiction?: string;
  };
  
  // Access Control
  accessControl: IAccessControl;
  
  // Indexing and Search
  indexing: IIndexingInfo;
  
  // Version Control
  version: string;
  previousVersions: {
    version: string;
    fileMetadata: IFileMetadata;
    archivedAt: Date;
    archivedBy: mongoose.Types.ObjectId;
    changeLog?: string;
  }[];
  
  // Retention Management
  retentionPolicy: IRetentionPolicy;
  
  // Quality Control
  qualityChecks: {
    checkType: string;
    isPassed: boolean;
    checkedBy: mongoose.Types.ObjectId;
    checkedAt: Date;
    notes?: string;
    issues?: string[];
  }[];
  
  // Audit Trail
  auditTrail: {
    action: 'create' | 'read' | 'update' | 'delete' | 'download' | 'share' | 'restore';
    performedBy: mongoose.Types.ObjectId;
    performedAt: Date;
    ipAddress?: string;
    userAgent?: string;
    notes?: string;
    metadata?: object;
  }[];
  
  // Migration Information
  migrationInfo?: {
    sourceSystem?: string;
    migrationDate?: Date;
    migrationBatch?: string;
    migrationNotes?: string;
    originalLocation?: string;
    migrationStatus: 'pending' | 'completed' | 'failed';
  };
  
  // Compliance
  compliance: {
    gdprCompliant: boolean;
    kvkkCompliant: boolean;
    retentionCompliant: boolean;
    lastComplianceCheck: Date;
    complianceNotes?: string;
    dataSubjects?: mongoose.Types.ObjectId[]; // Data subjects affected
  };
  
  // Relationships
  relationships: {
    relatedArchiveId: mongoose.Types.ObjectId;
    relationshipType: 'parent' | 'child' | 'related' | 'superseded_by' | 'supersedes';
    description?: string;
  }[];
  
  // Physical Storage (if applicable)
  physicalStorage?: {
    location: string;
    boxNumber?: string;
    shelfNumber?: string;
    folderNumber?: string;
    physicalCondition: 'excellent' | 'good' | 'fair' | 'poor' | 'damaged';
    lastPhysicalCheck?: Date;
    storageNotes?: string;
  };
  
  // Search and Discovery
  searchableContent: {
    title: string;
    content: string;
    metadata: string;
    lastIndexed: Date;
    searchScore?: number;
  };
  
  // Statistics
  statistics: {
    viewCount: number;
    downloadCount: number;
    shareCount: number;
    lastAccessed?: Date;
    mostActiveUser?: mongoose.Types.ObjectId;
    accessFrequency: number; // Per month
  };
  
  // Notifications
  notifications: {
    expiryWarning: {
      isEnabled: boolean;
      warningDays: number[];
      lastWarningDate?: Date;
    };
    accessAlerts: {
      isEnabled: boolean;
      alertOnDownload: boolean;
      alertOnShare: boolean;
      alertRecipients: mongoose.Types.ObjectId[];
    };
  };
  
  // Status and Metadata
  status: ArchiveStatus;
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: mongoose.Types.ObjectId;
  deleteReason?: string;
  
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  archivedAt: Date;
  lastAccessedAt?: Date;
  
  // Recovery Information
  recovery: {
    isRecoverable: boolean;
    recoveryDeadline?: Date;
    recoveryMethod?: string;
    backupVerified: boolean;
    lastBackupVerification?: Date;
  };
}

const ArchiveEntrySchema = new Schema<IArchiveEntry>({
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
  
  archiveType: {
    type: String,
    enum: Object.values(ArchiveType),
    required: true,
    index: true
  },
  
  fileMetadata: [{
    fileName: { type: String, required: true },
    originalFileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    fileType: { type: String, required: true },
    mimeType: { type: String, required: true },
    extension: { type: String, required: true },
    encoding: String,
    checksum: { type: String, required: true },
    version: { type: String, default: '1.0' },
    isEncrypted: { type: Boolean, default: false },
    encryptionType: String
  }],
  
  storageLocation: {
    storageType: {
      type: String,
      enum: Object.values(StorageType),
      required: true
    },
    path: { type: String, required: true },
    serverId: String,
    bucketName: String,
    region: String,
    backupLocations: [{
      path: { type: String, required: true },
      storageType: {
        type: String,
        enum: Object.values(StorageType),
        required: true
      },
      lastBackupDate: { type: Date, required: true },
      isActive: { type: Boolean, default: true }
    }]
  },
  
  relatedFile: {
    fileType: {
      type: String,
      enum: ['case', 'execution', 'consultation']
    },
    fileId: Schema.Types.ObjectId,
    fileName: String
  },
  
  relatedClient: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    index: true
  },
  
  category: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  
  subcategory: {
    type: String,
    trim: true,
    index: true
  },
  
  tags: [{
    type: String,
    trim: true,
    index: true
  }],
  
  legalCategory: {
    area: {
      type: String,
      enum: ['hukuk', 'ceza', 'idari', 'icra']
    },
    subArea: String,
    lawReferences: [String],
    courtType: String,
    jurisdiction: String
  },
  
  accessControl: {
    accessLevel: {
      type: String,
      enum: Object.values(AccessLevel),
      default: AccessLevel.INTERNAL
    },
    allowedRoles: [{
      type: String,
      enum: ['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'intern']
    }],
    allowedUsers: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    deniedUsers: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    requiresApproval: { type: Boolean, default: false },
    approver: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    expiryDate: Date,
    downloadLimit: Number,
    currentDownloads: { type: Number, default: 0 }
  },
  
  indexing: {
    isIndexed: { type: Boolean, default: false },
    indexedAt: Date,
    indexedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    extractedText: String,
    ocrText: String,
    keywords: [String],
    entities: [{
      type: { type: String, required: true },
      value: { type: String, required: true },
      confidence: { type: Number, min: 0, max: 1 }
    }],
    summary: String,
    language: String
  },
  
  version: {
    type: String,
    default: '1.0'
  },
  
  previousVersions: [{
    version: { type: String, required: true },
    fileMetadata: {
      fileName: String,
      originalFileName: String,
      fileSize: Number,
      fileType: String,
      mimeType: String,
      extension: String,
      checksum: String
    },
    archivedAt: { type: Date, required: true },
    archivedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changeLog: String
  }],
  
  retentionPolicy: {
    retentionPeriod: { type: Number, required: true }, // Years
    isSubjectToRetention: { type: Boolean, default: true },
    retentionStartDate: { type: Date, required: true },
    retentionEndDate: { type: Date, required: true },
    legalBasis: String,
    canBeDestroyed: { type: Boolean, default: false },
    destructionDate: Date,
    destructionMethod: String,
    witnessRequired: { type: Boolean, default: false }
  },
  
  qualityChecks: [{
    checkType: { type: String, required: true },
    isPassed: { type: Boolean, required: true },
    checkedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    checkedAt: { type: Date, default: Date.now },
    notes: String,
    issues: [String]
  }],
  
  auditTrail: [{
    action: {
      type: String,
      enum: ['create', 'read', 'update', 'delete', 'download', 'share', 'restore'],
      required: true
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    performedAt: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String,
    notes: String,
    metadata: Schema.Types.Mixed
  }],
  
  migrationInfo: {
    sourceSystem: String,
    migrationDate: Date,
    migrationBatch: String,
    migrationNotes: String,
    originalLocation: String,
    migrationStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed'],
      default: 'completed'
    }
  },
  
  compliance: {
    gdprCompliant: { type: Boolean, default: true },
    kvkkCompliant: { type: Boolean, default: true },
    retentionCompliant: { type: Boolean, default: true },
    lastComplianceCheck: { type: Date, default: Date.now },
    complianceNotes: String,
    dataSubjects: [{
      type: Schema.Types.ObjectId,
      ref: 'Client'
    }]
  },
  
  relationships: [{
    relatedArchiveId: {
      type: Schema.Types.ObjectId,
      ref: 'ArchiveEntry',
      required: true
    },
    relationshipType: {
      type: String,
      enum: ['parent', 'child', 'related', 'superseded_by', 'supersedes'],
      required: true
    },
    description: String
  }],
  
  physicalStorage: {
    location: String,
    boxNumber: String,
    shelfNumber: String,
    folderNumber: String,
    physicalCondition: {
      type: String,
      enum: ['excellent', 'good', 'fair', 'poor', 'damaged'],
      default: 'good'
    },
    lastPhysicalCheck: Date,
    storageNotes: String
  },
  
  searchableContent: {
    title: { type: String, required: true },
    content: { type: String, default: '' },
    metadata: { type: String, default: '' },
    lastIndexed: { type: Date, default: Date.now },
    searchScore: Number
  },
  
  statistics: {
    viewCount: { type: Number, default: 0 },
    downloadCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    lastAccessed: Date,
    mostActiveUser: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    accessFrequency: { type: Number, default: 0 }
  },
  
  notifications: {
    expiryWarning: {
      isEnabled: { type: Boolean, default: true },
      warningDays: { type: [Number], default: [30, 7, 1] },
      lastWarningDate: Date
    },
    accessAlerts: {
      isEnabled: { type: Boolean, default: false },
      alertOnDownload: { type: Boolean, default: false },
      alertOnShare: { type: Boolean, default: false },
      alertRecipients: [{
        type: Schema.Types.ObjectId,
        ref: 'User'
      }]
    }
  },
  
  status: {
    type: String,
    enum: Object.values(ArchiveStatus),
    default: ArchiveStatus.ACTIVE,
    index: true
  },
  
  isDeleted: {
    type: Boolean,
    default: false,
    index: true
  },
  
  deletedAt: Date,
  deletedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  deleteReason: String,
  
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
  
  archivedAt: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  lastAccessedAt: Date,
  
  recovery: {
    isRecoverable: { type: Boolean, default: true },
    recoveryDeadline: Date,
    recoveryMethod: String,
    backupVerified: { type: Boolean, default: false },
    lastBackupVerification: Date
  }

}, {
  timestamps: true,
  collection: 'archive_entries'
});

// Compound indexes for efficient queries
ArchiveEntrySchema.index({ title: 'text', description: 'text', 'searchableContent.content': 'text' });
ArchiveEntrySchema.index({ archiveType: 1, category: 1 });
ArchiveEntrySchema.index({ status: 1, isDeleted: 1 });
ArchiveEntrySchema.index({ 'accessControl.accessLevel': 1 });
ArchiveEntrySchema.index({ 'retentionPolicy.retentionEndDate': 1 });
ArchiveEntrySchema.index({ tags: 1 });
ArchiveEntrySchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });
ArchiveEntrySchema.index({ relatedClient: 1 });
ArchiveEntrySchema.index({ archivedAt: -1 });
ArchiveEntrySchema.index({ lastAccessedAt: -1 });

// Pre-save middleware
ArchiveEntrySchema.pre('save', function(next) {
  // Update searchable content
  this.searchableContent.title = this.title;
  this.searchableContent.content = this.description || '';
  this.searchableContent.metadata = this.tags.join(' ') + ' ' + this.category;
  this.searchableContent.lastIndexed = new Date();
  
  // Calculate retention end date
  if (this.retentionPolicy && this.retentionPolicy.retentionStartDate) {
    const endDate = new Date(this.retentionPolicy.retentionStartDate);
    endDate.setFullYear(endDate.getFullYear() + this.retentionPolicy.retentionPeriod);
    this.retentionPolicy.retentionEndDate = endDate;
  }
  
  next();
});

// Virtual for retention status
ArchiveEntrySchema.virtual('retentionStatus').get(function() {
  if (!this.retentionPolicy) return 'unknown';
  
  const now = new Date();
  const endDate = this.retentionPolicy.retentionEndDate;
  
  if (endDate <= now) {
    return this.retentionPolicy.canBeDestroyed ? 'can_be_destroyed' : 'retention_expired';
  }
  
  const daysUntilExpiry = Math.ceil((endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry <= 30) return 'expiring_soon';
  if (daysUntilExpiry <= 90) return 'expiring_warning';
  
  return 'active';
});

// Virtual for file size total
ArchiveEntrySchema.virtual('totalFileSize').get(function() {
  return this.fileMetadata.reduce((total, file) => total + file.fileSize, 0);
});

// Method to add audit log entry
ArchiveEntrySchema.methods.addAuditEntry = function(action: string, userId: string, metadata?: any) {
  this.auditTrail.push({
    action,
    performedBy: userId,
    performedAt: new Date(),
    metadata
  });
  
  // Update statistics
  if (action === 'read') {
    this.statistics.viewCount++;
    this.lastAccessedAt = new Date();
  } else if (action === 'download') {
    this.statistics.downloadCount++;
    this.accessControl.currentDownloads++;
  } else if (action === 'share') {
    this.statistics.shareCount++;
  }
  
  return this.save();
};

// Static method to find expiring documents
ArchiveEntrySchema.statics.findExpiring = function(days = 30) {
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    'retentionPolicy.retentionEndDate': { $lte: futureDate },
    'retentionPolicy.isSubjectToRetention': true,
    status: ArchiveStatus.ACTIVE,
    isDeleted: false
  });
};

// Static method to find by content
ArchiveEntrySchema.statics.searchContent = function(query: string, options = {}) {
  return this.find({
    $text: { $search: query },
    status: ArchiveStatus.ACTIVE,
    isDeleted: false,
    ...options
  }).sort({ score: { $meta: 'textScore' } });
};

export const ArchiveEntry = mongoose.model<IArchiveEntry>('ArchiveEntry', ArchiveEntrySchema);
