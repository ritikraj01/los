export enum Availability {
  ACTIVE = 'ACTIVE',
  NOT_ACTIVE = 'NOT_ACTIVE',
}

export enum UserType {
  ADMIN = 'ADMIN',
  SALES_MAKER = 'SALES_MAKER',
  SALES_CHECKER = 'SALES_CHECKER',
  SALES_L1_CHECKER = 'SALES_L1_CHECKER',
  SALES_L2_CHECKER = 'SALES_L2_CHECKER',
  SALES_L3_CHECKER = 'SALES_L3_CHECKER',
  SALES_L4_CHECKER = 'SALES_L4_CHECKER',
  SALES_L5_CHECKER = 'SALES_L5_CHECKER',
  CREDIT_MAKER = 'CREDIT_MAKER',
  CREDIT_CHECKER = 'CREDIT_CHECKER',
  CREDIT_L1_CHECKER = 'CREDIT_L1_CHECKER',
  CREDIT_L2_CHECKER = 'CREDIT_L2_CHECKER',
  CREDIT_L3_CHECKER = 'CREDIT_L3_CHECKER',
  CREDIT_L4_CHECKER = 'CREDIT_L4_CHECKER',
  CREDIT_L5_CHECKER = 'CREDIT_L5_CHECKER',
  OPS_MAKER = 'OPS_MAKER',
  OPS_CHECKER = 'OPS_CHECKER',
  OPS_L1_CHECKER = 'OPS_L1_CHECKER',
  OPS_L2_CHECKER = 'OPS_L2_CHECKER',
  OPS_L3_CHECKER = 'OPS_L3_CHECKER',
  COLLECTION_OFFICER = 'COLLECTION_OFFICER',
  AREA_COLLECTION_MANAGER = 'AREA_COLLECTION_MANAGER',
  NATIONAL_COLLECTION_HEAD = 'NATIONAL_COLLECTION_HEAD',
  OVERALL_COLLECTION_HEAD = 'OVERALL_COLLECTION_HEAD',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum AppStatus {
  DRAFT = 'DRAFT',
  FORM_SUBMITTED = 'FORM_SUBMITTED',
  DEVIATION_L1_SALES = 'DEVIATION_L1_SALES',
  DEVIATION_L2_SALES = 'DEVIATION_L2_SALES',
  DEVIATION_L3_SALES = 'DEVIATION_L3_SALES',
  DEVIATION_L4_SALES = 'DEVIATION_L4_SALES',
  DEVIATION_L5_SALES = 'DEVIATION_L5_SALES',
  SALES_APPROVED = 'SALES_APPROVED',
  CREDIT_FILLED = 'CREDIT_FILLED',
  DEVIATION_L1_CREDIT = 'DEVIATION_L1_CREDIT',
  DEVIATION_L2_CREDIT = 'DEVIATION_L2_CREDIT',
  DEVIATION_L3_CREDIT = 'DEVIATION_L3_CREDIT',
  DEVIATION_L4_CREDIT = 'DEVIATION_L4_CREDIT',
  DEVIATION_L5_CREDIT = 'DEVIATION_L5_CREDIT',
  CREDIT_APPROVED = 'CREDIT_APPROVED',
  OPS_FILLED = 'OPS_FILLED',
  DEVIATION_L1_OPS = 'DEVIATION_L1_OPS',
  DEVIATION_L2_OPS = 'DEVIATION_L2_OPS',
  DEVIATION_L3_OPS = 'DEVIATION_L3_OPS',
  OPS_APPROVED = 'OPS_APPROVED',
  COLLECTION_FILLED = 'COLLECTION_FILLED',
  DEVIATION_L1_COLLECTION = 'DEVIATION_L1_COLLECTION',
  DEVIATION_L2_COLLECTION = 'DEVIATION_L2_COLLECTION',
  COLLECTION_APPROVED = 'COLLECTION_APPROVED',
  REJECTED = 'REJECTED',
}

export enum LoanType {
  GOLD_LOAN = 'GOLD_LOAN',
  HOME_LOAN = 'HOME_LOAN',
  BUSINESS_LOAN = 'BUSINESS_LOAN',
  PERSONAL_LOAN = 'PERSONAL_LOAN',
  LOAN_AGAINST_SECURITIES = 'LOAN_AGAINST_SECURITIES',
  LOAN_AGAINST_PROPERTY = 'LOAN_AGAINST_PROPERTY',
  TOTO_LOAN = 'TOTO_LOAN',
  CE_LOAN = 'CE_LOAN',
  CV_LOAN = 'CV_LOAN',
  AUTO_LOAN = 'AUTO_LOAN',
  ADVANCE_SALARY = 'ADVANCE_SALARY',
  INVOICE = 'INVOICE',
  GROUP_LOAN = 'GROUP_LOAN',
  OTHER = 'OTHER',
}

export enum AppSource {
  WEBSITE = 'website',
  APP = 'app',
  DEFAULT = 'default',
}

export interface User {
  id: string;
  username: string;
  password: string;
  name: string;
  email?: string;
  mobile?: string;
  userType: UserType[];
  availability?: Availability;
  states: string[];
  cities: string[];
  branches: string[];
  pincodes: string[];
  managerId?: string | null;
  manager?: User | null;
  subordinates?: User[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Customer {
  id: string;
  custId: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  pincode: string;
  aadharNumber?: string;
  panNumber?: string;
  panUrl?: string;
  aadharUrl?: string;
  kycVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
  applications?: Application[];
}

export interface Application {
  id: string;
  leadId: string;
  customer: Customer;
  customerId: string;
  tempAppId?: string;
  appId?: string;
  pincode: string;
  loanType: LoanType;
  acId?: string;
  agId?: string;
  employeeId?: string;
  appSource: AppSource;
  status: AppStatus;
  followUp: boolean;
  createdAt: Date;
  updatedAt: Date;
  kycModule?: unknown;
  financialModule?: unknown;
  GoldColleteralModule?: unknown;
  HomeColleteralModule?: unknown;
  LapColleteralModule?: unknown;
  LasColleteralModule?: unknown;
  CibilUrl?: string;
  Cibil?: string;
  ComercialCibilUrl?: string;
  ComercialCibil?: string;
  FinancialAnalyserUrl?: string;
  FinancialAnalyser?: string;
  BankStatementUrl?: string;
  BankStatement?: string;
  ValuationUrl?: string;
  Valuation?: string;
  Other1Url?: string;
  Other1?: string;
  Other2Url?: string;
  Other2?: string;
  Other3Url?: string;
  Other3?: string;
  Other4Url?: string;
  Other4?: string;
  Other5Url?: string;
  Other5?: string;
  activities?: ActivityLog[];
}

export interface ActivityLog {
  id: string;
  application: Application;
  applicationId: string;
  from: AppStatus;
  to: AppStatus;
  comment?: string;
  date?: Date;
  performedBy: string;
  performedAt: Date;
}

export interface LoanFormData {
  fullName: string;
  loanAmount: number;
  loanPurpose: string;
  employmentStatus: string;
  monthlyIncome: number;
  leadSource: string;
}

export interface KycFormData {
  firstName: string;
  middleName?: string;
  lastName: string;
  phone: string;
  pincode: string;
  aadharNumber: string;
  panNumber: string;
  customerId?: string;
  tempAppId?: string;
  applicationId?: string;
  aadharUrl?: string;
  panUrl?: string;
  form60Url?: string;
}

export interface DataState {
  customers: Customer[];
  applications: Application[];
  loading: boolean;
  error: string | null;
}
