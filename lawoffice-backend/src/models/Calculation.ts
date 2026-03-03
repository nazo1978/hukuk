import mongoose, { Schema, Document } from 'mongoose';

// Calculation Types
export enum CalculationType {
  LAWYER_FEE = 'lawyer_fee', // Avukatlık ücreti
  COURT_FEE = 'court_fee', // Harç hesabı
  EXECUTION_FEE = 'execution_fee', // İcra ücreti
  ARBITRATION_FEE = 'arbitration_fee', // Arabuluculuk ücreti
  EXPERT_FEE = 'expert_fee', // Bilirkişi ücreti
  EXPENSE_CALCULATION = 'expense_calculation', // Masraf hesabı
  INTEREST_CALCULATION = 'interest_calculation', // Faiz hesabı
  INHERITANCE_CALCULATION = 'inheritance_calculation', // Miras payı hesabı
  SEVERANCE_CALCULATION = 'severance_calculation', // Kıdem tazminatı
  NOTICE_COMPENSATION = 'notice_compensation', // İhbar tazminatı
  ANNUAL_LEAVE_PAY = 'annual_leave_pay', // Yıllık izin ücreti
  OVERTIME_CALCULATION = 'overtime_calculation', // Fazla mesai
  PENALTY_CALCULATION = 'penalty_calculation', // Ceza hesabı
  TAX_CALCULATION = 'tax_calculation', // Vergi hesabı
  TIME_CALCULATION = 'time_calculation', // Süre hesabı
  AGE_CALCULATION = 'age_calculation', // Yaş hesabı
  ENFORCEMENT_PERIOD = 'enforcement_period', // İnfaz süresi
  STATUTE_OF_LIMITATIONS = 'statute_of_limitations', // Zamanaşımı
  CUSTOM = 'custom' // Özel hesaplama
}

// Calculation Status
export enum CalculationStatus {
  DRAFT = 'draft', // Taslak
  ACTIVE = 'active', // Aktif
  COMPLETED = 'completed', // Tamamlandı
  ARCHIVED = 'archived', // Arşivlendi
  TEMPLATE = 'template' // Şablon
}

// Court Types for Fee Calculation
export enum CourtType {
  SULH_HUKUK = 'sulh_hukuk', // Sulh Hukuk Mahkemesi
  ASLIYE_HUKUK = 'asliye_hukuk', // Asliye Hukuk Mahkemesi
  ASLIYE_TICARET = 'asliye_ticaret', // Asliye Ticaret Mahkemesi
  AILE = 'aile', // Aile Mahkemesi
  ICRA_HUKUK = 'icra_hukuk', // İcra Hukuk Mahkemesi
  IS = 'is', // İş Mahkemesi
  TUKETICI = 'tuketici', // Tüketici Mahkemesi
  BAM_HUKUK = 'bam_hukuk', // BAM Hukuk Dairesi
  BAM_TICARET = 'bam_ticaret', // BAM Ticaret Dairesi
  YARGITAY = 'yargitay', // Yargıtay
  IDARE = 'idare', // İdare Mahkemesi
  VERGI = 'vergi', // Vergi Mahkemesi
  BOLGEIDARE = 'bolge_idare', // Bölge İdare Mahkemesi
  DANISTAY = 'danistay' // Danıştay
}

// Fee Type
export enum FeeType {
  FIXED = 'fixed', // Sabit ücret
  PERCENTAGE = 'percentage', // Yüzde
  HOURLY = 'hourly', // Saatlik
  DAILY = 'daily', // Günlük
  MONTHLY = 'monthly', // Aylık
  MINIMUM = 'minimum', // Asgari ücret
  MAXIMUM = 'maximum', // Azami ücret
  PROGRESSIVE = 'progressive' // Artan oranlı
}

// Variable Interface for calculations
interface ICalculationVariable {
  name: string;
  displayName: string;
  type: 'number' | 'date' | 'text' | 'boolean' | 'percentage' | 'currency';
  value: any;
  unit?: string; // TL, %, gün, ay, yıl
  isRequired: boolean;
  description?: string;
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
  };
}

// Formula Step Interface
interface IFormulaStep {
  step: number;
  description: string;
  formula: string; // Mathematical formula
  variables: string[]; // Variable names used in this step
  result?: number;
  explanation?: string;
}

// Fee Scale Interface for progressive calculations
interface IFeeScale {
  minAmount: number;
  maxAmount?: number;
  rate: number; // Percentage or fixed amount
  feeType: FeeType;
  description?: string;
}

