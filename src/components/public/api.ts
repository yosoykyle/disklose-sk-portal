import { getCurrentFiscalYear } from "@/lib/fiscal-year";
import type {
  BudgetAllocationDTO,
  BudgetSummaryDTO,
  BudgetTransactionDTO,
  DisclosureDTO,
  FeedbackCategory,
  ProgramDTO,
  ProjectDTO,
  YouthFeedbackDTO,
} from "@/lib/types";

export interface PublicDisclosure {
  id: string;
  referenceCode: string;
  category: string;
  titleEn: string;
  titleFil: string;
  summaryEn: string;
  summaryFil: string;
  bodyEn: string;
  bodyFil: string;
  publishedAt: string;
  verifiedBy: string;
  fileUrl: string | null;
  fileName: string | null;
  fileSize: string | null;
  fiscalYear: number;
  quarter: string;
  isFeatured: boolean;
  status: string;
}

export interface PublicBudgetCategory {
  id: string;
  name: string;
  allocated: number;
  utilized: number;
  utilizationRate: number;
  fiscalYear: number;
  description: string | null;
}

export interface PublicBudgetTransaction {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
  referenceNo: string;
  vendor: string;
  type: string;
}

export interface PublicBudgetSummary {
  fiscalYear: number;
  totalAllocated: number;
  totalUtilized: number;
  remainingBalance: number;
  utilizationRate: number;
  categories: PublicBudgetCategory[];
  transactions: PublicBudgetTransaction[];
}

export interface PublicProject {
  id: string;
  title: string;
  titleFil: string | null;
  description: string;
  category: string;
  status: string;
  progress: number;
  budget: number;
  spent: number;
  location: string;
  startDate: string | null;
  targetDate: string | null;
  leadOfficial: string;
}

export interface PublicProgram {
  id: string;
  title: string;
  titleFil: string | null;
  description: string;
  category: string;
  eventDate: string;
  endDate: string | null;
  timeLabel: string;
  location: string;
  organizer: string;
  slots: number | null;
  registered: number;
  status: string;
  isFeatured: boolean;
}

export interface PublicFeedbackItem {
  id: string;
  trackingCode: string;
  authorName: string;
  isAnonymous: boolean;
  category: string;
  subject: string;
  message: string;
  status: string;
  officialResponse: string | null;
  respondedBy: string | null;
  respondedAt: string | null;
  createdAt: string;
}

export function formatPHP(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "TBA";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function calcPercent(part: number, total: number): number {
  if (!total || total <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((part / total) * 100)));
}

function mapDisclosure(d: DisclosureDTO): PublicDisclosure {
  return {
    id: String(d.id),
    referenceCode: d.referenceCode,
    category: d.category,
    titleEn: d.titleEn,
    titleFil: d.titleFil,
    summaryEn: d.summaryEn,
    summaryFil: d.summaryFil,
    bodyEn: d.bodyEn,
    bodyFil: d.bodyFil,
    publishedAt: d.publishedAt,
    verifiedBy: d.verifiedBy ?? "SK Council Secretariat",
    fileUrl: d.fileUrl,
    fileName: d.fileName,
    fileSize: d.fileSize,
    fiscalYear: d.fiscalYear,
    quarter: d.quarter,
    isFeatured: Boolean(d.isFeatured),
    status: d.status,
  };
}

function mapProject(p: ProjectDTO): PublicProject {
  return {
    id: String(p.id),
    title: p.title,
    titleFil: p.titleFil,
    description: p.description,
    category: p.category,
    status: p.status,
    progress: p.progress,
    budget: p.budget,
    spent: p.spent,
    location: p.location,
    startDate: p.startDate,
    targetDate: p.targetEndDate,
    leadOfficial: p.leadOfficial,
  };
}

function mapProgram(p: ProgramDTO): PublicProgram {
  return {
    id: String(p.id),
    title: p.title,
    titleFil: p.titleFil,
    description: p.description,
    category: p.category,
    eventDate: p.eventDate,
    endDate: p.endDate,
    timeLabel: p.timeLabel,
    location: p.location,
    organizer: p.organizer,
    slots: p.capacity,
    registered: p.registeredCount,
    status: p.status,
    isFeatured: p.isFeatured,
  };
}

function mapFeedback(f: YouthFeedbackDTO): PublicFeedbackItem {
  const isAnon =
    !f.authorName ||
    f.authorName.trim().toLowerCase().startsWith("anon");
  return {
    id: String(f.id),
    trackingCode: f.trackingCode,
    authorName: isAnon ? "Anonymous Youth" : f.authorName,
    isAnonymous: isAnon,
    category: f.category,
    subject: f.subject,
    message: f.message,
    status: f.status,
    officialResponse: f.adminResponse,
    respondedBy: f.respondedBy,
    respondedAt: f.respondedAt,
    createdAt: f.createdAt,
  };
}

