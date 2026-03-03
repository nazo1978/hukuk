import mongoose, { Schema, Document } from 'mongoose';

// Transaction Types
export enum TransactionType {
  INCOME = 'income', // Gelir
  EXPENSE = 'expense', // Gider
  ADVANCE = 'advance', // Avans
  REFUND = 'refund', // İade
  TRANSFER = 'transfer', // Transfer
  FEE_PAYMENT = 'fee_payment', // Ücret ödemesi
  EXPENSE_ADVANCE = 'expense_advance', // Masraf avansı
  SALARY = 'salary', // Maaş
  BONUS = 'bonus', // Prim
  TAX_PAYMENT = 'tax_payment', // Vergi ödemesi
  INSURANCE = 'insurance', // Sigorta
  RENT = 'rent', // Kira
  UTILITY = 'utility', // Fatura
  BANK_CHARGE = 'bank_charge', // Banka masrafı
  COURT_FEE = 'court_fee', // Mahkeme harcı
  NOTARY_FEE = 'notary_fee', // Noter ücreti
  TRANSLATION = 'translation', // Tercüme
  EXPERT_FEE = 'expert_fee', // Bilirkişi ücreti
  TRAVEL_EXPENSE = 'travel_expense', // Seyahat masrafı
  OFFICE_SUPPLIES = 'office_supplies', // Ofis malzemeleri
  EQUIPMENT = 'equipment', // Ekipman
  SOFTWARE = 'software', // Yazılım
  MARKETING = 'marketing', // Pazarlama
  TRAINING = 'training', // Eğitim
  LEGAL_RESEARCH = 'legal_research', // Hukuki araştırma
  MEMBERSHIP = 'membership', // Üyelik
  SUBSCRIPTION = 'subscription' // Abonelik
}

// Cash Type
export enum CashType {
  MAIN_CASH = 'main_cash', // Ana kasa
  PETTY_CASH = 'petty_cash', // Avans kasası
  BANK_ACCOUNT = 'bank_account', // Banka hesabı
  CREDIT_CARD = 'credit_card', // Kredi kartı
  CLIENT_ADVANCE = 'client_advance', // Müvekkil avansı
  EXPENSE_ADVANCE = 'expense_advance' // Masraf avansı
}

// Payment Method
export enum PaymentMethod {
  CASH = 'cash', // Nakit
  BANK_TRANSFER = 'bank_transfer', // Havale
  CREDIT_CARD = 'credit_card', // Kredi kartı
  DEBIT_CARD = 'debit_card', // Banka kartı
  CHECK = 'check', // Çek
  PROMISSORY_NOTE = 'promissory_note', // Senet
  MOBILE_PAYMENT = 'mobile_payment', // Mobil ödeme
  CRYPTO = 'crypto' // Kripto para
}

// Currency
export enum Currency {
  TRY = 'TRY', // Türk Lirası
  USD = 'USD', // Amerikan Doları
  EUR = 'EUR', // Euro
  GBP = 'GBP', // İngiliz Sterlini
  CHF = 'CHF', // İsviçre Frangı
  JPY = 'JPY', // Japon Yeni
  CAD = 'CAD', // Kanada Doları
  AUD = 'AUD' // Avustralya Doları
}

// Tax Information Interface
interface ITaxInfo {
  vatRate: number; // KDV oranı
  vatAmount: number; // KDV tutarı
  incomeTaxRate: number; // Gelir vergisi oranı
  incomeTaxAmount: number; // Gelir vergisi tutarı
  stampTaxRate: number; // Damga vergisi oranı
  stampTaxAmount: number; // Damga vergisi tutarı
  witholdingTaxRate: number; // Stopaj oranı
  witholdingTaxAmount: number; // Stopaj tutarı
  totalTax: number; // Toplam vergi
  netAmount: number; // Net tutar
  exemptionReason?: string; // Muafiyet nedeni
}

