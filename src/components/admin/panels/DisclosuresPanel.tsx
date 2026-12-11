"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  Edit3,
  FileText,
  Languages,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import type {
  DisclosureCategory,
  DisclosureDTO,
  DisclosureStatus,
} from "@/lib/types";
import { DEFAULT_FISCAL_YEAR, getCurrentFiscalYear } from "@/lib/fiscal-year";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { toast } from "@/components/liquid-glass/glass-toast";
import { DISKLOS_SECONDARY_BTN_CLASS } from "@/lib/disklose-glass";
import {
  AdminField,
  AdminFormSection,
  AdminGlassSelect,
  AdminInput,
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
  isFeatured: boolean;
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
    fiscalYear: String(DEFAULT_FISCAL_YEAR),
    quarter: "Q4",
    fileName: "",
    fileSize: "1.2 MB",
    fileUrl: "",
    verified: true,
    isFeatured: false,
    status: "PUBLISHED",
  };
}

export function DisclosuresPanel({
  items,
  onRefresh,
  externalCreateTrigger,
  onConsumeCreateTrigger,
}: DisclosuresPanelProps) {
  const currentFY = useCurrentFiscalYear();
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [previewLang, setPreviewLang] = useState<"en" | "fil">("en");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<"basics" | "bilingual" | "publish">("basics");
  const [editing, setEditing] = useState<DisclosureDTO | null>(null);
  const [form, setForm] = useState<DisclosureFormState>(createEmptyForm());
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deletingItem, setDeletingItem] = useState<DisclosureDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Open modal when triggered from header/overview quick publish
  useEffect(() => {
    if (externalCreateTrigger?.open) {
      setEditing(null);
      setForm(createEmptyForm(externalCreateTrigger.category ?? "ABYIP"));
      setFormError(null);
      setModalStep("basics");
      setModalOpen(true);
      onConsumeCreateTrigger?.();
    }
  }, [externalCreateTrigger, onConsumeCreateTrigger]);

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
    setModalStep("basics");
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
      isFeatured: item.isFeatured,
      status: item.status,
    });
    setFormError(null);
    setModalStep("basics");
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!form.titleEn.trim() || !form.summaryEn.trim()) {
      setModalStep("basics");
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
        fiscalYear: Number(form.fiscalYear) || getCurrentFiscalYear(),
        quarter: form.quarter.trim() || "Q4",
        fileName: form.fileName.trim() || null,
        fileSize: form.fileSize.trim() || null,
        fileUrl: form.fileUrl.trim() || null,
        verified: form.verified,
        isFeatured: form.isFeatured,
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
        const msg = data?.error ?? "Unable to save disclosure record.";
        setFormError(msg);
        toast.error(msg);
        return;
      }

      setModalOpen(false);
      toast.success(
        editing ? "Disclosure updated" : "Disclosure published",
        { description: form.titleEn.trim() }
      );
      await onRefresh();
    } catch {
      setFormError("Network error while saving disclosure. Try again.");
      toast.error("Network error while saving disclosure.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleFeatured = async (item: DisclosureDTO) => {
    const next = !item.isFeatured;
    try {
      const res = await fetch(`/api/disclosures/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ isFeatured: next }),
      });
      if (!res.ok) {
        toast.error("Unable to update featured disclosure.");
        return;
      }
      toast.success(
        next ? "Pinned as featured disclosure" : "Removed from featured spotlight",
        { description: item.titleEn }
      );
      await onRefresh();
    } catch {
      toast.error("Network error while updating featured status.");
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
        toast.success("Disclosure deleted", {
          description: deletingItem.titleEn,
        });
        setDeletingItem(null);
        await onRefresh();
      } else {
        toast.error("Unable to delete disclosure record.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar — Full Liquid Glass Controls */}
      <section className="surface-bento min-w-0 rounded-[26px] p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-2.5">
            <div className="min-w-0 flex-1 basis-[200px]">
              <GlassInput
                id="disclosure-search"
                type="search"
                size="md"
                aria-label="Search disclosures"
                value={search}
                onValueChange={(v) => setSearch(v)}
                clearable
                clearLabel="Clear search"
                start={<Search className="h-4 w-4 text-primary-pink" aria-hidden="true" />}
                placeholder="Search CBYDP, ABYIP, SOBA, or code…"
                className="w-full"
              />
            </div>

            <GlassTabs
              aria-label="Preview language"
              size="sm"
              value={previewLang}
              onValueChange={(v) => {
                if (v === "en" || v === "fil") setPreviewLang(v);
              }}
              highlightClassName="bg-[#FF4D94] text-white"
              options={[
                { value: "en", label: "EN" },
                { value: "fil", label: "FIL" },
              ]}
            />
          </div>

          <GlassButton
            size="md"
            material="tinted"
            icon={<Plus className="h-4 w-4" aria-hidden="true" />}
            iconPosition="start"
            onClick={openCreate}
            className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
          >
            New Disclosure
          </GlassButton>
        </div>

        <div className="no-scrollbar mt-3 max-w-full overflow-x-auto py-0.5">
          <GlassTabs
            aria-label="Filter by disclosure category"
            size="sm"
            value={categoryFilter}
            onValueChange={(v) => setCategoryFilter(v)}
            highlightClassName="bg-[#FF4D94] text-white"
            options={[
              { value: "ALL", label: "All" },
              ...CATEGORIES.map((c) => ({
                value: c,
                label: c.replace("_", " "),
              })),
            ]}
          />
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
              className="surface-bento flex min-w-0 flex-col gap-4 rounded-[26px] p-5 sm:flex-row sm:items-center sm:justify-between"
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
                  {item.isFeatured ? (
                    <span className="pill-pink-3d inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                      <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                      FEATURED
                    </span>
                  ) : null}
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
                    <span className="break-all">
                      File: {item.fileName}
                      {item.fileSize ? ` (${item.fileSize})` : ""}
                    </span>
                  ) : null}
                  <span>Published {formatShortDate(item.publishedAt)}</span>
                </div>
              </div>

              <GlassButtonGroup
                size="sm"
                aria-label={`Actions for ${item.titleEn}`}
                className="w-fit shrink-0 self-start border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/10"
              >
                <GlassButtonGroupItem
                  reveal={item.isFeatured ? "Featured" : "Feature"}
                  aria-label={
                    item.isFeatured
                      ? `Unfeature ${item.titleEn}`
                      : `Feature ${item.titleEn} on Transparency Board`
                  }
                  onClick={() => void handleToggleFeatured(item)}
                >
                  <Star
                    className={`h-3.5 w-3.5 text-primary-pink ${item.isFeatured ? "fill-current" : ""}`}
                    aria-hidden="true"
                  />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  reveal="Edit"
                  onClick={() => openEdit(item)}
                >
                  <Edit3 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  reveal="Delete"
                  onClick={() => setDeletingItem(item)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
            </article>
          ))
        )}
      </section>

      {/* Create / Edit Disclosure Modal — Calm 3-Step Tabbed Liquid Glass Dialog */}
      <AdminModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        eyebrow="PUBLIC TRANSPARENCY BOARD • EN / FIL"
        title={editing ? "Edit Bilingual Disclosure" : "Publish New Disclosure"}
        description="Step through basics, optional Filipino copy, and publishing details."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <GlassTabs
            aria-label="Disclosure form sections"
            size="sm"
            value={modalStep}
            onValueChange={(v) =>
              setModalStep(v as "basics" | "bilingual" | "publish")
            }
            highlightClassName="bg-[#FF4D94] text-white"
            className="!flex w-full [&>button]:flex-1 [&>[role=radio]]:flex-1"
            options={[
              { value: "basics", label: "1. Basics" },
              { value: "bilingual", label: "2. Filipino & Body" },
              { value: "publish", label: "3. File & Publish" },
            ]}
          />

          {modalStep === "basics" ? (
            <AdminFormSection title="Classification & Core Details">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <AdminGlassSelect
                  label="Category *"
                  value={form.category}
                  onValueChange={(val) =>
                    setForm({ ...form, category: val as DisclosureCategory })
                  }
                  options={CATEGORIES.map((c) => ({
                    value: c,
                    label: c.replace("_", " "),
                  }))}
                />

                <AdminField id="disc-ref" label="Reference Code" hint="Auto if blank">
                  <AdminInput
                    id="disc-ref"
                    value={form.referenceCode}
                    onChange={(e) => setForm({ ...form, referenceCode: e.target.value })}
                    placeholder={`SK-ABYIP-${currentFY}-01…`}
                    spellCheck={false}
                  />
                </AdminField>
              </div>

              <div className="space-y-1.5">
                <span className="block font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase">
                  Visibility Status
                </span>
                <GlassTabs
                  aria-label="Disclosure visibility status"
                  size="sm"
                  value={form.status}
                  onValueChange={(val) =>
                    setForm({ ...form, status: val as DisclosureStatus })
                  }
                  highlightClassName="bg-[#FF4D94] text-white"
                  className="!flex w-full [&>button]:flex-1 [&>[role=radio]]:flex-1"
                  options={[
                    { value: "PUBLISHED", label: "Published" },
                    { value: "DRAFT", label: "Draft" },
                    { value: "ARCHIVED", label: "Archived" },
                  ]}
                />
              </div>

              <AdminField id="disc-title-en" label="Title (English)" required>
                <AdminInput
                  id="disc-title-en"
                  required
                  value={form.titleEn}
                  onChange={(e) => setForm({ ...form, titleEn: e.target.value })}
                  placeholder={`${currentFY} Annual Barangay Youth Investment Plan…`}
                />
              </AdminField>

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
            </AdminFormSection>
          ) : null}

          {modalStep === "bilingual" ? (
            <AdminFormSection
              title="Filipino Copy & Full Details"
              description="Optional — blank Filipino fields automatically fall back to your English copy."
            >
              <AdminField id="disc-title-fil" label="Title (Filipino)">
                <AdminInput
                  id="disc-title-fil"
                  value={form.titleFil}
                  onChange={(e) => setForm({ ...form, titleFil: e.target.value })}
                  placeholder={`Taunang Plano at Badyet ng SK ${currentFY}…`}
                />
              </AdminField>

              <AdminField id="disc-sum-fil" label="Buod sa Simpleng Salita (FIL)">
                <AdminTextarea
                  id="disc-sum-fil"
                  rows={2}
                  value={form.summaryFil}
                  onChange={(e) => setForm({ ...form, summaryFil: e.target.value })}
                  placeholder="Malinaw na paliwanag sa Filipino…"
                />
              </AdminField>

              <div className="grid gap-3.5 sm:grid-cols-2">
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
            </AdminFormSection>
          ) : null}

          {modalStep === "publish" ? (
            <AdminFormSection title="Document Metadata & Verification">
              <div className="grid gap-3.5 sm:grid-cols-2">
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
                    placeholder={`ABYIP_${currentFY}.pdf…`}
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

              <AdminSwitchField
                id="disc-featured"
                label="Feature on Transparency Board"
                description="Pins this filing as the top spotlight on the public Transparency Board and Overview page."
                checked={form.isFeatured}
                onCheckedChange={(checked) => setForm({ ...form, isFeatured: checked })}
              />
            </AdminFormSection>
          ) : null}

          {formError ? (
            <p
              role="alert"
              aria-live="polite"
              className="rounded-2xl border border-primary-pink/40 bg-primary-container/35 px-4 py-2.5 text-xs font-semibold text-on-surface"
            >
              {formError}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <GlassButton
              size="md"
              material="tinted"
              onClick={() => setModalOpen(false)}
              className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-xs font-bold tracking-wider uppercase`}
            >
              Cancel
            </GlassButton>

            <div className="flex items-center gap-2.5">
              {modalStep !== "publish" ? (
                <GlassButton
                  size="md"
                  material="tinted"
                  onClick={() =>
                    setModalStep(modalStep === "basics" ? "bilingual" : "publish")
                  }
                  className={`${DISKLOS_SECONDARY_BTN_CLASS} font-mono text-xs font-bold tracking-wider uppercase`}
                >
                  Next
                </GlassButton>
              ) : null}
              <GlassButton
                type="submit"
                size="md"
                material="tinted"
                disabled={isSaving}
                className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
              >
                {isSaving
                  ? "Saving…"
                  : editing
                    ? "Save Changes"
                    : "Publish Disclosure"}
              </GlassButton>
            </div>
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