// Tax Information Interface
interface ITaxInfo {
  kdvRate: number; // KDV oranı
  stopajRate: number; // Stopaj oranı
  stampTaxRate: number; // Damga vergisi oranı
  baroContributionRate: number; // Baro katkı payı
  includeKdv: boolean;
  includeStopaj: boolean;
  includeStampTax: boolean;
  includeBaroContribution: boolean;
}

// Result Breakdown Interface
interface IResultBreakdown {
  baseAmount: number; // Ana tutar
  kdvAmount: number; // KDV tutarı
  stopajAmount: number; // Stopaj tutarı
  stampTaxAmount: number; // Damga vergisi
  baroContributionAmount: number; // Baro katkı payı
  otherTaxes: { name: string; amount: number }[];
  grossAmount: number; // Brüt tutar
  netAmount: number; // Net tutar
  totalTaxes: number; // Toplam vergiler
}

// Calculation Document Interface
export interface ICalculation extends Document {
  // Basic Information
  title: string;
  description?: string;
  calculationType: CalculationType;
  
  // Court and Legal Information
  courtType?: CourtType;
  caseValue?: number; // Dava değeri
  currency: string;
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Variables and Inputs
  variables: ICalculationVariable[];
  
  // Formula and Logic
  formula: string; // Main calculation formula
  formulaSteps: IFormulaStep[];
  
  // Fee Scales (for progressive calculations)
  feeScales: IFeeScale[];
  
  // Tax Settings
  taxInfo: ITaxInfo;
  
  // Results
  result: {
    mainResult: number;
    breakdown: IResultBreakdown;
    alternativeResults?: { name: string; value: number }[]; // Alternative scenarios
    calculationDate: Date;
    isValid: boolean;
    errorMessages: string[];
  };
  
  // Template Information
  isTemplate: boolean;
  templateName?: string;
  templateDescription?: string;
  templateCategory?: string;
  
  // Version Control
  version: string;
  previousVersions: {
    version: string;
    formula: string;
    variables: ICalculationVariable[];
    updatedAt: Date;
    updatedBy: mongoose.Types.ObjectId;
    changeLog?: string;
  }[];
  
  // Validation Rules
  validationRules: {
    rule: string; // Validation expression
    errorMessage: string;
    isActive: boolean;
  }[];
  
  // Legal Basis
  legalBasis: {
    law: string; // Hangi kanun
    article: string; // Hangi madde
    regulation?: string; // Yönetmelik
    circulars?: string[]; // Genelgeler
    courtDecisions?: string[]; // İçtihatlar
    lastUpdated: Date;
  };
  
  // Calculation History
  calculationHistory: {
    calculatedAt: Date;
    calculatedBy: mongoose.Types.ObjectId;
    variables: ICalculationVariable[];
    result: number;
    breakdown: IResultBreakdown;
    notes?: string;
  }[];
  
  // Documentation
  notes: string;
  attachments: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: number;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
    description?: string;
  }[];
  
  // Usage Statistics
  usageCount: number;
  lastUsedAt?: Date;
  lastCalculatedAt?: Date;
  
  // Approval Process
  requiresApproval: boolean;
  approver?: mongoose.Types.ObjectId;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvalDate?: Date;
  approvalNotes?: string;
  
  // Access Control
  isPublic: boolean;
  allowedRoles: string[];
  allowedUsers: mongoose.Types.ObjectId[];
  
  // Sharing and Export
  shareSettings: {
    canShare: boolean;
    shareWithClients: boolean;
    shareUrl?: string;
    shareExpiryDate?: Date;
    downloadCount: number;
  };
  
  // Integration
  exportFormats: ('pdf' | 'excel' | 'word' | 'html')[];
  lastExportedAt?: Date;
  
  // Performance
  calculationTime: number; // Hesaplama süresi (ms)
  complexity: 'simple' | 'medium' | 'complex';
  
  // Tags and Categorization
  tags: string[];
  category?: string;
  
  // Status and Metadata
  status: CalculationStatus;
  isArchived: boolean;
  archivedAt?: Date;
  archivedBy?: mongoose.Types.ObjectId;
  
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Feedback and Rating
  feedback: {
    user: mongoose.Types.ObjectId;
    rating: number; // 1-5
    comment?: string;
    createdAt: Date;
  }[];
  
  averageRating: number;
}

