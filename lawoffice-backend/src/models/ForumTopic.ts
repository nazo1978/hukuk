import mongoose, { Schema, Document } from 'mongoose';

// Forum Topic Types
export enum TopicType {
  GENERAL = 'general', // Genel
  LEGAL_QUESTION = 'legal_question', // Hukuki soru
  CASE_DISCUSSION = 'case_discussion', // Dava tartışması
  PRECEDENT_ANALYSIS = 'precedent_analysis', // İçtihat analizi
  LEGISLATION_UPDATE = 'legislation_update', // Mevzuat güncellemesi
  PRACTICE_TIP = 'practice_tip', // Uygulama ipucu
  CLIENT_MANAGEMENT = 'client_management', // Müvekkil yönetimi
  COURT_PROCEDURE = 'court_procedure', // Mahkeme usulü
  TECHNICAL_SUPPORT = 'technical_support', // Teknik destek
  ANNOUNCEMENT = 'announcement', // Duyuru
  POLL = 'poll', // Anket
  EVENT = 'event', // Etkinlik
  RESOURCE_SHARING = 'resource_sharing' // Kaynak paylaşımı
}

// Topic Status
export enum TopicStatus {
  OPEN = 'open', // Açık
  CLOSED = 'closed', // Kapalı
  LOCKED = 'locked', // Kilitli
  PINNED = 'pinned', // Sabitlenmiş
  ARCHIVED = 'archived', // Arşivlenmiş
  DELETED = 'deleted' // Silinmiş
}

// Post Status
export enum PostStatus {
  ACTIVE = 'active', // Aktif
  EDITED = 'edited', // Düzenlenmiş
  DELETED = 'deleted', // Silinmiş
  HIDDEN = 'hidden', // Gizlenmiş
  FLAGGED = 'flagged', // İşaretlenmiş
  APPROVED = 'approved', // Onaylanmış
  PENDING = 'pending' // Beklemede
}

// Reaction Types
export enum ReactionType {
  LIKE = 'like', // Beğeni
  DISLIKE = 'dislike', // Beğenmeme
  HELPFUL = 'helpful', // Faydalı
  INSIGHTFUL = 'insightful', // İçgörülü
  AGREE = 'agree', // Katılıyorum
  DISAGREE = 'disagree', // Katılmıyorum
  THANKS = 'thanks', // Teşekkür
  QUESTION = 'question' // Soru
}

// Poll Option Interface
interface IPollOption {
  text: string;
  votes: mongoose.Types.ObjectId[];
  voteCount: number;
}

// Attachment Interface
interface IAttachment {
  fileName: string;
  filePath: string;
  fileType: string;
  fileSize: number;
  uploadedBy: mongoose.Types.ObjectId;
  uploadedAt: Date;
  downloadCount: number;
}

// Reaction Interface
interface IReaction {
  user: mongoose.Types.ObjectId;
  type: ReactionType;
  createdAt: Date;
}

// Edit History Interface
interface IEditHistory {
  editedBy: mongoose.Types.ObjectId;
  editedAt: Date;
  previousContent: string;
  reason?: string;
}

// Forum Post Interface
interface IForumPost {
  author: mongoose.Types.ObjectId;
  content: string;
  htmlContent?: string; // Rich text content
  attachments: IAttachment[];
  reactions: IReaction[];
  mentions: mongoose.Types.ObjectId[]; // Mentioned users
  isAnswer: boolean; // Is this post marked as answer
  answerScore: number; // Score if marked as answer
  position: number; // Position in thread
  
  // Moderation
  status: PostStatus;
  moderatedBy?: mongoose.Types.ObjectId;
  moderationReason?: string;
  moderatedAt?: Date;
  
  // Editing
  isEdited: boolean;
  editHistory: IEditHistory[];
  lastEditedAt?: Date;
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  ipAddress?: string;
  userAgent?: string;
}

// Forum Topic Interface
export interface IForumTopic extends Document {
  // Basic Information
  title: string;
  description?: string;
  topicType: TopicType;
  
  // Content
  posts: IForumPost[];
  firstPost: IForumPost; // Original post
  lastPost?: IForumPost; // Last reply
  
  // Author and Moderation
  author: mongoose.Types.ObjectId;
  moderators: mongoose.Types.ObjectId[];
  
  // Status and Visibility
  status: TopicStatus;
  isPrivate: boolean;
  allowedUsers: mongoose.Types.ObjectId[];
  allowedRoles: string[];
  
  // Categories and Tags
  category: string;
  subcategory?: string;
  tags: string[];
  
  // Statistics
  viewCount: number;
  replyCount: number;
  participantCount: number;
  lastActivity: Date;
  
  // Featured and Priority
  isPinned: boolean;
  pinnedUntil?: Date;
  pinnedBy?: mongoose.Types.ObjectId;
  priority: number; // Higher numbers = higher priority
  
  // Voting and Polls
  isPoll: boolean;
  pollOptions: IPollOption[];
  pollSettings?: {
    allowMultipleChoices: boolean;
    showResults: 'always' | 'after_vote' | 'after_close';
    closeDate?: Date;
    isAnonymous: boolean;
  };
  
