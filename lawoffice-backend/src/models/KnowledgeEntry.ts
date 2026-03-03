import mongoose, { Schema, Document } from 'mongoose';

// Knowledge Entry Types
export enum KnowledgeType {
  LEGAL_ARTICLE = 'legal_article', // Hukuki makale
  CASE_LAW = 'case_law', // İçtihat
  LEGISLATION = 'legislation', // Mevzuat
  PROCEDURE_GUIDE = 'procedure_guide', // Usul rehberi
  PRECEDENT = 'precedent', // Emsal karar
  LEGAL_OPINION = 'legal_opinion', // Hukuki görüş
  TEMPLATE = 'template', // Şablon
  CHECKLIST = 'checklist', // Kontrol listesi
  FAQ = 'faq', // Sık sorulan sorular
  BEST_PRACTICE = 'best_practice', // En iyi uygulama
  TUTORIAL = 'tutorial', // Öğretici
  RESEARCH = 'research', // Araştırma
  REGULATION_ANALYSIS = 'regulation_analysis', // Mevzuat analizi
  COURT_PROCEDURE = 'court_procedure', // Mahkeme usulü
  DOCUMENTATION = 'documentation', // Dokümantasyon
  NEWS = 'news', // Haber
  UPDATE = 'update' // Güncelleme
}

// Knowledge Status
export enum KnowledgeStatus {
  DRAFT = 'draft', // Taslak
  REVIEW = 'review', // İncelemede
  APPROVED = 'approved', // Onaylandı
  PUBLISHED = 'published', // Yayınlandı
  UPDATED = 'updated', // Güncellendi
  ARCHIVED = 'archived', // Arşivlendi
  DEPRECATED = 'deprecated' // Kullanımdan kaldırıldı
}

// Access Level
export enum AccessLevel {
  PUBLIC = 'public', // Herkese açık
  INTERNAL = 'internal', // Dahili
  RESTRICTED = 'restricted', // Kısıtlı
  CONFIDENTIAL = 'confidential' // Gizli
}

// Content Format
export enum ContentFormat {
  MARKDOWN = 'markdown', // Markdown
  HTML = 'html', // HTML
  PLAIN_TEXT = 'plain_text', // Düz metin
  PDF = 'pdf', // PDF
  WORD = 'word', // Word
  PRESENTATION = 'presentation', // Sunum
  VIDEO = 'video', // Video
  AUDIO = 'audio' // Ses
}

// Legal Area
export enum LegalArea {
  HUKUK = 'hukuk', // Hukuk
  CEZA = 'ceza', // Ceza
  IDARI = 'idari', // İdari
  ICRA = 'icra', // İcra
  ANAYASA = 'anayasa', // Anayasa
  VERGI = 'vergi', // Vergi
  IS = 'is', // İş
  SOSYAL_GUVENLIK = 'sosyal_guvenlik', // Sosyal Güvenlik
  AILE = 'aile', // Aile
  TICARET = 'ticaret', // Ticaret
  BANKALAR = 'bankalar', // Bankalar
  SIGORTALAR = 'sigortalar', // Sigortalar
  EMLAK = 'emlak', // Emlak
  ENTELEKTUEL = 'entelektuel', // Entelektüel Mülkiyet
  CEZA_MUHAKEMESI = 'ceza_muhakemesi', // Ceza Muhakemesi
  HUKUK_MUHAKEMESI = 'hukuk_muhakemesi', // Hukuk Muhakemesi
  IDARI_YARGI = 'idari_yargi', // İdari Yargı
  ANAYASA_MAHKEMESI = 'anayasa_mahkemesi', // Anayasa Mahkemesi
  AIHM = 'aihm', // AİHM
  AB_HUKUKU = 'ab_hukuku', // AB Hukuku
  MILLETLERARASI = 'milletlerarasi' // Milletlerarası Hukuk
}

// Version Interface
interface IVersion {
  versionNumber: string;
  content: string;
  summary?: string;
  changes: string[];
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  approvedBy?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  isActive: boolean;
}

// Attachment Interface
interface IAttachment {
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  mimeType: string;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  downloadCount: number;
  description?: string;
  isPublic: boolean;
}

