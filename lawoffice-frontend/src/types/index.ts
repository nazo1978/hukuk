// User types based on PRD.md
export interface User {
  _id: string;
  employeeId?: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'manager' | 'lawyer' | 'assistant' | 'secretary' | 'accountant' | 'client' | 'intern';
  permissions: Permission[];
  profile: UserProfile;
  preferences: UserPreferences;
  lastLogin?: Date;
  isActive: boolean;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Permission {
  module: string;
  actions: string[];
}

export interface UserProfile {
  phone?: string;
  mobile?: string;
  tcNumber?: string;
  address?: string;
  department?: string;
  title?: string;
  barNumber?: string;
  specializations: string[];
}

export interface UserPreferences {
  language: string;
  timezone: string;
  notifications: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
  };
}

// Client types based on PRD.md
export interface Client {
  _id: string;
  digitNumber: string;
  clientCode: string;
  type: 'individual' | 'corporate';
  personalInfo?: PersonalInfo;
  corporateInfo?: CorporateInfo;
  contactInfo: ContactInfo;
  taxInfo: TaxInfo;
  powerOfAttorney: PowerOfAttorney[];
  standardAuthorizations: StandardAuthorizations;
  clientStatus: 'active' | 'inactive' | 'archived';
  clientType: 'individual' | 'corporate' | 'government' | 'ngo';
  communicationPreferences: CommunicationPreferences;
  notes?: string;
  tags: string[];
  createdBy: string;
  lastModifiedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonalInfo {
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
}

export interface CorporateInfo {
  companyName?: string;
  tradeName?: string;
  taxNumber?: string;
  mersisNumber?: string;
  registrationNumber?: string;
  establishmentDate?: Date;
  legalForm?: string;
  authorizedPersons: AuthorizedPerson[];
}

export interface AuthorizedPerson {
  name: string;
  title: string;
  tcNumber?: string;
  signatureAuthority: boolean;
}

export interface ContactInfo {
  address: Address;
  mailingAddress?: Address;
  phone?: string;
  mobile?: string;
  fax?: string;
  email?: string;
  website?: string;
}

export interface Address {
  street?: string;
  district?: string;
  city?: string;
  postalCode?: string;
  country?: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
}

export interface TaxInfo {
  taxOffice?: string;
  taxNumber?: string;
  taxStatus?: string;
}

export interface PowerOfAttorney {
  vekaletId: string;
  notaryInfo: NotaryInfo;
  dateInfo: DateInfo;
  validity: ValidityInfo;
  assignedLawyers: AssignedLawyer[];
  authorizations: Authorization[];
  documents: Document[];
  notes?: string;
}

export interface NotaryInfo {
  notaryName?: string;
  notaryNumber?: string;
  city?: string;
  district?: string;
}

export interface DateInfo {
  issueDate?: Date;
  dailyNumber?: string;
  pageNumber?: string;
}

export interface ValidityInfo {
  hasExpiryDate: boolean;
  expiryDate?: Date;
  isActive: boolean;
}

export interface AssignedLawyer {
  lawyerId: string;
  lawyerName?: string;
  barNumber?: string;
  assignmentDate?: Date;
}

export interface Authorization {
  code: string;
  description: string;
  isGranted: boolean;
}

export interface StandardAuthorizations {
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
}

export interface CommunicationPreferences {
  preferredMethod?: 'email' | 'phone' | 'sms' | 'whatsapp' | 'mail';
  language: string;
}

// Case types based on PRD.md
export interface Case {
  _id: string;
  caseNumber: string;
  clientInfo: ClientInfo;
  opposingParties: OpposingParty[];
  assignedLawyers: CaseAssignedLawyer[];
  caseType: CaseType;
  dateInfo: CaseDateInfo;
  court: Court;
  financial: CaseFinancial;
  hearings: Hearing[];
  notifications: CaseNotification[];
  inspections: Inspection[];
  documents: CaseDocument[];
  status: 'active' | 'closed' | 'archived' | 'transferred';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  colorCode: 'green' | 'red' | 'navy';
  notes?: string;
  tags: string[];
  createdBy: string;
  lastModifiedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ClientInfo {
  clientId: string;
  clientRole: string;
}

export interface OpposingParty {
  partyId?: string;
  name: string;
  tcNumber?: string;
  address?: string;
  phone?: string;
  email?: string;
  role: string;
  lawyer?: OpposingLawyer;
}

export interface OpposingLawyer {
  name?: string;
  barNumber?: string;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CaseAssignedLawyer {
  lawyerId: string;
  assignmentDate: Date;
  isPrimary: boolean;
  authorizationStatus: 'authorized' | 'needs_authorization' | 'unauthorized';
  notes?: string;
}

export interface CaseType {
  legalType: 'hukuk' | 'ceza' | 'idari_yargi' | 'satis_memurlu' | 'arabuluculuk';
  courtType?: string;
  subject?: string;
  description?: string;
}

export interface CaseDateInfo {
  caseDate?: Date;
  filingDate?: Date;
  lastUpdateDate?: Date;
}

export interface Court {
  province?: string;
  district?: string;
  courtName?: string;
  courtNumber?: number;
  fileNumber: FileNumber;
  judge?: string;
  clerk?: string;
  courtroom?: string;
}

export interface FileNumber {
  year: number;
  sequence?: number;
}

export interface CaseFinancial {
  agreedFee: AgreedFee;
  expenses: CaseExpenses;
}

export interface AgreedFee {
  amount?: number;
  currency: string;
  agreementDate?: Date;
  paymentTerms?: string;
  paymentStatus: 'pending' | 'partial' | 'paid' | 'overdue';
}

export interface CaseExpenses {
  advanceAmount?: number;
  spentAmount?: number;
  remainingBalance?: number;
  expenses: Expense[];
}

export interface Expense {
  description?: string;
  amount?: number;
  date?: Date;
  category?: string;
  receipt?: string;
}

export interface Hearing {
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
}

export interface CaseNotification {
  notificationId?: string;
  recipient: 'buro' | 'muvekkil';
  recipientDetails: RecipientDetails;
  method: 'posta' | 'uets';
  serviceDate?: Date;
  deadline?: Date;
  deadlineType: 'kesin' | 'gelecek_celse';
  subject?: string;
  barcode?: string;
  status: 'pending' | 'delivered' | 'returned' | 'expired';
  reminderSettings: ReminderSettings;
  notes?: string;
}

export interface RecipientDetails {
  name?: string;
  role?: string;
}

export interface ReminderSettings {
  earlyReminder: boolean;
  reminderDays?: number;
}

export interface Inspection {
  inspectionId?: string;
  date: Date;
  time?: string;
  location?: string;
  expert?: string;
  participants: string[];
  notes?: string;
  documents: string[];
}

export interface CaseDocument {
  documentId?: string;
  fileName: string;
  filePath: string;
  fileType?: string;
  size?: number;
  category?: string;
  uploadDate: Date;
  uploadedBy: string;
  tags: string[];
  isConfidential: boolean;
}

export interface Document {
  fileName: string;
  filePath: string;
  uploadDate: Date;
}

// Task types
export interface Task {
  _id: string;
  title: string;
  description?: string;
  assignedTo: string[];
  dueDate?: Date;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  relatedCase?: string;
  createdBy: string;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
  message?: string;
}

// Auth types
export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
  expiresAt: Date;
}

// Search and Filter types
export interface ClientSearchParams {
  searchTerm?: string;
  type?: 'individual' | 'corporate';
  status?: 'active' | 'inactive' | 'archived';
  page?: number;
  limit?: number;
}

export interface CaseSearchParams {
  searchTerm?: string;
  clientId?: string;
  caseType?: string;
  status?: string;
  assignedLawyer?: string;
  dateFrom?: Date;
  dateTo?: Date;
  page?: number;
  limit?: number;
}