// Bank Account Info Interface
interface IBankAccount {
  bankName: string; // Banka adı
  branchName?: string; // Şube adı
  branchCode?: string; // Şube kodu
  accountNumber: string; // Hesap numarası
  iban: string; // IBAN
  accountType: 'checking' | 'savings' | 'business'; // Hesap türü
  currency: Currency; // Para birimi
  balance: number; // Bakiye
  lastTransactionDate?: Date; // Son işlem tarihi
  isActive: boolean; // Aktif mi
}

// Fee Distribution Interface
interface IFeeDistribution {
  performingLawyer: {
    lawyerId: mongoose.Types.ObjectId;
    percentage: number; // Yüzde
    amount: number; // Tutar
    isPrimary: boolean; // Ana avukat mı
  };
  bringingLawyer?: {
    lawyerId: mongoose.Types.ObjectId;
    percentage: number; // Yüzde (örn: %30)
    amount: number; // Tutar
  };
  officeShare: {
    percentage: number; // Büro payı yüzdesi (örn: %30)
    amount: number; // Büro payı tutarı
  };
  totalDistributed: number; // Toplam dağıtılan
  distributionDate?: Date; // Dağıtım tarihi
  isDistributed: boolean; // Dağıtıldı mı
  approvedBy?: mongoose.Types.ObjectId; // Onaylayan yönetici
  approvalDate?: Date; // Onay tarihi
}

// Expense Approval Interface
interface IExpenseApproval {
  isRequired: boolean; // Onay gerekli mi
  approver: mongoose.Types.ObjectId; // Onaylayan
  status: 'pending' | 'approved' | 'rejected'; // Durum
  approvalDate?: Date; // Onay tarihi
  approvalNotes?: string; // Onay notları
  requestedAt: Date; // Talep tarihi
  requestedBy: mongoose.Types.ObjectId; // Talep eden
}

// Receipt Information Interface
interface IReceiptInfo {
  receiptNumber?: string; // Makbuz/fatura numarası
  receiptDate?: Date; // Makbuz/fatura tarihi
  vendor?: string; // Satıcı/tedarikçi
  vendorTaxNumber?: string; // Satıcı vergi numarası
  description: string; // Açıklama
  receiptType: 'invoice' | 'receipt' | 'voucher' | 'contract'; // Belge türü
  documentPath?: string; // Belge dosya yolu
  isOriginal: boolean; // Asıl belge mi
  category: string; // Kategori
}

// Cash Transaction Document Interface
export interface ICashTransaction extends Document {
  // Basic Information
  transactionNumber: string; // İşlem numarası
  transactionType: TransactionType;
  cashType: CashType;
  
  // Amount Information
  amount: number; // Tutar
  currency: Currency;
  exchangeRate?: number; // Döviz kuru
  amountInBaseCurrency: number; // Ana para birimindeki tutar
  
  // Related Information
  relatedFile?: {
    fileType: 'case' | 'execution' | 'consultation';
    fileId: mongoose.Types.ObjectId;
    fileName?: string;
    fileNumber?: string;
  };
  
  relatedClient?: mongoose.Types.ObjectId;
  
  // Transaction Details
  description: string; // Açıklama
  paymentMethod: PaymentMethod;
  
  // Bank Information (if applicable)
  bankAccount?: IBankAccount;
  referenceNumber?: string; // Referans numarası (dekont no vs.)
  
  // Date Information
  transactionDate: Date; // İşlem tarihi
  valueDate?: Date; // Valör tarihi
  dueDate?: Date; // Vade tarihi
  
  // Parties
  payer?: {
    name: string;
    type: 'client' | 'office' | 'lawyer' | 'employee' | 'vendor' | 'court' | 'government' | 'other';
    tcNumber?: string;
    taxNumber?: string;
    address?: string;
    phone?: string;
    email?: string;
  };
  
  payee?: {
    name: string;
    type: 'client' | 'office' | 'lawyer' | 'employee' | 'vendor' | 'court' | 'government' | 'other';
    tcNumber?: string;
    taxNumber?: string;
    address?: string;
    phone?: string;
    email?: string;
  };
  
  // Tax Information
  taxInfo: ITaxInfo;
  
  // Fee Distribution (for income transactions)
  feeDistribution?: IFeeDistribution;
  
  // Approval Process (for expense transactions)
  approval?: IExpenseApproval;
  
