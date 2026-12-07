"use client";

import { useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Edit3,
  FileText,
  Languages,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import type {
  DisclosureCategory,
  DisclosureDTO,
  DisclosureStatus,
} from "@/lib/types";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminSwitchField,
  AdminTextarea,
  formatShortDate,
} from "@/components/admin/AdminFormFields";

const CATEGORIES: DisclosureCategory[] = [
  "ABYIP",
  "CBYDP",
  "BUDGET",
  "RESOLUTION",
  "PROCUREMENT",
  "MEETING_MINUTES",
  "PROFILING",
  "PROJECT_REPORT",
  "AUDIT",
];

const STATUSES: DisclosureStatus[] = ["PUBLISHED", "DRAFT", "ARCHIVED"];

interface DisclosuresPanelProps {
  items: DisclosureDTO[];
  onRefresh: () => Promise<void>;
  externalCreateTrigger?: { open: boolean; category?: DisclosureCategory };
  onConsumeCreateTrigger?: () => void;
}

interface DisclosureFormState {
  referenceCode: string;
  titleEn: string;
  titleFil: string;
  summaryEn: string;
  summaryFil: string;
  bodyEn: string;
  bodyFil: string;
  category: DisclosureCategory;
  fiscalYear: string;
  quarter: string;
  fileName: string;
  fileSize: string;
  fileUrl: string;
  verified: boolean;
  status: DisclosureStatus;
}

function createEmptyForm(category: DisclosureCategory = "ABYIP"): DisclosureFormState {
  return {
    referenceCode: "",
    titleEn: "",
    titleFil: "",
    summaryEn: "",
    summaryFil: "",
    bodyEn: "",
    bodyFil: "",
    category,
    fiscalYear: "2026",
    quarter: "Q4",
    fileName: "",
    fileSize: "1.2 MB",
    fileUrl: "",
    verified: true,
    status: "PUBLISHED",
  };
}