// Reference Interface
interface IReference {
  title: string;
  type: 'law' | 'regulation' | 'court_decision' | 'article' | 'book' | 'website' | 'other';
  url?: string;
  citation?: string;
  publicationDate?: Date;
  author?: string;
  publisher?: string;
  isbn?: string;
  doi?: string;
  notes?: string;
}

// Related Entry Interface
interface IRelatedEntry {
  entryId: mongoose.Types.ObjectId;
  relationType: 'related' | 'prerequisite' | 'follows' | 'supersedes' | 'contradicts' | 'supplements';
  description?: string;
}

// Review Interface
interface IReview {
  reviewer: mongoose.Types.ObjectId;
  rating: number; // 1-5
  comment?: string;
  isHelpful: boolean;
  reviewDate: Date;
  isVerified: boolean; // Verified reviewer
}

// Usage Statistics Interface
interface IUsageStats {
  viewCount: number;
  downloadCount: number;
  shareCount: number;
  favoriteCount: number;
  commentCount: number;
  averageRating: number;
  lastAccessed?: Date;
  popularKeywords: string[];
  userEngagement: {
    totalTimeSpent: number; // seconds
    averageSessionDuration: number; // seconds
    bounceRate: number; // percentage
  };
}

// Knowledge Entry Interface
export interface IKnowledgeEntry extends Document {
  // Basic Information
  title: string;
  subtitle?: string;
  description: string;
  content: string;
  contentFormat: ContentFormat;
  knowledgeType: KnowledgeType;
  
  // Legal Classification
  legalArea: LegalArea;
  subAreas: string[];
  jurisdiction?: string; // Yargı yetkisi (ulusal, bölgesel, vs.)
  
  // Categories and Tags
  category: string;
  subcategory?: string;
  tags: string[];
  keywords: string[];
  
  // Authoring and Attribution
  author: mongoose.Types.ObjectId;
  contributors: mongoose.Types.ObjectId[];
  reviewer?: mongoose.Types.ObjectId;
  
  // Version Control
  currentVersion: string;
  versions: IVersion[];
  isLatestVersion: boolean;
  
  // Status and Lifecycle
  status: KnowledgeStatus;
  accessLevel: AccessLevel;
  
  // Content Metadata
  language: string;
  wordCount: number;
  readingTime: number; // minutes
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  
  // Legal Specifics
  effectiveDate?: Date; // Yürürlük tarihi
  expiryDate?: Date; // Son geçerlilik tarihi
  lastUpdatedDate?: Date;
  legalReferences: string[]; // Kanun maddeleri
  courtDecisions: string[]; // Mahkeme kararları
  
  // Relationships
  relatedEntries: IRelatedEntry[];
  prerequisiteKnowledge: mongoose.Types.ObjectId[];
  followUpTopics: mongoose.Types.ObjectId[];
  
  // Attachments and Media
  attachments: IAttachment[];
  images: {
    fileName: string;
    filePath: string;
    caption?: string;
    altText?: string;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
  }[];
  
  // External References
  references: IReference[];
  
  // Quality and Review
  reviews: IReview[];
  qualityScore: number; // 0-100
  factChecked: boolean;
  factCheckedBy?: mongoose.Types.ObjectId;
  factCheckedAt?: Date;
  
  // Approval Workflow
  requiresApproval: boolean;
  approvalWorkflow: {
    step: number;
    approver: mongoose.Types.ObjectId;
    status: 'pending' | 'approved' | 'rejected';
    notes?: string;
    timestamp: Date;
  }[];
  
  finalApprover?: mongoose.Types.ObjectId;
  approvedAt?: Date;
  approvalNotes?: string;
  
  // Usage and Analytics
  usageStats: IUsageStats;
  
  // Search and Discovery
  searchableText: string;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords: string[];
  slug?: string;
  
  // Notifications and Alerts
  subscribers: mongoose.Types.ObjectId[];
  updateNotifications: {
    type: 'major' | 'minor' | 'correction';
    message: string;
    sentAt: Date;
    recipients: mongoose.Types.ObjectId[];
  }[];
  
  // Compliance and Legal
  complianceChecks: {
    checkType: string;
    status: 'passed' | 'failed' | 'warning';
    checkedBy: mongoose.Types.ObjectId;
    checkedAt: Date;
    notes?: string;
  }[];
  
