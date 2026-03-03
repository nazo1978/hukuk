import mongoose, { Schema, Document } from 'mongoose';

// Execution Types Enum
export enum ExecutionType {
  ORDINARY = 'ordinary', // İlamsız takip
  BANKRUPTCY_ORDINARY = 'bankruptcy_ordinary', // İflas yolu ile adi takip
  BILL_BANKRUPTCY = 'bill_bankruptcy', // Kambiyo senetlerine mahsus iflas yolu ile takip
  MORTGAGE_FORECLOSURE = 'mortgage_foreclosure', // İpoteğin paraya çevrilmesi
  MOVABLE_PLEDGE = 'movable_pledge', // Taşınır rehninin paraya çevrilmesi
  BILL_SEIZURE = 'bill_seizure', // Kambiyo senetlerine mahsus haciz yoluyla takip
  RENT_COLLECTION = 'rent_collection', // Adi kira ve hasılat kiralarına ait takip
  EVICTION = 'eviction', // Tahliye takibi
  PRECAUTIONARY_SEIZURE = 'precautionary_seizure', // İhtiyati haciz
  PRECAUTIONARY_MEASURE = 'precautionary_measure', // İhtiyati tedbir
  RETENTION_RIGHT = 'retention_right', // Hapis hakkı
  MORTGAGE_CANCELLATION = 'mortgage_cancellation', // İpotek kaydının terkini
  INSOLVENCY_CERTIFICATE = 'insolvency_certificate', // Aciz belgesi
  PLEDGE_DEFICIENCY = 'pledge_deficiency', // Rehin açığı belgesi
  ANIMAL_PLEDGE = 'animal_pledge', // Hayvanın rehni sicili işlemleri
  CONCORDAT = 'concordat' // Konkordato komiseri mal varlığı tespit işlemleri
}

// Party Roles for Execution
export enum ExecutionPartyRole {
  CREDITOR = 'creditor', // Alacaklı
  DEBTOR = 'debtor', // Borçlu
  THIRD_PARTY = 'third_party', // Üçüncü Kişi
  INTERMEDIARY = 'intermediary', // Aracı kurum/Kişi
  OTHER_CREDITOR = 'other_creditor', // Diğer Haciz Rehin Alacaklısı
  AUCTION_PARTICIPANT = 'auction_participant', // İhale katılımcısı
  CUSTODIAN = 'custodian' // Yediemin
}

// Execution Stages
export enum ExecutionStage {
  REQUEST = 'request', // Takip talebi
  PAYMENT_ORDER = 'payment_order', // Ödeme Emri
  FINALIZATION = 'finalization', // Takibin kesinleşmesi
  SEIZURE = 'seizure', // Haciz
  VALUATION = 'valuation', // Kıymet takdiri
  SALE = 'sale', // Satış
  DISTRIBUTION = 'distribution' // Paraların paylaştırılması
}

// Claim Items Interface
interface IClaimItem {
  principal: number; // Asıl alacak
  interestType: 'simple' | 'compound' | 'legal'; // Faiz türü
  accruedInterest: number; // İşlemiş faiz
  interestStartDate: Date; // Faiz başlangıç tarihi
  expenses: number; // Masraflar
  totalAmount: number; // Toplam tutar
}

// Notification Info Interface
interface INotificationInfo {
  notifiedParty: 'office' | 'client'; // Tebliğ edilen
  officialName?: string; // Bürodan kime gelmiş
  openedBy?: string; // Tebligatı açan
  method: 'post' | 'uets'; // Tebliğ usulü
  notificationDate?: Date; // Tebliğ tarihi
  transmissionDate?: Date; // İletim tarihi (UETS için)
  deadline: number; // Süre (gün olarak)
  deadlineType: 'definitive' | 'until_next_hearing'; // Sürenin niteliği
  subject: string; // Tebliğin konusu
  barcode?: string; // PTT barkod
  notes?: string; // Notlar
  createdAt: Date;
}

// Stage Info Interface
interface IStageInfo {
  stage: ExecutionStage;
  date: Date;
  description?: string;
  documents: string[]; // Belge dosya yolları
  nextStageDeadline?: Date;
  notes?: string;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
}

// Commitment/Agreement Interface
interface ICommitment {
  agreementDate: Date;
  paymentPlan: {
    installmentAmount: number;
    installmentCount: number;
    paymentDates: Date[];
  };
  description: string;
  status: 'active' | 'fulfilled' | 'breached';
  createdBy: mongoose.Types.ObjectId;
}

// Seizure Info Interface
interface ISeizureInfo {
  seizureDate: Date;
  seizureType: 'movable' | 'immovable' | 'receivable' | 'salary';
  description: string;
  valuationDate?: Date;
  estimatedValue?: number;
  saleRequestDeadline?: Date; // 1 yıl sonra satış isteme süresi
  additionalSeizures: boolean; // Başkaca haciz var mı
  notes?: string;
}