export async function fetchDisclosures(params?: {
  search?: string;
  category?: string;
  status?: "PUBLISHED" | "ARCHIVED";
}): Promise<PublicDisclosure[]> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set("search", params.search);
  if (params?.category && params.category !== "ALL") qs.set("category", params.category);
  if (params?.status) qs.set("status", params.status);
  const url = `/api/disclosures${qs.toString() ? `?${qs.toString()}` : ""}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load disclosures");
  const json = (await res.json()) as { items?: DisclosureDTO[] };
  return (json.items ?? []).map(mapDisclosure);
}

export async function fetchDisclosureById(id: string): Promise<PublicDisclosure | null> {
  const res = await fetch(`/api/disclosures/${encodeURIComponent(id)}`, {
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load disclosure");
  const json = (await res.json()) as { item?: DisclosureDTO };
  return json.item ? mapDisclosure(json.item) : null;
}

export async function fetchBudget(
  fiscalYear?: number
): Promise<PublicBudgetSummary> {
  const qs =
    typeof fiscalYear === "number" ? `?fiscalYear=${fiscalYear}` : "";
  const res = await fetch(`/api/budget${qs}`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load budget");
  const json = (await res.json()) as BudgetSummaryDTO;

  const catNameById = new Map<number, string>();
  const categories: PublicBudgetCategory[] = (json.categories ?? []).map(
    (c: BudgetAllocationDTO) => {
      catNameById.set(c.id, c.category);
      return {
        id: String(c.id),
        name: c.category,
        allocated: c.allocatedAmount,
        utilized: c.utilizedAmount,
        utilizationRate: c.utilizationRate,
        fiscalYear: c.fiscalYear,
        description: c.description,
      };
    }
  );

  const transactions: PublicBudgetTransaction[] = (json.recentTransactions ?? []).map(
    (t: BudgetTransactionDTO) => ({
      id: String(t.id),
      title: t.title,
      category: catNameById.get(t.allocationId) ?? "SK Fund",
      amount: t.amount,
      date: t.transactionDate,
      referenceNo: t.referenceNo,
      vendor: t.vendor,
      type: t.type,
    })
  );

  return {
    fiscalYear: json.fiscalYear ?? fiscalYear ?? getCurrentFiscalYear(),
    totalAllocated: json.totalAllocated ?? 0,
    totalUtilized: json.totalUtilized ?? 0,
    remainingBalance: json.remainingBalance ?? 0,
    utilizationRate: json.utilizationRate ?? 0,
    categories,
    transactions,
  };
}

export async function fetchProjects(): Promise<PublicProject[]> {
  const res = await fetch("/api/projects", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load projects");
  const json = (await res.json()) as { items?: ProjectDTO[] };
  return (json.items ?? []).map(mapProject);
}

export async function fetchPrograms(): Promise<PublicProgram[]> {
  const res = await fetch("/api/programs", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load programs");
  const json = (await res.json()) as { items?: ProgramDTO[] };
  return (json.items ?? []).map(mapProgram);
}

export async function fetchFeedback(): Promise<PublicFeedbackItem[]> {
  const res = await fetch("/api/feedback", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load feedback");
  const json = (await res.json()) as { items?: YouthFeedbackDTO[] };
  return (json.items ?? []).map(mapFeedback);
}

export async function submitFeedback(payload: {
  authorName: string;
  authorEmail?: string;
  isAnonymous: boolean;
  category: FeedbackCategory;
  subject: string;
  message: string;
  purok?: string;
}): Promise<PublicFeedbackItem> {
  const res = await fetch("/api/feedback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      category: payload.category,
      subject: payload.subject,
      message: payload.message,
      authorName: payload.isAnonymous ? "Anonymous" : payload.authorName,
      authorEmail: payload.isAnonymous ? undefined : payload.authorEmail || undefined,
      purok: payload.isAnonymous ? undefined : payload.purok || undefined,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || "Could not submit feedback. Please try again.");
  }
  const json = (await res.json()) as { item: YouthFeedbackDTO };
  return mapFeedback(json.item);
}

export async function registerForProgram(
  programId: string,
  payload: {
    fullName: string;
    age: number;
    purok: string;
    contactEmail?: string;
  }
): Promise<{ registeredCount: number }> {
  const res = await fetch(
    `/api/programs/${encodeURIComponent(programId)}/register`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      typeof err?.error === "string"
        ? err.error
        : "Unable to complete event registration."
    );
  }
  return (await res.json()) as { registeredCount: number };
}
