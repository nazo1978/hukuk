import mongoose, { Schema, Document } from 'mongoose';

// Client Schema based on PRD.md
export interface IClient extends Document {
  digitNumber: string;
  clientCode: string;
  type: 'individual' | 'corporate';
  personalInfo?: {
    firstName?: string;
    lastName?: string;
    fullName?: string;
    tcNumber?: string;
    birthDate?: Date;
    birthPlace?: string;
    nationality?: string;
    maritalStatus?: string;
    profession?: string;
    fatherName?: string;
    motherName?: string;
  };
  corporateInfo?: {
    companyName?: string;
    tradeName?: string;
    taxNumber?: string;
    mersisNumber?: string;
    registrationNumber?: string;
    establishmentDate?: Date;
    legalForm?: string;
    authorizedPersons: {
      name: string;
      title: string;
      tcNumber?: string;
      signatureAuthority: boolean;
    }[];
  };
  contactInfo: {
    address: {
      street?: string;
      district?: string;
      city?: string;
      postalCode?: string;
      country?: string;
      coordinates?: {
        latitude: number;
        longitude: number;
      };
    };
    mailingAddress?: {
      street?: string;
      district?: string;
      city?: string;
      postalCode?: string;
      country?: string;
    };
    phone?: string;
    mobile?: string;
    fax?: string;
    email?: string;
    website?: string;
  };
  taxInfo: {
    taxOffice?: string;
    taxNumber?: string;
    taxStatus?: string;
  };
  powerOfAttorney: {
    vekaletId: string;
    notaryInfo: {
      notaryName?: string;
      notaryNumber?: string;
      city?: string;
      district?: string;
    };
    dateInfo: {
      issueDate?: Date;
      dailyNumber?: string;
      pageNumber?: string;
    };
    validity: {
      hasExpiryDate: boolean;
      expiryDate?: Date;
      isActive: boolean;
    };
    assignedLawyers: {
      lawyerId: mongoose.Types.ObjectId;
      lawyerName?: string;
      barNumber?: string;
      assignmentDate?: Date;
    }[];
    authorizations: {
      code: string;
      description: string;
      isGranted: boolean;
    }[];
    documents: {
      fileName: string;
      filePath: string;
      uploadDate: Date;
    }[];
    notes?: string;
  }[];
  standardAuthorizations: {
    sulh: boolean;
    hakimRed: boolean;
    davayiIslah: boolean;
    yeminTeklifi: boolean;
    yeminiKabulRed: boolean;
    tevkil: boolean;
    hacziKaldirma: boolean;
    iflasIsteme: boolean;
    tahkimSozlesme: boolean;
    konkordato: boolean;
    uzlasmaYeniden: boolean;
    alternatifCozum: boolean;
    feragat: boolean;
    ibra: boolean;
    davayiKabul: boolean;
    yargilamaIade: boolean;
    devletAleyhine: boolean;
    kisiselHaklar: boolean;
  };
  clientStatus: 'active' | 'inactive' | 'archived';
  clientType: 'individual' | 'corporate' | 'government' | 'ngo';
  communicationPreferences: {
    preferredMethod?: 'email' | 'phone' | 'sms' | 'whatsapp' | 'mail';
    language: string;
  };
  notes?: string;
  tags: string[];
  createdBy: mongoose.Types.ObjectId;
  lastModifiedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const clientSchema = new Schema<IClient>({
  digitNumber: { type: String, unique: true, required: true },
  clientCode: { type: String, unique: true, required: true },
  type: { type: String, enum: ['individual', 'corporate'], required: true },
  
  personalInfo: {
    firstName: String,
    lastName: String,
    fullName: String,
    tcNumber: { type: String, unique: true, sparse: true },
    birthDate: Date,
    birthPlace: String,
    nationality: { type: String, default: 'TC' },
    maritalStatus: String,
    profession: String,
    fatherName: String,
    motherName: String
  },
  
  corporateInfo: {
    companyName: String,
    tradeName: String,
    taxNumber: { type: String, unique: true, sparse: true },
    mersisNumber: String,
    registrationNumber: String,
    establishmentDate: Date,
    legalForm: String,
    authorizedPersons: [{
      name: String,
      title: String,
      tcNumber: String,
      signatureAuthority: Boolean
    }]
  },
  
  contactInfo: {
    address: {
      street: String,
      district: String,
      city: String,
      postalCode: String,
      country: { type: String, default: 'Türkiye' },
      coordinates: {
        latitude: Number,
        longitude: Number
      }
    },
    mailingAddress: {
      street: String,
      district: String,
      city: String,
      postalCode: String,
      country: String
    },
    phone: String,
    mobile: String,
    fax: String,
    email: String,
    website: String
  },
  
  taxInfo: {
    taxOffice: String,
    taxNumber: String,
    taxStatus: String
  },
  
  powerOfAttorney: [{
    vekaletId: { type: String, unique: true, sparse: true },
    notaryInfo: {
      notaryName: String,
      notaryNumber: String,
      city: String,
      district: String
    },
    dateInfo: {
      issueDate: Date,
      dailyNumber: String,
      pageNumber: String
    },
    validity: {
      hasExpiryDate: { type: Boolean, default: false },
      expiryDate: Date,
      isActive: { type: Boolean, default: true }
    },
    assignedLawyers: [{
      lawyerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
      lawyerName: String,
      barNumber: String,
      assignmentDate: Date
    }],
    authorizations: [{
      code: String,
      description: String,
      isGranted: { type: Boolean, default: false }
    }],
    documents: [{
      fileName: String,
      filePath: String,
      uploadDate: Date
    }],
    notes: String
  }],
  
  standardAuthorizations: {
    sulh: { type: Boolean, default: false },
    hakimRed: { type: Boolean, default: false },
    davayiIslah: { type: Boolean, default: false },
    yeminTeklifi: { type: Boolean, default: false },
    yeminiKabulRed: { type: Boolean, default: false },
    tevkil: { type: Boolean, default: false },
    hacziKaldirma: { type: Boolean, default: false },
    iflasIsteme: { type: Boolean, default: false },
    tahkimSozlesme: { type: Boolean, default: false },
    konkordato: { type: Boolean, default: false },
    uzlasmaYeniden: { type: Boolean, default: false },
    alternatifCozum: { type: Boolean, default: false },
    feragat: { type: Boolean, default: false },
    ibra: { type: Boolean, default: false },
    davayiKabul: { type: Boolean, default: false },
    yargilamaIade: { type: Boolean, default: false },
    devletAleyhine: { type: Boolean, default: false },
    kisiselHaklar: { type: Boolean, default: false }
  },
  
  clientStatus: { type: String, enum: ['active', 'inactive', 'archived'], default: 'active' },
  clientType: { type: String, enum: ['individual', 'corporate', 'government', 'ngo'], required: true },
  
  communicationPreferences: {
    preferredMethod: { type: String, enum: ['email', 'phone', 'sms', 'whatsapp', 'mail'] },
    language: { type: String, default: 'tr' }
  },
  
  notes: String,
  tags: [String],
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  lastModifiedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for performance
clientSchema.index({ digitNumber: 1 });
clientSchema.index({ clientCode: 1 });
clientSchema.index({ 'personalInfo.tcNumber': 1 });
clientSchema.index({ 'corporateInfo.taxNumber': 1 });
clientSchema.index({ 'powerOfAttorney.vekaletId': 1 }, { sparse: true });
clientSchema.index({ type: 1, clientStatus: 1 });
clientSchema.index({ createdBy: 1 });

// Auto-generate digitNumber and clientCode
clientSchema.pre('save', async function(next) {
  if (this.isNew) {
    if (!this.digitNumber) {
      // Generate next digit number
      const lastClient = await mongoose.model('Client').findOne().sort({ digitNumber: -1 });
      const lastNumber = lastClient ? parseInt(lastClient.digitNumber) : 0;
      this.digitNumber = (lastNumber + 1).toString();
    }
    
    if (!this.clientCode) {
      this.clientCode = `CL${this.digitNumber.padStart(6, '0')}`;
    }
  }
  next();
});

export const Client = mongoose.model<IClient>('Client', clientSchema);