// Financial Tracking Interface
interface IFinancialTracking {
  agreedFee: {
    amount: number;
    currency: string;
    agreementDate: Date;
    paymentTerms: string;
  };
  receivedPayments: {
    amount: number;
    date: Date;
    description: string;
    receiptNumber?: string;
  }[];
  expenses: {
    amount: number;
    date: Date;
    description: string;
    category: string;
    receiptDocument?: string;
  }[];
  advancePayments: {
    amount: number;
    date: Date;
    description: string;
  }[];
  balance: number; // Hesaplanan bakiye
}

// Execution Document Interface
export interface IExecution extends Document {
  // Basic Information
  executionNumber: string; // Büro numarası (örn: 19/1, 19/2)
  
  // Client and Party Information
  clientInfo: {
    clientId: mongoose.Types.ObjectId;
    role: ExecutionPartyRole;
  };
  
  opposingParties: {
    name: string;
    role: ExecutionPartyRole;
    address: string;
    phone?: string;
    taxNumber?: string;
    lawyer?: {
      name: string;
      barNumber: string;
      phone: string;
    };
  }[];
  
  // Execution Details
  executionType: ExecutionType;
  executionDate: Date; // Takip tarihi
  
  // Execution Office Information
  executionOffice: {
    province: string;
    district: string;
    officeNumber: number;
  };
  
  fileNumber: {
    year: number;
    sequence: number;
  };
  
  // Claim Information
  claimItems: IClaimItem;
  
  // Assigned Personnel
  assignedLawyers: {
    lawyerId: mongoose.Types.ObjectId;
    assignmentDate: Date;
    isPrimary: boolean;
  }[];
  
  // Stage Tracking
  currentStage: ExecutionStage;
  stageHistory: IStageInfo[];
  finalizationDate?: Date; // Kesinleşme tarihi
  
  // Notifications
  notifications: INotificationInfo[];
  
  // Seizure Information
  seizures: ISeizureInfo[];
  
  // Commitments/Agreements
  commitments: ICommitment[];
  
  // Financial Tracking
  financial: IFinancialTracking;
  
  // Security/Guarantee Tracking
  securities: {
    type: 'cash' | 'letter_of_guarantee';
    amount: number;
    submittedTo: string;
    submissionDate: Date;
    submittedBy: string;
    returnDate?: Date;
    returnedTo?: string;
    documentPath?: string;
    status: 'active' | 'returned';
  }[];
  
  // Documents and Files
  documents: {
    fileName: string;
    filePath: string;
    fileType: string;
    uploadDate: Date;
    uploadedBy: mongoose.Types.ObjectId;
    category: 'petition' | 'order' | 'notification' | 'receipt' | 'other';
  }[];
  
  // Tasks and Reminders
  tasks: {
    taskId: mongoose.Types.ObjectId;
    title: string;
    dueDate: Date;
    assignedTo: mongoose.Types.ObjectId;
    status: 'pending' | 'completed';
    priority: 'low' | 'medium' | 'high' | 'urgent';
  }[];
  
  // Status and Priority
  status: 'active' | 'finalized' | 'completed' | 'archived' | 'suspended';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  
  // Notes and Comments
  notes: string;
  tags: string[];
  
  // Related Files/Cases
  relatedFiles: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    relationship: string;
  }[];
  
  // Metadata
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  
  // Archive Info
  isArchived: boolean;
  archivedAt?: Date;
  archivedBy?: mongoose.Types.ObjectId;
  archiveReason?: string;
}