  // Collaboration
  collaborators: {
    user: mongoose.Types.ObjectId;
    role: 'editor' | 'reviewer' | 'commenter' | 'viewer';
    permissions: string[];
    addedBy: mongoose.Types.ObjectId;
    addedAt: Date;
  }[];
  
  // Comments and Discussion
  comments: {
    author: mongoose.Types.ObjectId;
    content: string;
    isPrivate: boolean;
    replies: {
      author: mongoose.Types.ObjectId;
      content: string;
      createdAt: Date;
    }[];
    createdAt: Date;
    updatedAt: Date;
  }[];
  
  // Publishing and Distribution
  publishedAt?: Date;
  publishedBy?: mongoose.Types.ObjectId;
  distributionChannels: string[];
  isPublic: boolean;
  
  // Templates and Standards
  isTemplate: boolean;
  templateCategory?: string;
  standardCompliance: string[]; // ISO, COSO, vs.
  
  // Archive and Retention
  isArchived: boolean;
  archivedAt?: Date;
  archivedBy?: mongoose.Types.ObjectId;
  archiveReason?: string;
  retentionPeriod?: number; // years
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Performance Metrics
  performance: {
    loadTime: number; // milliseconds
    cacheHits: number;
    searchRanking: number;
    clickThroughRate: number;
    conversionRate: number;
  };
}