  // Receipt Information
  receipt: IReceiptInfo;
  
  // Advance Information (if applicable)
  advanceInfo?: {
    advanceType: 'client_advance' | 'expense_advance' | 'salary_advance';
    originalAdvanceId?: mongoose.Types.ObjectId; // Orijinal avans kaydı
    deductionAmount?: number; // Kesinti tutarı
    remainingBalance?: number; // Kalan bakiye
    isDeduction: boolean; // Kesinti mi
  };
  
  // Recurring Information
  recurring?: {
    isRecurring: boolean; // Tekrarlayan mı
    frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'; // Sıklık
    interval: number; // Aralık (örn: her 2 ayda bir)
    nextDate?: Date; // Sonraki tarih
    endDate?: Date; // Bitiş tarihi
    totalOccurrences?: number; // Toplam tekrar sayısı
    currentOccurrence: number; // Mevcut tekrar
    parentTransactionId?: mongoose.Types.ObjectId; // Ana işlem ID
  };
  
  // Budget Information
  budget?: {
    budgetCategory: string; // Bütçe kategorisi
    budgetYear: number; // Bütçe yılı
    budgetMonth?: number; // Bütçe ayı
    plannedAmount?: number; // Planlanan tutar
    remainingBudget?: number; // Kalan bütçe
  };
  
  // Status and Validation
  status: 'pending' | 'approved' | 'completed' | 'cancelled' | 'rejected';
  isReconciled: boolean; // Mutabakat yapıldı mı
  reconciliationDate?: Date; // Mutabakat tarihi
  
  // Location and Employee
  location?: string; // Konum (hangi ofis/şube)
  handledBy: mongoose.Types.ObjectId; // İşlemi yapan kişi
  
  // Attachments
  attachments: {
    fileName: string;
    filePath: string;
    fileType: string;
    fileSize: number;
    uploadedBy: mongoose.Types.ObjectId;
    uploadedAt: Date;
    category: 'receipt' | 'invoice' | 'contract' | 'bank_statement' | 'other';
  }[];
  
  // Notes and Comments
  notes?: string; // Notlar
  internalNotes?: string; // Dahili notlar
  tags: string[]; // Etiketler
  
  // Audit Trail
  auditTrail: {
    action: 'created' | 'updated' | 'approved' | 'rejected' | 'cancelled';
    performedBy: mongoose.Types.ObjectId;
    performedAt: Date;
    reason?: string;
    changes?: any; // Değişiklikler
  }[];
  