const CalculationSchema = new Schema<ICalculation>({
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
  
  calculationType: {
    type: String,
    enum: Object.values(CalculationType),
    required: true,
    index: true
  },
  
  courtType: {
    type: String,
    enum: Object.values(CourtType),
    index: true
  },
  
  caseValue: {
    type: Number,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'TRY',
    enum: ['TRY', 'USD', 'EUR', 'GBP']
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
  
  variables: [{
    name: { type: String, required: true },
    displayName: { type: String, required: true },
    type: {
      type: String,
      enum: ['number', 'date', 'text', 'boolean', 'percentage', 'currency'],
      required: true
    },
    value: Schema.Types.Mixed,
    unit: String,
    isRequired: { type: Boolean, default: false },
    description: String,
    validation: {
      min: Number,
      max: Number,
      pattern: String
    }
  }],
  
  formula: {
    type: String,
    required: true
  },
  
  formulaSteps: [{
    step: { type: Number, required: true },
    description: { type: String, required: true },
    formula: { type: String, required: true },
    variables: [String],
    result: Number,
    explanation: String
  }],
  
  feeScales: [{
    minAmount: { type: Number, required: true },
    maxAmount: Number,
    rate: { type: Number, required: true },
    feeType: {
      type: String,
      enum: Object.values(FeeType),
      required: true
    },
    description: String
  }],
  
  taxInfo: {
    kdvRate: { type: Number, default: 18 },
    stopajRate: { type: Number, default: 20 },
    stampTaxRate: { type: Number, default: 0.825 },
    baroContributionRate: { type: Number, default: 5 },
    includeKdv: { type: Boolean, default: true },
    includeStopaj: { type: Boolean, default: true },
    includeStampTax: { type: Boolean, default: true },
    includeBaroContribution: { type: Boolean, default: true }
  },
  
  result: {
    mainResult: { type: Number, default: 0 },
    breakdown: {
      baseAmount: { type: Number, default: 0 },
      kdvAmount: { type: Number, default: 0 },
      stopajAmount: { type: Number, default: 0 },
      stampTaxAmount: { type: Number, default: 0 },
      baroContributionAmount: { type: Number, default: 0 },
      otherTaxes: [{ name: String, amount: Number }],
      grossAmount: { type: Number, default: 0 },
      netAmount: { type: Number, default: 0 },
      totalTaxes: { type: Number, default: 0 }
    },
    alternativeResults: [{ name: String, value: Number }],
    calculationDate: { type: Date, default: Date.now },
    isValid: { type: Boolean, default: true },
    errorMessages: [String]
  },
  
  isTemplate: {
    type: Boolean,
    default: false,
    index: true
  },
  
  templateName: String,
  templateDescription: String,
  templateCategory: String,
  
  version: {
    type: String,
    default: '1.0'
  },
  
  previousVersions: [{
    version: { type: String, required: true },
    formula: { type: String, required: true },
    variables: [{
      name: String,
      displayName: String,
      type: String,
      value: Schema.Types.Mixed,
      unit: String,
      isRequired: Boolean,
      description: String
    }],
    updatedAt: { type: Date, required: true },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    changeLog: String
  }],
  
  validationRules: [{
    rule: { type: String, required: true },
    errorMessage: { type: String, required: true },
    isActive: { type: Boolean, default: true }
  }],
  
  legalBasis: {
    law: String,
    article: String,
    regulation: String,
    circulars: [String],
    courtDecisions: [String],
    lastUpdated: { type: Date, default: Date.now }
  },
  
  calculationHistory: [{
    calculatedAt: { type: Date, default: Date.now },
    calculatedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    variables: [{
      name: String,
      displayName: String,
      type: String,
      value: Schema.Types.Mixed,
      unit: String
    }],
    result: { type: Number, required: true },
    breakdown: {
      baseAmount: Number,
      kdvAmount: Number,
      stopajAmount: Number,
      stampTaxAmount: Number,
      baroContributionAmount: Number,
      otherTaxes: [{ name: String, amount: Number }],
      grossAmount: Number,
      netAmount: Number,
      totalTaxes: Number
    },
    notes: String
  }],
  
  notes: {
    type: String,
    default: ''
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
    uploadedAt: { type: Date, default: Date.now },
    description: String
  }],
  
  usageCount: {
    type: Number,
    default: 0
  },
  
  lastUsedAt: Date,
  lastCalculatedAt: Date,
  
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
  
  shareSettings: {
    canShare: { type: Boolean, default: false },
    shareWithClients: { type: Boolean, default: false },
    shareUrl: String,
    shareExpiryDate: Date,
    downloadCount: { type: Number, default: 0 }
  },
  
  exportFormats: [{
    type: String,
    enum: ['pdf', 'excel', 'word', 'html']
  }],
  
  lastExportedAt: Date,
  
  calculationTime: {
    type: Number,
    default: 0
  },
  
  complexity: {
    type: String,
    enum: ['simple', 'medium', 'complex'],
    default: 'simple'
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
  
  status: {
    type: String,
    enum: Object.values(CalculationStatus),
    default: CalculationStatus.ACTIVE,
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
  
  feedback: [{
    user: {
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
    createdAt: { type: Date, default: Date.now }
  }],
  
  averageRating: {
    type: Number,
    default: 0
  }

}, {
  timestamps: true,
  collection: 'calculations'
});

// Indexes for efficient queries
CalculationSchema.index({ title: 'text', description: 'text', notes: 'text' });
CalculationSchema.index({ calculationType: 1, status: 1 });
CalculationSchema.index({ isTemplate: 1, templateCategory: 1 });
CalculationSchema.index({ createdBy: 1, createdAt: -1 });
CalculationSchema.index({ tags: 1 });
CalculationSchema.index({ category: 1 });
CalculationSchema.index({ usageCount: -1 });
CalculationSchema.index({ averageRating: -1 });
CalculationSchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });

// Pre-save middleware
CalculationSchema.pre('save', function(next) {
  // Calculate average rating
  if (this.feedback && this.feedback.length > 0) {
    const totalRating = this.feedback.reduce((sum, fb) => sum + fb.rating, 0);
    this.averageRating = totalRating / this.feedback.length;
  }
  
  // Update usage count when calculation history is added
  if (this.isModified('calculationHistory')) {
    this.usageCount = this.calculationHistory.length;
    if (this.calculationHistory.length > 0) {
      this.lastCalculatedAt = this.calculationHistory[this.calculationHistory.length - 1].calculatedAt;
    }
  }
  
  next();
});

// Method to perform calculation
CalculationSchema.methods.calculate = function() {
  const startTime = Date.now();
  
  try {
    // This would contain the actual calculation logic
    // For now, returning a placeholder
    const baseAmount = this.caseValue || 0;
    
    const breakdown: IResultBreakdown = {
      baseAmount,
      kdvAmount: this.taxInfo.includeKdv ? (baseAmount * this.taxInfo.kdvRate / 100) : 0,
      stopajAmount: this.taxInfo.includeStopaj ? (baseAmount * this.taxInfo.stopajRate / 100) : 0,
      stampTaxAmount: this.taxInfo.includeStampTax ? (baseAmount * this.taxInfo.stampTaxRate / 100) : 0,
      baroContributionAmount: this.taxInfo.includeBaroContribution ? (baseAmount * this.taxInfo.baroContributionRate / 100) : 0,
      otherTaxes: [],
      grossAmount: 0,
      netAmount: 0,
      totalTaxes: 0
    };
    
    breakdown.totalTaxes = breakdown.kdvAmount + breakdown.stopajAmount + 
                          breakdown.stampTaxAmount + breakdown.baroContributionAmount;
    breakdown.grossAmount = baseAmount + breakdown.kdvAmount;
    breakdown.netAmount = baseAmount - breakdown.stopajAmount - 
                         breakdown.stampTaxAmount - breakdown.baroContributionAmount;
    
    this.result = {
      mainResult: breakdown.grossAmount,
      breakdown,
      calculationDate: new Date(),
      isValid: true,
      errorMessages: []
    };
    
    this.calculationTime = Date.now() - startTime;
    
    return this.result;
    
  } catch (error) {
    this.result = {
      mainResult: 0,
      breakdown: {
        baseAmount: 0,
        kdvAmount: 0,
        stopajAmount: 0,
        stampTaxAmount: 0,
        baroContributionAmount: 0,
        otherTaxes: [],
        grossAmount: 0,
        netAmount: 0,
        totalTaxes: 0
      },
      calculationDate: new Date(),
      isValid: false,
      errorMessages: [error instanceof Error ? error.message : 'Unknown error']
    };
    
    return this.result;
  }
};

// Static method to find popular templates
CalculationSchema.statics.findPopularTemplates = function(limit = 10) {
  return this.find({ 
    isTemplate: true, 
    status: CalculationStatus.ACTIVE,
    isArchived: false 
  })
  .sort({ usageCount: -1, averageRating: -1 })
  .limit(limit);
};

// Static method to find by calculation type
CalculationSchema.statics.findByType = function(calculationType: CalculationType) {
  return this.find({ 
    calculationType, 
    status: CalculationStatus.ACTIVE,
    isArchived: false 
  });
};

export const Calculation = mongoose.model<ICalculation>('Calculation', CalculationSchema);