const KnowledgeEntrySchema = new Schema<IKnowledgeEntry>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
    index: true
  },
  
  subtitle: {
    type: String,
    trim: true,
    maxlength: 300
  },
  
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  
  content: {
    type: String,
    required: true
  },
  
  contentFormat: {
    type: String,
    enum: Object.values(ContentFormat),
    default: ContentFormat.MARKDOWN
  },
  
  knowledgeType: {
    type: String,
    enum: Object.values(KnowledgeType),
    required: true,
    index: true
  },
  
  legalArea: {
    type: String,
    enum: Object.values(LegalArea),
    required: true,
    index: true
  },
  
  subAreas: [{
    type: String,
    trim: true
  }],
  
  jurisdiction: {
    type: String,
    trim: true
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
  
  keywords: [{
    type: String,
    trim: true,
    index: true
  }],
  
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  contributors: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  reviewer: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  currentVersion: {
    type: String,
    default: '1.0'
  },
  
  versions: [{
    versionNumber: { type: String, required: true },
    content: { type: String, required: true },
    summary: String,
    changes: [String],
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: { type: Date, default: Date.now },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    approvedAt: Date,
    isActive: { type: Boolean, default: true }
  }],
  
  isLatestVersion: {
    type: Boolean,
    default: true
  },
  
  status: {
    type: String,
    enum: Object.values(KnowledgeStatus),
    default: KnowledgeStatus.DRAFT,
    index: true
  },
  
  accessLevel: {
    type: String,
    enum: Object.values(AccessLevel),
    default: AccessLevel.INTERNAL,
    index: true
  },
  
  language: {
    type: String,
    default: 'tr'
  },
  
  wordCount: {
    type: Number,
    default: 0
  },
  
  readingTime: {
    type: Number,
    default: 0
  },
  
  difficulty: {
    type: String,
    enum: ['beginner', 'intermediate', 'advanced', 'expert'],
    default: 'intermediate'
  },
  
  effectiveDate: Date,
  expiryDate: Date,
  lastUpdatedDate: Date,
  
  legalReferences: [String],
  courtDecisions: [String],
  
  relatedEntries: [{
    entryId: {
      type: Schema.Types.ObjectId,
      ref: 'KnowledgeEntry',
      required: true
    },
    relationType: {
      type: String,
      enum: ['related', 'prerequisite', 'follows', 'supersedes', 'contradicts', 'supplements'],
      required: true
    },
    description: String
  }],
  
  prerequisiteKnowledge: [{
    type: Schema.Types.ObjectId,
    ref: 'KnowledgeEntry'
  }],
  
  followUpTopics: [{
    type: Schema.Types.ObjectId,
    ref: 'KnowledgeEntry'
  }],
  
  attachments: [{
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: { type: Date, default: Date.now },
    downloadCount: { type: Number, default: 0 },
    description: String,
    isPublic: { type: Boolean, default: false }
  }],
  
  images: [{
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    caption: String,
    altText: String,
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    uploadedAt: { type: Date, default: Date.now }
  }],
  
  references: [{
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['law', 'regulation', 'court_decision', 'article', 'book', 'website', 'other'],
      required: true
    },
    url: String,
    citation: String,
    publicationDate: Date,
    author: String,
    publisher: String,
    isbn: String,
    doi: String,
    notes: String
  }],
  
  reviews: [{
    reviewer: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
      required: true
    },
    comment: String,
    isHelpful: { type: Boolean, default: true },
    reviewDate: { type: Date, default: Date.now },
    isVerified: { type: Boolean, default: false }
  }],
  
  qualityScore: {
    type: Number,
    min: 0,
    max: 100,
    default: 0
  },
  
  factChecked: {
    type: Boolean,
    default: false
  },
  
  factCheckedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  factCheckedAt: Date,
  
  requiresApproval: {
    type: Boolean,
    default: true
  },
  
  approvalWorkflow: [{
    step: { type: Number, required: true },
    approver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending'
    },
    notes: String,
    timestamp: { type: Date, default: Date.now }
  }],
  
  finalApprover: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  approvedAt: Date,
  approvalNotes: String,
  
  usageStats: {
    viewCount: { type: Number, default: 0 },
    downloadCount: { type: Number, default: 0 },
    shareCount: { type: Number, default: 0 },
    favoriteCount: { type: Number, default: 0 },
    commentCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    lastAccessed: Date,
    popularKeywords: [String],
    userEngagement: {
      totalTimeSpent: { type: Number, default: 0 },
      averageSessionDuration: { type: Number, default: 0 },
      bounceRate: { type: Number, default: 0 }
    }
  },
  
  searchableText: {
    type: String,
    index: 'text'
  },
  
  seoTitle: String,
  seoDescription: String,
  seoKeywords: [String],
  
  slug: {
    type: String,
    unique: true,
    sparse: true
  },
  
  subscribers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  updateNotifications: [{
    type: {
      type: String,
      enum: ['major', 'minor', 'correction'],
      required: true
    },
    message: { type: String, required: true },
    sentAt: { type: Date, default: Date.now },
    recipients: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }]
  }],
  
  complianceChecks: [{
    checkType: { type: String, required: true },
    status: {
      type: String,
      enum: ['passed', 'failed', 'warning'],
      required: true
    },
    checkedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    checkedAt: { type: Date, default: Date.now },
    notes: String
  }],
  
  collaborators: [{
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['editor', 'reviewer', 'commenter', 'viewer'],
      required: true
    },
    permissions: [String],
    addedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    addedAt: { type: Date, default: Date.now }
  }],
  
  comments: [{
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: { type: String, required: true },
    isPrivate: { type: Boolean, default: false },
    replies: [{
      author: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      content: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }],
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  }],
  
  publishedAt: Date,
  publishedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  distributionChannels: [String],
  
  isPublic: {
    type: Boolean,
    default: false
  },
  
  isTemplate: {
    type: Boolean,
    default: false
  },
  
  templateCategory: String,
  standardCompliance: [String],
  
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
  retentionPeriod: Number,
  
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
  
  performance: {
    loadTime: { type: Number, default: 0 },
    cacheHits: { type: Number, default: 0 },
    searchRanking: { type: Number, default: 0 },
    clickThroughRate: { type: Number, default: 0 },
    conversionRate: { type: Number, default: 0 }
  }

}, {
  timestamps: true,
  collection: 'knowledge_entries'
});

// Compound indexes for efficient queries
KnowledgeEntrySchema.index({ title: 'text', description: 'text', content: 'text', searchableText: 'text' });
KnowledgeEntrySchema.index({ knowledgeType: 1, legalArea: 1 });
KnowledgeEntrySchema.index({ status: 1, accessLevel: 1 });
KnowledgeEntrySchema.index({ category: 1, subcategory: 1 });
KnowledgeEntrySchema.index({ tags: 1 });
KnowledgeEntrySchema.index({ keywords: 1 });
KnowledgeEntrySchema.index({ author: 1, createdAt: -1 });
KnowledgeEntrySchema.index({ 'usageStats.viewCount': -1 });
KnowledgeEntrySchema.index({ 'usageStats.averageRating': -1 });
KnowledgeEntrySchema.index({ publishedAt: -1 });
KnowledgeEntrySchema.index({ lastUpdatedDate: -1 });