const ExecutionSchema = new Schema<IExecution>({
  executionNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  clientInfo: {
    clientId: {
      type: Schema.Types.ObjectId,
      ref: 'Client',
      required: true,
      index: true
    },
    role: {
      type: String,
      enum: Object.values(ExecutionPartyRole),
      required: true
    }
  },
  
  opposingParties: [{
    name: { type: String, required: true },
    role: {
      type: String,
      enum: Object.values(ExecutionPartyRole),
      required: true
    },
    address: { type: String, required: true },
    phone: String,
    taxNumber: String,
    lawyer: {
      name: String,
      barNumber: String,
      phone: String
    }
  }],
  
  executionType: {
    type: String,
    enum: Object.values(ExecutionType),
    required: true,
    index: true
  },
  
  executionDate: {
    type: Date,
    required: true,
    index: true
  },
  
  executionOffice: {
    province: { type: String, required: true },
    district: { type: String, required: true },
    officeNumber: { type: Number, required: true }
  },
  
  fileNumber: {
    year: { type: Number, required: true },
    sequence: { type: Number, required: true }
  },
  
  claimItems: {
    principal: { type: Number, required: true },
    interestType: {
      type: String,
      enum: ['simple', 'compound', 'legal'],
      default: 'simple'
    },
    accruedInterest: { type: Number, default: 0 },
    interestStartDate: Date,
    expenses: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true }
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
    }
  }],
  
  currentStage: {
    type: String,
    enum: Object.values(ExecutionStage),
    default: ExecutionStage.REQUEST,
    index: true
  },
  
  stageHistory: [{
    stage: {
      type: String,
      enum: Object.values(ExecutionStage),
      required: true
    },
    date: { type: Date, required: true },
    description: String,
    documents: [String],
    nextStageDeadline: Date,
    notes: String,
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    createdAt: { type: Date, default: Date.now }
  }],
  
  finalizationDate: Date,
  
  notifications: [{
    notifiedParty: {
      type: String,
      enum: ['office', 'client'],
      required: true
    },
    officialName: String,
    openedBy: String,
    method: {
      type: String,
      enum: ['post', 'uets'],
      required: true
    },
    notificationDate: Date,
    transmissionDate: Date,
    deadline: { type: Number, required: true },
    deadlineType: {
      type: String,
      enum: ['definitive', 'until_next_hearing'],
      default: 'definitive'
    },
    subject: { type: String, required: true },
    barcode: String,
    notes: String,
    createdAt: { type: Date, default: Date.now }
  }],
  
  seizures: [{
    seizureDate: { type: Date, required: true },
    seizureType: {
      type: String,
      enum: ['movable', 'immovable', 'receivable', 'salary'],
      required: true
    },
    description: { type: String, required: true },
    valuationDate: Date,
    estimatedValue: Number,
    saleRequestDeadline: Date,
    additionalSeizures: { type: Boolean, default: false },
    notes: String
  }],
  
  commitments: [{
    agreementDate: { type: Date, required: true },
    paymentPlan: {
      installmentAmount: { type: Number, required: true },
      installmentCount: { type: Number, required: true },
      paymentDates: [Date]
    },
    description: { type: String, required: true },
    status: {
      type: String,
      enum: ['active', 'fulfilled', 'breached'],
      default: 'active'
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  }],
  
  financial: {
    agreedFee: {
      amount: { type: Number, required: true },
      currency: { type: String, default: 'TRY' },
      agreementDate: { type: Date, required: true },
      paymentTerms: String
    },
    receivedPayments: [{
      amount: { type: Number, required: true },
      date: { type: Date, required: true },
      description: String,
      receiptNumber: String
    }],
    expenses: [{
      amount: { type: Number, required: true },
      date: { type: Date, required: true },
      description: { type: String, required: true },
      category: { type: String, required: true },
      receiptDocument: String
    }],
    advancePayments: [{
      amount: { type: Number, required: true },
      date: { type: Date, required: true },
      description: String
    }],
    balance: { type: Number, default: 0 }
  },
  
  securities: [{
    type: {
      type: String,
      enum: ['cash', 'letter_of_guarantee'],
      required: true
    },
    amount: { type: Number, required: true },
    submittedTo: { type: String, required: true },
    submissionDate: { type: Date, required: true },
    submittedBy: { type: String, required: true },
    returnDate: Date,
    returnedTo: String,
    documentPath: String,
    status: {
      type: String,
      enum: ['active', 'returned'],
      default: 'active'
    }
  }],
  
  documents: [{
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: { type: String, required: true },
    uploadDate: { type: Date, default: Date.now },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    category: {
      type: String,
      enum: ['petition', 'order', 'notification', 'receipt', 'other'],
      default: 'other'
    }
  }],
  
  tasks: [{
    taskId: {
      type: Schema.Types.ObjectId,
      ref: 'Task'
    },
    title: { type: String, required: true },
    dueDate: Date,
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    status: {
      type: String,
      enum: ['pending', 'completed'],
      default: 'pending'
    },
    priority: {
      type: String,
      enum: ['low', 'medium', 'high', 'urgent'],
      default: 'medium'
    }
  }],
  
  status: {
    type: String,
    enum: ['active', 'finalized', 'completed', 'archived', 'suspended'],
    default: 'active',
    index: true
  },
  
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
    index: true
  },
  
  notes: String,
  tags: [String],
  
  relatedFiles: [{
    fileType: {
      type: String,
      enum: ['case', 'execution', 'consultation'],
      required: true
    },
    fileId: {
      type: Schema.Types.ObjectId,
      required: true
    },
    relationship: { type: String, required: true }
  }],
  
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
  archiveReason: String

}, {
  timestamps: true,
  collection: 'executions'
});

// Indexes for better performance
ExecutionSchema.index({ executionNumber: 1 });
ExecutionSchema.index({ 'clientInfo.clientId': 1 });
ExecutionSchema.index({ executionType: 1 });
ExecutionSchema.index({ currentStage: 1 });
ExecutionSchema.index({ status: 1 });
ExecutionSchema.index({ createdAt: -1 });
ExecutionSchema.index({ 'assignedLawyers.lawyerId': 1 });
ExecutionSchema.index({ 'financial.balance': 1 });

// Pre-save middleware to calculate financial balance
ExecutionSchema.pre('save', function(next) {
  if (this.financial) {
    const totalReceived = this.financial.receivedPayments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalAdvances = this.financial.advancePayments.reduce((sum, advance) => sum + advance.amount, 0);
    const totalExpenses = this.financial.expenses.reduce((sum, expense) => sum + expense.amount, 0);
    
    this.financial.balance = totalAdvances - totalExpenses;
  }
  next();
});

// Virtual for execution display name
ExecutionSchema.virtual('displayName').get(function() {
  return `${this.executionNumber} - ${this.executionType}`;
});

export const Execution = mongoose.model<IExecution>('Execution', ExecutionSchema);