  // Integration
  integration?: {
    externalSystemId?: string; // Harici sistem ID
    syncStatus?: 'pending' | 'synced' | 'failed'; // Senkronizasyon durumu
    lastSyncDate?: Date; // Son senkronizasyon tarihi
    accountingSystemId?: string; // Muhasebe sistemi ID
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
  analytics?: {
    category: string; // Analiz kategorisi
    subcategory?: string; // Alt kategori
    costCenter?: string; // Maliyet merkezi
    project?: string; // Proje
    department?: string; // Departman
  };
}

const CashTransactionSchema = new Schema<ICashTransaction>({
  transactionNumber: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  transactionType: {
    type: String,
    enum: Object.values(TransactionType),
    required: true,
    index: true
  },
  
  cashType: {
    type: String,
    enum: Object.values(CashType),
    required: true,
    index: true
  },
  
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    enum: Object.values(Currency),
    default: Currency.TRY,
    required: true
  },
  
  exchangeRate: {
    type: Number,
    default: 1
  },
  
  amountInBaseCurrency: {
    type: Number,
    required: true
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
  
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  
  paymentMethod: {
    type: String,
    enum: Object.values(PaymentMethod),
    required: true
  },
  
  bankAccount: {
    bankName: String,
    branchName: String,
    branchCode: String,
    accountNumber: String,
    iban: String,
    accountType: {
      type: String,
      enum: ['checking', 'savings', 'business']
    },
    currency: {
      type: String,
      enum: Object.values(Currency)
    },
    balance: Number,
    lastTransactionDate: Date,
    isActive: { type: Boolean, default: true }
  },
  
  referenceNumber: String,
  
  transactionDate: {
    type: Date,
    required: true,
    index: true
  },
  
  valueDate: Date,
  dueDate: Date,
  
  payer: {
    name: String,
    type: {
      type: String,
      enum: ['client', 'office', 'lawyer', 'employee', 'vendor', 'court', 'government', 'other']
    },
    tcNumber: String,
    taxNumber: String,
    address: String,
    phone: String,
    email: String
  },
  
  payee: {
    name: String,
    type: {
      type: String,
      enum: ['client', 'office', 'lawyer', 'employee', 'vendor', 'court', 'government', 'other']
    },
    tcNumber: String,
    taxNumber: String,
    address: String,
    phone: String,
    email: String
  },
  
  taxInfo: {
    vatRate: { type: Number, default: 0 },
    vatAmount: { type: Number, default: 0 },
    incomeTaxRate: { type: Number, default: 0 },
    incomeTaxAmount: { type: Number, default: 0 },
    stampTaxRate: { type: Number, default: 0 },
    stampTaxAmount: { type: Number, default: 0 },
    witholdingTaxRate: { type: Number, default: 0 },
    witholdingTaxAmount: { type: Number, default: 0 },
    totalTax: { type: Number, default: 0 },
    netAmount: { type: Number, required: true },
    exemptionReason: String
  },
  
  feeDistribution: {
    performingLawyer: {
      lawyerId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true
      },
      percentage: { type: Number, required: true },
      amount: { type: Number, required: true },
      isPrimary: { type: Boolean, default: true }
    },
    bringingLawyer: {
      lawyerId: {
        type: Schema.Types.ObjectId,
        ref: 'User'
      },
      percentage: Number,
      amount: Number
    },
    officeShare: {
      percentage: { type: Number, required: true },
      amount: { type: Number, required: true }
    },
    totalDistributed: { type: Number, required: true },
    distributionDate: Date,
    isDistributed: { type: Boolean, default: false },
    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    },
    approvalDate: Date
  },
  
  approval: {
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
    requestedAt: Date,
    requestedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  
  receipt: {
    receiptNumber: String,
    receiptDate: Date,
    vendor: String,
    vendorTaxNumber: String,
    description: { type: String, required: true },
    receiptType: {
      type: String,
      enum: ['invoice', 'receipt', 'voucher', 'contract'],
      default: 'receipt'
    },
    documentPath: String,
    isOriginal: { type: Boolean, default: true },
    category: { type: String, required: true }
  },
  
  advanceInfo: {
    advanceType: {
      type: String,
      enum: ['client_advance', 'expense_advance', 'salary_advance']
    },
    originalAdvanceId: {
      type: Schema.Types.ObjectId,
      ref: 'CashTransaction'
    },
    deductionAmount: Number,
    remainingBalance: Number,
    isDeduction: { type: Boolean, default: false }
  },
  
  recurring: {
    isRecurring: { type: Boolean, default: false },
    frequency: {
      type: String,
      enum: ['daily', 'weekly', 'monthly', 'quarterly', 'yearly']
    },
    interval: { type: Number, default: 1 },
    nextDate: Date,
    endDate: Date,
    totalOccurrences: Number,
    currentOccurrence: { type: Number, default: 1 },
    parentTransactionId: {
      type: Schema.Types.ObjectId,
      ref: 'CashTransaction'
    }
  },
  
  budget: {
    budgetCategory: String,
    budgetYear: Number,
    budgetMonth: Number,
    plannedAmount: Number,
    remainingBudget: Number
  },
  
  status: {
    type: String,
    enum: ['pending', 'approved', 'completed', 'cancelled', 'rejected'],
    default: 'pending',
    index: true
  },
  
  isReconciled: {
    type: Boolean,
    default: false,
    index: true
  },
  
  reconciliationDate: Date,
  
  location: String,
  
  handledBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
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
    category: {
      type: String,
      enum: ['receipt', 'invoice', 'contract', 'bank_statement', 'other'],
      default: 'other'
    }
  }],
  
  notes: String,
  internalNotes: String,
  tags: [String],
  
  auditTrail: [{
    action: {
      type: String,
      enum: ['created', 'updated', 'approved', 'rejected', 'cancelled'],
      required: true
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    performedAt: { type: Date, default: Date.now },
    reason: String,
    changes: Schema.Types.Mixed
  }],
  
  integration: {
    externalSystemId: String,
    syncStatus: {
      type: String,
      enum: ['pending', 'synced', 'failed']
    },
    lastSyncDate: Date,
    accountingSystemId: String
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
    category: String,
    subcategory: String,
    costCenter: String,
    project: String,
    department: String
  }

}, {
  timestamps: true,
  collection: 'cash_transactions'
});

