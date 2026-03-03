import mongoose, { Schema, Document } from 'mongoose';

// Case Schema based on PRD.md
export interface ICase extends Document {
  caseNumber: string;
  clientInfo: {
    clientId: mongoose.Types.ObjectId;
    clientRole: string;
  };
  opposingParties: {
    partyId?: string;
    name: string;
    tcNumber?: string;
    address?: string;
    phone?: string;
    email?: string;
    role: string;
    lawyer?: {
      name?: string;
      barNumber?: string;
      phone?: string;
      email?: string;
      address?: string;
    };
  }[];
  assignedLawyers: {
    lawyerId: mongoose.Types.ObjectId;
    assignmentDate: Date;
    isPrimary: boolean;
    authorizationStatus: 'authorized' | 'needs_authorization' | 'unauthorized';
    notes?: string;
  }[];
  caseType: {
    legalType: 'hukuk' | 'ceza' | 'idari_yargi' | 'satis_memurlu' | 'arabuluculuk';
    courtType?: string;
    subject?: string;
    description?: string;
  };
  dateInfo: {
    caseDate?: Date;
    filingDate?: Date;
    lastUpdateDate?: Date;
  };
  court: {
    province?: string;
    district?: string;
    courtName?: string;
    courtNumber?: number;
    fileNumber: {
      year: number;
      sequence?: number;
    };
    judge?: string;
    clerk?: string;
    courtroom?: string;
  };
  financial: {
    agreedFee: {
      amount?: number;
      currency: string;
      agreementDate?: Date;
      paymentTerms?: string;
      paymentStatus: 'pending' | 'partial' | 'paid' | 'overdue';
    };
    expenses: {
      advanceAmount?: number;
      spentAmount?: number;
      remainingBalance?: number;
      expenses: {
        description?: string;
        amount?: number;
        date?: Date;
        category?: string;
        receipt?: string;
      }[];
    };
  };
  hearings: {
    hearingId?: string;
    date: Date;
    time?: string;
    courtroom?: string;
    type: 'durusma' | 'kesif' | 'arabuluculuk' | 'uzlasma';
    status: 'scheduled' | 'completed' | 'postponed' | 'cancelled';
    notes?: string;
    participants: string[];
    documents: string[];
    nextHearingDate?: Date;
  }[];
  notifications: {
    notificationId?: string;
    recipient: 'buro' | 'muvekkil';
    recipientDetails: {
      name?: string;
      role?: string;
    };
    method: 'posta' | 'uets';
    serviceDate?: Date;
    deadline?: Date;
    deadlineType: 'kesin' | 'gelecek_celse';
    subject?: string;
    barcode?: string;
    status: 'pending' | 'delivered' | 'returned' | 'expired';
    reminderSettings: {
      earlyReminder: boolean;
      reminderDays?: number;
    };
    notes?: string;
  }[];
  inspections: {
    inspectionId?: string;
    date: Date;
    time?: string;
    location?: string;
    expert?: string;
    participants: string[];
    notes?: string;
    documents: string[];
  }[];
  documents: {
    documentId?: string;
    fileName: string;
    filePath: string;
    fileType?: string;
    size?: number;
    category?: string;
    uploadDate: Date;
    uploadedBy: mongoose.Types.ObjectId;
    tags: string[];
    isConfidential: boolean;
  }[];
  status: 'active' | 'closed' | 'archived' | 'transferred';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  colorCode: 'green' | 'red' | 'navy';
  notes?: string;
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const caseSchema = new Schema<ICase>({
  caseNumber: { type: String, unique: true, required: true },
  
  clientInfo: {
    clientId: { type: Schema.Types.ObjectId, ref: 'Client', required: true },
    clientRole: {
      type: String,
      enum: [
        'davaci', 'davali', 'ihbar_olunan', 'dahili_davali', 'dahili_davaci',
        'davaci_karsi_davali', 'davali_karsi_davaci', 'asli_mudahil', 'feri_mudahil',
        'musteki', 'supheli', 'sanik', 'katilan', 'katilan_sanik', 'magdur', 'ssc'
      ],
      required: true
    }
  },
  
  opposingParties: [{
    partyId: String,
    name: { type: String, required: true },
    tcNumber: String,
    address: String,
    phone: String,
    email: String,
    role: {
      type: String,
      enum: [
        'davaci', 'davali', 'ihbar_olunan', 'dahili_davali', 'dahili_davaci',
        'davaci_karsi_davali', 'davali_karsi_davaci', 'asli_mudahil', 'feri_mudahil',
        'musteki', 'supheli', 'sanik', 'katilan', 'katilan_sanik', 'magdur', 'ssc'
      ],
      required: true
    },
    lawyer: {
      name: String,
      barNumber: String,
      phone: String,
      email: String,
      address: String
    }
  }],
  
  assignedLawyers: [{
    lawyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    assignmentDate: { type: Date, default: Date.now },
    isPrimary: { type: Boolean, default: false },
    authorizationStatus: {
      type: String,
      enum: ['authorized', 'needs_authorization', 'unauthorized'],
      default: 'needs_authorization'
    },
    notes: String
  }],
  
  caseType: {
    legalType: {
      type: String,
      enum: ['hukuk', 'ceza', 'idari_yargi', 'satis_memurlu', 'arabuluculuk'],
      required: true
    },
    courtType: String,
    subject: String,
    description: String
  },
  
  dateInfo: {
    caseDate: Date,
    filingDate: Date,
    lastUpdateDate: Date
  },
  
  court: {
    province: String,
    district: String,
    courtName: String,
    courtNumber: Number,
    fileNumber: {
      year: { type: Number, default: () => new Date().getFullYear() },
      sequence: Number
    },
    judge: String,
    clerk: String,
    courtroom: String
  },
  
  financial: {
    agreedFee: {
      amount: Number,
      currency: { type: String, default: 'TRY' },
      agreementDate: Date,
      paymentTerms: String,
      paymentStatus: {
        type: String,
        enum: ['pending', 'partial', 'paid', 'overdue'],
        default: 'pending'
      }
    },
    expenses: {
      advanceAmount: Number,
      spentAmount: Number,
      remainingBalance: Number,
      expenses: [{
        description: String,
        amount: Number,
        date: Date,
        category: String,
        receipt: String
      }]
    }
  },
  
  hearings: [{
    hearingId: String,
    date: { type: Date, required: true },
    time: String,
    courtroom: String,
    type: {
      type: String,
      enum: ['durusma', 'kesif', 'arabuluculuk', 'uzlasma'],
      required: true
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'postponed', 'cancelled'],
      default: 'scheduled'
    },
    notes: String,
    participants: [String],
    documents: [String],
    nextHearingDate: Date
  }],
  
  notifications: [{
    notificationId: String,
    recipient: {
      type: String,
      enum: ['buro', 'muvekkil'],
      required: true
    },
    recipientDetails: {
      name: String,
      role: String
    },
    method: {
      type: String,
      enum: ['posta', 'uets'],
      required: true
    },
    serviceDate: Date,
    deadline: Date,
    deadlineType: {
      type: String,
      enum: ['kesin', 'gelecek_celse'],
      required: true
    },
    subject: String,
    barcode: String,
    status: {
      type: String,
      enum: ['pending', 'delivered', 'returned', 'expired'],
      default: 'pending'
    },
    reminderSettings: {
      earlyReminder: { type: Boolean, default: false },
      reminderDays: Number
    },
    notes: String
  }],
  
  inspections: [{
    inspectionId: String,
    date: { type: Date, required: true },
    time: String,
    location: String,
    expert: String,
    participants: [String],
    notes: String,
    documents: [String]
  }],
  
  documents: [{
    documentId: String,
    fileName: { type: String, required: true },
    filePath: { type: String, required: true },
    fileType: String,
    size: Number,
    category: String,
    uploadDate: { type: Date, default: Date.now },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tags: [String],
    isConfidential: { type: Boolean, default: false }
  }],
  
  status: {
    type: String,
    enum: ['active', 'closed', 'archived', 'transferred'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  colorCode: {
    type: String,
    enum: ['green', 'red', 'navy'],
    default: function() {
      switch(this.caseType?.legalType) {
        case 'hukuk': return 'green';
        case 'ceza': return 'red';
        case 'idari_yargi': return 'navy';
        default: return 'green';
      }
    }
  },
  
  notes: String,
  tags: [String],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lastModifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for performance
caseSchema.index({ caseNumber: 1 });
caseSchema.index({ 'clientInfo.clientId': 1, status: 1, 'caseType.legalType': 1 });
caseSchema.index({ 'assignedLawyers.lawyerId': 1, status: 1, 'dateInfo.filingDate': -1 });
caseSchema.index({ 'court.fileNumber.year': 1, 'court.fileNumber.sequence': 1 });
caseSchema.index({ status: 1, priority: 1 });

// Auto-generate case number based on client digit number
caseSchema.pre('save', async function(next) {
  if (this.isNew && !this.caseNumber) {
    const client = await mongoose.model('Client').findById(this.clientInfo.clientId);
    if (!client) {
      throw new Error('Client not found');
    }
    
    // Find the last case number for this client
    const lastCase = await mongoose.model('Case').findOne({
      'clientInfo.clientId': this.clientInfo.clientId
    }).sort({ caseNumber: -1 });
    
    let sequence = 1;
    if (lastCase && lastCase.caseNumber) {
      const parts = lastCase.caseNumber.split('/');
      if (parts.length === 2) {
        sequence = parseInt(parts[1]) + 1;
      }
    }
    
    this.caseNumber = `${client.clientCode || client._id.toString().slice(-4)}/${sequence}`;
  }
  next();
});

export const Case = mongoose.model<ICase>('Case', caseSchema);