  // Best Answer
  hasAcceptedAnswer: boolean;
  acceptedAnswer?: mongoose.Types.ObjectId; // Post ID
  acceptedBy?: mongoose.Types.ObjectId;
  acceptedAt?: Date;
  
  // Subscription and Notifications
  subscribers: mongoose.Types.ObjectId[];
  notificationSettings: {
    notifyOnReply: boolean;
    notifyOnReaction: boolean;
    notifyOnMention: boolean;
  };
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  relatedTopics: mongoose.Types.ObjectId[];
  
  // Legal Context
  legalContext?: {
    area: 'hukuk' | 'ceza' | 'idari' | 'icra';
    lawReferences: string[];
    courtType?: string;
    caseTypes: string[];
  };
  
  // Attachments and Resources
  sharedResources: {
    title: string;
    description?: string;
    url?: string;
    filePath?: string;
    sharedBy: mongoose.Types.ObjectId;
    sharedAt: Date;
    downloadCount: number;
  }[];
  
  // Analytics
  analytics: {
    uniqueViewers: mongoose.Types.ObjectId[];
    viewHistory: {
      user: mongoose.Types.ObjectId;
      viewedAt: Date;
      duration?: number; // seconds
    }[];
    engagementScore: number;
    responseRate: number;
  };
  