// Indexes for efficient queries
CashTransactionSchema.index({ transactionType: 1, transactionDate: -1 });
CashTransactionSchema.index({ cashType: 1, status: 1 });
CashTransactionSchema.index({ 'relatedFile.fileId': 1, 'relatedFile.fileType': 1 });
CashTransactionSchema.index({ relatedClient: 1, transactionDate: -1 });
CashTransactionSchema.index({ handledBy: 1, transactionDate: -1 });
CashTransactionSchema.index({ transactionDate: -1 });
CashTransactionSchema.index({ currency: 1, transactionDate: -1 });
CashTransactionSchema.index({ 'receipt.category': 1 });
CashTransactionSchema.index({ tags: 1 });

// Pre-save middleware to calculate amounts
CashTransactionSchema.pre('save', function(next) {
  // Calculate amount in base currency
  this.amountInBaseCurrency = this.amount * (this.exchangeRate || 1);
  
  // Calculate net amount after taxes
  if (this.taxInfo) {
    this.taxInfo.netAmount = this.amount - this.taxInfo.totalTax;
  }
  
  // Auto-generate transaction number if not provided
  if (!this.transactionNumber) {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    this.transactionNumber = `TRX${year}${month}${random}`;
  }
  
  next();
});

// Virtual for transaction summary
CashTransactionSchema.virtual('summary').get(function() {
  return {
    number: this.transactionNumber,
    type: this.transactionType,
    amount: this.amount,
    currency: this.currency,
    date: this.transactionDate,
    description: this.description,
    status: this.status
  };
});

// Static method to calculate balance for a cash type
CashTransactionSchema.statics.calculateBalance = async function(cashType: CashType, currency: Currency = Currency.TRY) {
  const incomeTotal = await this.aggregate([
    {
      $match: {
        cashType,
        currency,
        transactionType: TransactionType.INCOME,
        status: 'completed',
        isArchived: false
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ]);
  
  const expenseTotal = await this.aggregate([
    {
      $match: {
        cashType,
        currency,
        transactionType: TransactionType.EXPENSE,
        status: 'completed',
        isArchived: false
      }
    },
    {
      $group: {
        _id: null,
        total: { $sum: '$amount' }
      }
    }
  ]);
  
  const income = incomeTotal[0]?.total || 0;
  const expense = expenseTotal[0]?.total || 0;
  
  return income - expense;
};

// Static method to get financial summary
CashTransactionSchema.statics.getFinancialSummary = async function(startDate: Date, endDate: Date) {
  return this.aggregate([
    {
      $match: {
        transactionDate: { $gte: startDate, $lte: endDate },
        status: 'completed',
        isArchived: false
      }
    },
    {
      $group: {
        _id: {
          type: '$transactionType',
          currency: '$currency'
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 }
      }
    },
    {
      $group: {
        _id: '$_id.currency',
        transactions: {
          $push: {
            type: '$_id.type',
            total: '$total',
            count: '$count'
          }
        },
        totalIncome: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'income'] }, '$total', 0]
          }
        },
        totalExpense: {
          $sum: {
            $cond: [{ $eq: ['$_id.type', 'expense'] }, '$total', 0]
          }
        }
      }
    },
    {
      $addFields: {
        netBalance: { $subtract: ['$totalIncome', '$totalExpense'] }
      }
    }
  ]);
};

export const CashTransaction = mongoose.model<ICashTransaction>('CashTransaction', CashTransactionSchema);