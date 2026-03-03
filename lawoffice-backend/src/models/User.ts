import mongoose, { Schema, Document } from 'mongoose';

// User Schema based on PRD.md
export interface IUser extends Document {
  employeeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'manager' | 'lawyer' | 'assistant' | 'secretary' | 'accountant' | 'client' | 'intern';
  permissions: {
    module: string;
    actions: string[];
  }[];
  profile: {
    phone?: string;
    mobile?: string;
    tcNumber?: string;
    address?: string;
    department?: string;
    title?: string;
    barNumber?: string;
    specializations: string[];
  };
  preferences: {
    language: string;
    timezone: string;
    notifications: {
      email: boolean;
      sms: boolean;
      whatsapp: boolean;
    };
  };
  lastLogin?: Date;
  isActive: boolean;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>({
  employeeId: { type: String, unique: true, sparse: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['manager', 'lawyer', 'assistant', 'secretary', 'accountant', 'client', 'intern'],
    required: true
  },
  permissions: [{
    module: String,
    actions: [String]
  }],
  profile: {
    phone: String,
    mobile: String,
    tcNumber: String,
    address: String,
    department: String,
    title: String,
    barNumber: { type: String, unique: true, sparse: true },
    specializations: [String]
  },
  preferences: {
    language: { type: String, default: 'tr' },
    timezone: { type: String, default: 'Europe/Istanbul' },
    notifications: {
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
      whatsapp: { type: Boolean, default: false }
    }
  },
  lastLogin: Date,
  isActive: { type: Boolean, default: true },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

// Indexes for performance
userSchema.index({ email: 1 });
userSchema.index({ employeeId: 1 });
userSchema.index({ 'profile.barNumber': 1 });
userSchema.index({ role: 1, isActive: 1 });

export const User = mongoose.model<IUser>('User', userSchema);