// Pre-save middleware
KnowledgeEntrySchema.pre('save', function(next) {
  // Update searchable text
  this.searchableText = this.title + ' ' + this.description + ' ' + 
                       this.content + ' ' + this.tags.join(' ') + ' ' + 
                       this.keywords.join(' ');
  
  // Calculate word count and reading time
  const plainText = this.content.replace(/<[^>]*>/g, ''); // Remove HTML tags
  this.wordCount = plainText.split(/\s+/).length;
  this.readingTime = Math.ceil(this.wordCount / 200); // 200 words per minute
  
  // Update comment count
  this.usageStats.commentCount = this.comments.length;
  
  // Calculate average rating
  if (this.reviews.length > 0) {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.usageStats.averageRating = totalRating / this.reviews.length;
  }
  
  // Generate slug if not exists
  if (!this.slug) {
    this.slug = this.title.toLowerCase()
      .replace(/[^a-z0-9\u00E0-\u00FC]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50);
  }
  
  // Update last updated date when content changes
  if (this.isModified('content')) {
    this.lastUpdatedDate = new Date();
  }
  
  next();
});

// Virtual for reading level
KnowledgeEntrySchema.virtual('readingLevel').get(function() {
  if (this.wordCount < 500) return 'Quick Read';
  if (this.wordCount < 1500) return 'Medium Read';
  if (this.wordCount < 3000) return 'Long Read';
  return 'Comprehensive Read';
});

// Method to add view
KnowledgeEntrySchema.methods.addView = function(userId?: string) {
  this.usageStats.viewCount++;
  this.usageStats.lastAccessed = new Date();
  
  if (userId) {
    // Add to analytics if tracking is enabled
    this.analytics = this.analytics || { uniqueViewers: [], viewHistory: [] };
    if (!this.analytics.uniqueViewers.includes(userId)) {
      this.analytics.uniqueViewers.push(userId);
    }
    this.analytics.viewHistory.push({
      user: userId,
      viewedAt: new Date()
    });
  }
  
  return this.save();
};

// Method to subscribe user
KnowledgeEntrySchema.methods.subscribe = function(userId: string) {
  if (!this.subscribers.includes(userId)) {
    this.subscribers.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Static method to find popular entries
KnowledgeEntrySchema.statics.findPopular = function(limit = 10, timeframe = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - timeframe);
  
  return this.find({
    status: KnowledgeStatus.PUBLISHED,
    isArchived: false,
    publishedAt: { $gte: startDate }
  })
  .sort({ 
    'usageStats.viewCount': -1, 
    'usageStats.averageRating': -1,
    'usageStats.favoriteCount': -1 
  })
  .limit(limit);
};

// Static method to search by legal area
KnowledgeEntrySchema.statics.findByLegalArea = function(legalArea: LegalArea, options = {}) {
  return this.find({
    legalArea,
    status: KnowledgeStatus.PUBLISHED,
    isArchived: false,
    ...options
  }).sort({ publishedAt: -1 });
};

// Static method to find related entries
KnowledgeEntrySchema.statics.findRelated = function(entryId: string, limit = 5) {
  return this.findById(entryId)
    .then((entry: any) => {
      if (!entry) return [];
      
      return this.find({
        $and: [
          { _id: { $ne: entryId } },
          { status: KnowledgeStatus.PUBLISHED },
          { isArchived: false },
          {
            $or: [
              { legalArea: entry.legalArea },
              { tags: { $in: entry.tags } },
              { keywords: { $in: entry.keywords } },
              { category: entry.category }
            ]
          }
        ]
      })
      .sort({ 'usageStats.viewCount': -1 })
      .limit(limit);
    });
};

export const KnowledgeEntry = mongoose.model<IKnowledgeEntry>('KnowledgeEntry', KnowledgeEntrySchema);