export function DisclosuresPanel({
  items,
  onRefresh,
  externalCreateTrigger,
  onConsumeCreateTrigger,
}: DisclosuresPanelProps) {
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [previewLang, setPreviewLang] = useState<"en" | "fil">("en");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<DisclosureDTO | null>(null);
  const [form, setForm] = useState<DisclosureFormState>(createEmptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingItem, setDeletingItem] = useState<DisclosureDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Open modal when triggered from header/overview quick publish
  if (externalCreateTrigger?.open && !modalOpen) {
    setEditing(null);
    setForm(createEmptyForm(externalCreateTrigger.category ?? "ABYIP"));
    setFormError(null);
    setModalOpen(true);
    onConsumeCreateTrigger?.();
  }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== "ALL" && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.referenceCode.toLowerCase().includes(q) ||
        item.titleEn.toLowerCase().includes(q) ||
        item.titleFil.toLowerCase().includes(q) ||
        item.summaryEn.toLowerCase().includes(q)
      );
    });
  }, [items, search, categoryFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(createEmptyForm());
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (item: DisclosureDTO) => {
    setEditing(item);
    setForm({
      referenceCode: item.referenceCode,
      titleEn: item.titleEn,
      titleFil: item.titleFil,
      summaryEn: item.summaryEn,
      summaryFil: item.summaryFil,
      bodyEn: item.bodyEn,
      bodyFil: item.bodyFil,
      category: item.category,
      fiscalYear: String(item.fiscalYear),
      quarter: item.quarter,
      fileName: item.fileName ?? "",
      fileSize: item.fileSize ?? "",
      fileUrl: item.fileUrl ?? "",
      verified: item.verified,
      status: item.status,
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.titleEn.trim() || !form.summaryEn.trim()) {
      setFormError("English Title and English Summary are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        referenceCode: form.referenceCode.trim() || undefined,
        titleEn: form.titleEn.trim(),
        titleFil: form.titleFil.trim() || form.titleEn.trim(),
        summaryEn: form.summaryEn.trim(),
        summaryFil: form.summaryFil.trim() || form.summaryEn.trim(),
        bodyEn: form.bodyEn.trim() || form.summaryEn.trim(),
        bodyFil:
          form.bodyFil.trim() || form.summaryFil.trim() || form.summaryEn.trim(),
        category: form.category,
        fiscalYear: Number(form.fiscalYear) || 2026,
        quarter: form.quarter.trim() || "Q4",
        fileName: form.fileName.trim() || null,
        fileSize: form.fileSize.trim() || null,
        fileUrl: form.fileUrl.trim() || null,
        verified: form.verified,
        status: form.status,
      };

      const url = editing ? `/api/disclosures/${editing.id}` : "/api/disclosures";
      const method = editing ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setFormError(data?.error ?? "Unable to save disclosure record.");
        return;
      }

      setModalOpen(false);
      await onRefresh();
    } catch {
      setFormError("Network error while saving disclosure. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/disclosures/${deletingItem.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        setDeletingItem(null);
        await onRefresh();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <section className="surface-bento rounded-[28px] p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="surface-recessed flex min-w-[220px] flex-1 items-center gap-2.5 rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-primary-pink">
              <Search className="h-4 w-4 text-primary-pink" aria-hidden="true" />
              <label htmlFor="disclosure-search" className="sr-only">
                Search disclosures
              </label>
              <input
                id="disclosure-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search CBYDP, ABYIP, SOBA, or code…"
                className="w-full bg-transparent text-base text-on-surface placeholder:text-on-surface-variant/60 focus:outline-none sm:text-sm"
              />
            </div>

            <select
              aria-label="Filter by disclosure category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="surface-recessed w-fit shrink-0 rounded-full bg-surface-recessed px-4 py-2.5 font-mono text-base font-bold tracking-wider text-on-surface uppercase focus-visible:outline-2 focus-visible:outline-primary-pink sm:text-[11px]"
            >
              <option value="ALL">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replace("_", " ")}
                </option>
              ))}
            </select>

            <div className="surface-recessed inline-flex w-fit shrink-0 items-center rounded-full p-1">
              <button
                type="button"
                onClick={() => setPreviewLang("en")}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                  previewLang === "en"
                    ? "pill-pink-3d"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setPreviewLang("fil")}
                className={`cursor-pointer rounded-full px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                  previewLang === "fil"
                    ? "pill-pink-3d"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                FIL
              </button>
            </div>
          </div>

          <motion.button
            type="button"
            whileTap={{ scale: 0.96, y: 1 }}
            onClick={openCreate}
            className="pill-pink-3d inline-flex w-fit shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Disclosure</span>
          </motion.button>
        </div>
      </section>

      {/* Disclosures List */}
      <section className="space-y-3">
        {filtered.length === 0 ? (
          <div className="surface-bento rounded-[28px] p-10 text-center">
            <FileText
              className="mx-auto h-8 w-8 text-primary-pink"
              aria-hidden="true"
            />
            <p className="mt-3 font-display text-lg font-bold text-on-surface">
              No Disclosures Match Your Filter
            </p>
            <p className="mt-1 text-sm text-on-surface-variant">
              Adjust your search terms or publish a new bilingual SK disclosure.
            </p>
          </div>
        ) : (
          filtered.map((item) => (
            <article
              key={item.id}
              className="surface-bento flex flex-col gap-4 rounded-[26px] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                    {item.category.replace("_", " ")}
                  </span>
                  <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                    {item.referenceCode}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-on-surface-variant tabular-nums">
                    FY {item.fiscalYear} • {item.quarter}
                  </span>
                  {item.verified ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-primary-pink">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Verified
                    </span>
                  ) : null}
                  {item.status !== "PUBLISHED" ? (
                    <span className="surface-recessed rounded-full px-2 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                      {item.status}
                    </span>
                  ) : null}
                </div>

                <h3 className="font-display text-lg font-extrabold text-on-surface">
                  {previewLang === "en" ? item.titleEn : item.titleFil}
                </h3>
                <p className="line-clamp-2 text-sm text-on-surface-variant">
                  {previewLang === "en" ? item.summaryEn : item.summaryFil}
                </p>

                <div className="flex flex-wrap items-center gap-3 border-t border-on-surface/10 pt-2.5 font-mono text-[10px] text-on-surface-variant tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Languages className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    Bilingual EN/FIL
                  </span>
                  {item.fileName ? (
                    <span>
                      File: {item.fileName}
                      {item.fileSize ? ` (${item.fileSize})` : ""}
                    </span>
                  ) : null}
                  <span>Published {formatShortDate(item.publishedAt)}</span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="pill-tactile-3d inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  <Edit3 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingItem(item)}
                  aria-label={`Delete ${item.titleEn}`}
                  className="pill-tactile-3d inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-on-surface-variant transition-colors hover:text-primary-pink focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))
        )}
      </section>

      {/* Create / Edit Disclosure Modal */}
      <AdminModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        eyebrow="PUBLIC TRANSPARENCY BOARD • EN / FIL"
        title={editing ? "Edit Bilingual Disclosure" : "Publish New Disclosure"}
        description="Provide both English and plain-language Filipino copy so youth visitors can toggle seamlessly."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="disc-cat" label="Category" required>
              <AdminSelect
                id="disc-cat"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as DisclosureCategory })
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c.replace("_", " ")}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

            <AdminField id="disc-ref" label="Reference Code" hint="Auto if blank">
              <AdminInput
                id="disc-ref"
                value={form.referenceCode}
                onChange={(e) => setForm({ ...form, referenceCode: e.target.value })}
                placeholder="SK-ABYIP-2026-01…"
                spellCheck={false}
              />
            </AdminField>

            <AdminField id="disc-status" label="Status">
              <AdminSelect
                id="disc-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as DisclosureStatus })
                }
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="disc-title-en" label="Title (English)" required>
              <AdminInput
                id="disc-title-en"
                required
                value={form.titleEn}
                onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                placeholder="2026 Annual Barangay Youth Investment Plan…"
              />
            </AdminField>

            <AdminField id="disc-title-fil" label="Title (Filipino)">
              <AdminInput
                id="disc-title-fil"
                value={form.titleFil}
                onChange={(e) => setForm({ ...form, titleFil: e.target.value })}
                placeholder="Taunang Plano at Badyet ng SK 2026…"
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="disc-sum-en" label="Plain-Language Summary (EN)" required>
              <AdminTextarea
                id="disc-sum-en"
                rows={3}
                required
                value={form.summaryEn}
                onChange={(e) => setForm({ ...form, summaryEn: e.target.value })}
                placeholder="Clear overview for youth readers…"
              />
            </AdminField>

            <AdminField id="disc-sum-fil" label="Buod sa Simpleng Salita (FIL)">
              <AdminTextarea
                id="disc-sum-fil"
                rows={3}
                value={form.summaryFil}
                onChange={(e) => setForm({ ...form, summaryFil: e.target.value })}
                placeholder="Malinaw na paliwanag sa Filipino…"
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="disc-body-en" label="Full Body (EN)">
              <AdminTextarea
                id="disc-body-en"
                rows={3}
                value={form.bodyEn}
                onChange={(e) => setForm({ ...form, bodyEn: e.target.value })}
                placeholder="Full disclosure details and breakdown…"
              />
            </AdminField>

            <AdminField id="disc-body-fil" label="Buong Nilalaman (FIL)">
              <AdminTextarea
                id="disc-body-fil"
                rows={3}
                value={form.bodyFil}
                onChange={(e) => setForm({ ...form, bodyFil: e.target.value })}
                placeholder="Buong detalye ng ulat sa Filipino…"
              />
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <AdminField id="disc-fy" label="Fiscal Year">
              <AdminInput
                id="disc-fy"
                type="number"
                value={form.fiscalYear}
                onChange={(e) => setForm({ ...form, fiscalYear: e.target.value })}
              />
            </AdminField>
            <AdminField id="disc-q" label="Quarter">
              <AdminInput
                id="disc-q"
                value={form.quarter}
                onChange={(e) => setForm({ ...form, quarter: e.target.value })}
                placeholder="Q4…"
              />
            </AdminField>
            <AdminField id="disc-fname" label="PDF File Name">
              <AdminInput
                id="disc-fname"
                value={form.fileName}
                onChange={(e) => setForm({ ...form, fileName: e.target.value })}
                placeholder="ABYIP_2026.pdf…"
              />
            </AdminField>
            <AdminField id="disc-fsize" label="File Size">
              <AdminInput
                id="disc-fsize"
                value={form.fileSize}
                onChange={(e) => setForm({ ...form, fileSize: e.target.value })}
                placeholder="1.4 MB…"
              />
            </AdminField>
          </div>

          <AdminSwitchField
            id="disc-verified"
            label="Mark as CYDO / DILG Verified"
            description="Displays the official verification seal on the public transparency board."
            checked={form.verified}
            onCheckedChange={(checked) => setForm({ ...form, verified: checked })}
          />

          {formError ? (
            <p
              role="alert"
              aria-live="polite"
              className="rounded-2xl border border-primary-pink/40 bg-primary-container/35 px-4 py-2.5 text-xs font-semibold text-on-surface"
            >
              {formError}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="pill-tactile-3d cursor-pointer rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="pill-pink-3d cursor-pointer rounded-full px-6 py-2.5 font-mono text-xs font-bold tracking-wider uppercase disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              {isSaving
                ? "Saving…"
                : editing
                  ? "Save Changes"
                  : "Publish Disclosure"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
        itemLabel={deletingItem?.titleEn ?? ""}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