  // Moderation History
  moderationHistory: {
    action: 'pin' | 'unpin' | 'lock' | 'unlock' | 'close' | 'reopen' | 'move' | 'delete' | 'restore';
    moderator: mongoose.Types.ObjectId;
    timestamp: Date;
    reason?: string;
    previousValue?: any;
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
  
  // Search and SEO
  searchableContent: string;
  seoTitle?: string;
  seoDescription?: string;
  slug?: string;
}

const ForumTopicSchema = new Schema<IForumTopic>({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200,
    index: true
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  
  topicType: {
    type: String,
    enum: Object.values(TopicType),
    default: TopicType.GENERAL,
    index: true
  },
  
  posts: [{
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: { type: String, required: true },
    htmlContent: String,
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
      downloadCount: { type: Number, default: 0 }
    }],
    reactions: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      type: {
        type: String,
        enum: Object.values(ReactionType),
        required: true
      },
      createdAt: { type: Date, default: Date.now }
    }],
    mentions: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    isAnswer: { type: Boolean, default: false },
    answerScore: { type: Number, default: 0 },
    position: { type: Number, required: true },
    status: {
      type: String,
      enum: Object.values(PostStatus),
      default: PostStatus.ACTIVE
    },
    moderatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    moderationReason: String,
    moderatedAt: Date,
    isEdited: { type: Boolean, default: false },
    editHistory: [{
      editedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      editedAt: { type: Date, default: Date.now },
      previousContent: { type: String, required: true },
      reason: String
    }],
    lastEditedAt: Date,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    ipAddress: String,
    userAgent: String
  }],
  
  firstPost: {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: { type: String, required: true },
    htmlContent: String,
    attachments: [{
      fileName: String,
      filePath: String,
      fileType: String,
      fileSize: Number,
      uploadedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      uploadedAt: Date,
      downloadCount: { type: Number, default: 0 }
    }],
    reactions: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      type: {
        type: String,
        enum: Object.values(ReactionType)
      },
      createdAt: Date
    }],
    mentions: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    createdAt: { type: Date, default: Date.now }
  },
  
  lastPost: {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: Date
  },
  
  author: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  
  moderators: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  status: {
    type: String,
    enum: Object.values(TopicStatus),
    default: TopicStatus.OPEN,
    index: true
  },
  
  isPrivate: {
    type: Boolean,
    default: false
  },
  
  allowedUsers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  allowedRoles: [{
    type: String,
    enum: ['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'intern']
  }],
  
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
  
  viewCount: {
    type: Number,
    default: 0
  },
  
  replyCount: {
    type: Number,
    default: 0
  },
  
  participantCount: {
    type: Number,
    default: 1
  },
  
  lastActivity: {
    type: Date,
    default: Date.now,
    index: true
  },
  
  isPinned: {
    type: Boolean,
    default: false,
    index: true
  },
  
  pinnedUntil: Date,
  pinnedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  
  priority: {
    type: Number,
    default: 0,
    index: true
  },
  
  isPoll: {
    type: Boolean,
    default: false
  },
  
  pollOptions: [{
    text: { type: String, required: true },
    votes: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    voteCount: { type: Number, default: 0 }
  }],
  
  pollSettings: {
    allowMultipleChoices: { type: Boolean, default: false },
    showResults: {
      type: String,
      enum: ['always', 'after_vote', 'after_close'],
      default: 'after_vote'
    },
    closeDate: Date,
    isAnonymous: { type: Boolean, default: false }
  },
  
  hasAcceptedAnswer: {
    type: Boolean,
    default: false
  },
  
  acceptedAnswer: Schema.Types.ObjectId,
  acceptedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  acceptedAt: Date,
  
  subscribers: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  
  notificationSettings: {
    notifyOnReply: { type: Boolean, default: true },
    notifyOnReaction: { type: Boolean, default: false },
    notifyOnMention: { type: Boolean, default: true }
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
    ref: 'Client'
  },
  
  relatedTopics: [{
    type: Schema.Types.ObjectId,
    ref: 'ForumTopic'
  }],
  
  legalContext: {
    area: {
      type: String,
      enum: ['hukuk', 'ceza', 'idari', 'icra']
    },
    lawReferences: [String],
    courtType: String,
    caseTypes: [String]
  },
  
  sharedResources: [{
    title: { type: String, required: true },
    description: String,
    url: String,
    filePath: String,
    sharedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    sharedAt: { type: Date, default: Date.now },
    downloadCount: { type: Number, default: 0 }
  }],
  
  analytics: {
    uniqueViewers: [{
      type: Schema.Types.ObjectId,
      ref: 'User'
    }],
    viewHistory: [{
      user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      viewedAt: { type: Date, default: Date.now },
      duration: Number
    }],
    engagementScore: { type: Number, default: 0 },
    responseRate: { type: Number, default: 0 }
  },
  
  moderationHistory: [{
    action: {
      type: String,
      enum: ['pin', 'unpin', 'lock', 'unlock', 'close', 'reopen', 'move', 'delete', 'restore'],
      required: true
    },
    moderator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: { type: Date, default: Date.now },
    reason: String,
    previousValue: Schema.Types.Mixed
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
  
  searchableContent: {
    type: String,
    index: 'text'
  },
  
  seoTitle: String,
  seoDescription: String,
  slug: {
    type: String,
    unique: true,
    sparse: true
  }

}, {
  timestamps: true,
  collection: 'forum_topics'
});

// Indexes for efficient queries
ForumTopicSchema.index({ title: 'text', description: 'text', searchableContent: 'text' });
ForumTopicSchema.index({ category: 1, subcategory: 1 });
ForumTopicSchema.index({ status: 1, isPinned: -1, lastActivity: -1 });
ForumTopicSchema.index({ topicType: 1, category: 1 });
ForumTopicSchema.index({ author: 1, createdAt: -1 });
ForumTopicSchema.index({ tags: 1 });
ForumTopicSchema.index({ viewCount: -1 });
ForumTopicSchema.index({ replyCount: -1 });

// Pre-save middleware
ForumTopicSchema.pre('save', function(next) {
  // Update searchable content
  this.searchableContent = this.title + ' ' + (this.description || '') + ' ' + 
                          this.tags.join(' ') + ' ' + this.firstPost.content;
  
  // Update reply count
  this.replyCount = Math.max(0, this.posts.length - 1);
  
  // Update participant count
  const participants = new Set();
  participants.add(this.author.toString());
  this.posts.forEach(post => participants.add(post.author.toString()));
  this.participantCount = participants.size;
  
  // Update last activity
  if (this.posts.length > 0) {
    const lastPost = this.posts[this.posts.length - 1];
    this.lastActivity = lastPost.createdAt;
    this.lastPost = {
      author: lastPost.author,
      content: lastPost.content.substring(0, 100) + (lastPost.content.length > 100 ? '...' : ''),
      createdAt: lastPost.createdAt
    } as any;
  }
  
  // Generate slug if not exists
  if (!this.slug) {
    this.slug = this.title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .substring(0, 50);
  }
  
  next();
});

// Virtual for engagement rate
ForumTopicSchema.virtual('engagementRate').get(function() {
  if (this.viewCount === 0) return 0;
  return (this.replyCount / this.viewCount) * 100;
});

// Method to add reaction to a post
ForumTopicSchema.methods.addReaction = function(postIndex: number, userId: string, reactionType: ReactionType) {
  if (this.posts[postIndex]) {
    // Remove existing reaction from this user
    this.posts[postIndex].reactions = this.posts[postIndex].reactions.filter(
      (reaction: any) => reaction.user.toString() !== userId
    );
    
    // Add new reaction
    this.posts[postIndex].reactions.push({
      user: userId,
      type: reactionType,
      createdAt: new Date()
    });
    
    return this.save();
  }
  throw new Error('Post not found');
};

// Method to subscribe user to topic
ForumTopicSchema.methods.subscribe = function(userId: string) {
  if (!this.subscribers.includes(userId)) {
    this.subscribers.push(userId);
    return this.save();
  }
  return Promise.resolve(this);
};

// Static method to find trending topics
ForumTopicSchema.statics.findTrending = function(days = 7, limit = 10) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return this.find({
    status: TopicStatus.OPEN,
    isArchived: false,
    lastActivity: { $gte: startDate }
  })
  .sort({ viewCount: -1, replyCount: -1, lastActivity: -1 })
  .limit(limit);
};

// Static method to find unanswered questions
ForumTopicSchema.statics.findUnanswered = function() {
  return this.find({
    topicType: TopicType.LEGAL_QUESTION,
    status: TopicStatus.OPEN,
    hasAcceptedAnswer: false,
    replyCount: { $lte: 2 },
    isArchived: false
  })
  .sort({ createdAt: -1 });
};

export const ForumTopic = mongoose.model<IForumTopic>('ForumTopic', ForumTopicSchema);