export type DisclosureCategory =
  | "ABYIP"
  | "CBYDP"
  | "BUDGET"
  | "RESOLUTION"
  | "PROCUREMENT"
  | "MEETING_MINUTES"
  | "PROFILING"
  | "PROJECT_REPORT"
  | "AUDIT";

export type DisclosureStatus = "PUBLISHED" | "DRAFT" | "ARCHIVED";

export type TransactionType = "EXPENSE" | "ALLOCATION";

export type ProjectStatus = "PLANNED" | "ONGOING" | "COMPLETED" | "DELAYED";

export type ProgramCategory =
  | "SPORTS"
  | "EDUCATION"
  | "HEALTH"
  | "ENVIRONMENT"
  | "CIVIC"
  | "LIVELIHOOD"
  | "AID";

export type ProgramStatus = "UPCOMING" | "ONGOING" | "COMPLETED" | "CANCELLED";

export type FeedbackCategory =
  | "PROJECTS"
  | "BUDGET"
  | "PROGRAMS"
  | "OTHER"
  | "SUGGESTION"
  | "CONCERN"
  | "INQUIRY"
  | "APPRECIATION";

export type FeedbackStatus = "PENDING" | "IN_REVIEW" | "RESPONDED" | "RESOLVED";

export type AdminRole =
  | "SK_CHAIRPERSON"
  | "SK_TREASURER"
  | "SK_SECRETARY"
  | "ADMIN";

export interface DisclosureDTO {
  id: number;
  referenceCode: string;
  titleEn: string;
  titleFil: string;
  summaryEn: string;
  summaryFil: string;
  bodyEn: string;
  bodyFil: string;
  category: DisclosureCategory;
  fiscalYear: number;
  quarter: string;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: string | null;
  verified: boolean;
  verifiedBy: string | null;
  verifiedAt: string | null;
  isFeatured: boolean;
  status: DisclosureStatus;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetTransactionDTO {
  id: number;
  allocationId: number;
  title: string;
  vendor: string;
  amount: number;
  type: TransactionType;
  referenceNo: string;
  transactionDate: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface BudgetAllocationDTO {
  id: number;
  fiscalYear: number;
  category: string;
  allocatedAmount: number;
  utilizedAmount: number;
  utilizationRate: number;
  colorHex: string | null;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  transactions?: BudgetTransactionDTO[];
}

export interface BudgetSummaryDTO {
  fiscalYear: number;
  totalAllocated: number;
  totalUtilized: number;
  remainingBalance: number;
  utilizationRate: number;
  categories: BudgetAllocationDTO[];
  recentTransactions: BudgetTransactionDTO[];
}

export interface ProjectDTO {
  id: number;
  title: string;
  titleFil: string | null;
  description: string;
  category: string;
  location: string;
  status: ProjectStatus;
  progress: number;
  budget: number;
  spent: number;
  startDate: string | null;
  targetEndDate: string | null;
  leadOfficial: string;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramDTO {
  id: number;
  title: string;
  titleFil: string | null;
  description: string;
  category: ProgramCategory;
  eventDate: string;
  endDate: string | null;
  timeLabel: string;
  location: string;
  organizer: string;
  capacity: number | null;
  registeredCount: number;
  status: ProgramStatus;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface YouthFeedbackDTO {
  id: number;
  trackingCode: string;
  authorName: string;
  authorEmail: string | null;
  purok: string | null;
  category: FeedbackCategory;
  subject: string;
  message: string;
  status: FeedbackStatus;
  adminResponse: string | null;
  respondedBy: string | null;
  respondedAt: string | null;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserDTO {
  id: number;
  email: string;
  name: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
}

export interface ApiErrorResponse {
  error: string;
  details?: string;
}
