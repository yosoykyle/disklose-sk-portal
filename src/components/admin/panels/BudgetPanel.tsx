"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Edit3, Plus, ReceiptText } from "lucide-react";
import type { BudgetAllocationDTO, BudgetSummaryDTO } from "@/lib/types";
import { useCurrentFiscalYear } from "@/lib/use-fiscal-year";
import { RecessedProgressBar } from "@/components/ui/RecessedProgressBar";
import { AdminModal } from "@/components/admin/AdminModal";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  AdminField,
  AdminFormSection,
  AdminGlassSelect,
  AdminInput,
  AdminTextarea,
  formatPHP,
  formatShortDate,
} from "@/components/admin/AdminFormFields";
import {
  AdminSectorBar,
  AdminWidgetRing,
} from "@/components/admin/AdminWidgetRing";

interface BudgetPanelProps {
  budget: BudgetSummaryDTO | null;
  onRefresh: () => Promise<void>;
}

export function BudgetPanel({ budget, onRefresh }: BudgetPanelProps) {
  const currentFY = useCurrentFiscalYear();
  const activeFY = budget?.fiscalYear ?? currentFY;
  const [allocModalOpen, setAllocModalOpen] = useState(false);
  const [editingAlloc, setEditingAlloc] = useState<BudgetAllocationDTO | null>(null);
  const [allocForm, setAllocForm] = useState({
    category: "",
    allocatedAmount: "",
    utilizedAmount: "",
    description: "",
    colorHex: "#FF4D94",
  });

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [txForm, setTxForm] = useState({
    allocationId: "",
    title: "",
    vendor: "",
    amount: "",
    referenceNo: "",
    notes: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const budgetSegments = (budget?.categories ?? []).map((cat) => ({
    id: cat.id,
    label: cat.category,
    amount: cat.allocatedAmount,
    sharePercent:
      budget && budget.totalAllocated > 0
        ? Math.round((cat.allocatedAmount / budget.totalAllocated) * 100)
        : 0,
  }));

  const openCreateAllocation = () => {
    setEditingAlloc(null);
    setAllocForm({
      category: "",
      allocatedAmount: "200000",
      utilizedAmount: "0",
      description: "",
      colorHex: "#FF4D94",
    });
    setError(null);
    setAllocModalOpen(true);
  };

  const openEditAllocation = (alloc: BudgetAllocationDTO) => {
    setEditingAlloc(alloc);
    setAllocForm({
      category: alloc.category,
      allocatedAmount: String(alloc.allocatedAmount),
      utilizedAmount: String(alloc.utilizedAmount),
      description: alloc.description ?? "",
      colorHex: alloc.colorHex ?? "#FF4D94",
    });
    setError(null);
    setAllocModalOpen(true);
  };

  const openLogTransaction = () => {
    setTxForm({
      allocationId: String(budget?.categories[0]?.id ?? ""),
      title: "",
      vendor: "",
      amount: "",
      referenceNo: "",
      notes: "",
    });
    setError(null);
    setTxModalOpen(true);
  };

  const handleSaveAllocation = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const allocatedAmount = Number(allocForm.allocatedAmount);
    const utilizedAmount = Number(allocForm.utilizedAmount || 0);

    if (!allocForm.category.trim() || !Number.isFinite(allocatedAmount) || allocatedAmount <= 0) {
      setError("Enter a valid category name and positive allocation amount.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/budget", {
        method: editingAlloc ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(
          editingAlloc
            ? {
                id: editingAlloc.id,
                category: allocForm.category.trim(),
                allocatedAmount,
                utilizedAmount,
                description: allocForm.description.trim() || null,
                colorHex: allocForm.colorHex,
              }
            : {
                fiscalYear: activeFY,
                category: allocForm.category.trim(),
                allocatedAmount,
                utilizedAmount,
                description: allocForm.description.trim() || null,
                colorHex: allocForm.colorHex,
              }
        ),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.error ?? "Failed to save budget allocation.";
        setError(msg);
        toast.error(msg);
        return;
      }

      setAllocModalOpen(false);
      toast.success(
        editingAlloc ? "Budget allocation updated" : "Budget allocation created",
        { description: allocForm.category.trim() }
      );
      await onRefresh();
    } catch {
      setError("Network error while saving budget allocation.");
      toast.error("Network error while saving budget allocation.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveTransaction = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const allocationId = Number(txForm.allocationId);
    const amount = Number(txForm.amount);

    if (!allocationId || !txForm.title.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Select a category and enter a valid disbursement title and amount.");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/budget", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          allocationId,
          title: txForm.title.trim(),
          vendor: txForm.vendor.trim() || "Barangay Disbursing Officer",
          amount,
          type: "EXPENSE",
          referenceNo: txForm.referenceNo.trim() || undefined,
          notes: txForm.notes.trim() || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.error ?? "Failed to log disbursement.";
        setError(msg);
        toast.error(msg);
        return;
      }

      setTxModalOpen(false);
      toast.success("Disbursement logged", { description: txForm.title.trim() });
      await onRefresh();
    } catch {
      setError("Network error while logging disbursement.");
      toast.error("Network error while logging disbursement.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Apple HIG Hero Budget Summary Widget */}
      <section className="surface-bento min-w-0 rounded-[28px] p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <AdminWidgetRing
              percentage={budget?.utilizationRate ?? 0}
              size={112}
              strokeWidth={11}
              valueLabel={`${budget?.utilizationRate ?? 0}%`}
              subLabel="UTILIZED"
              ariaLabel="Annual SK Fund utilization rate"
            />
            <div>
              <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-primary-pink uppercase tabular-nums">
                TOTAL 10% SK FUND ALLOCATION • FY {activeFY}
              </p>
              <p className="mt-1 font-display text-3xl font-extrabold tracking-tight text-on-surface sm:text-4xl tabular-nums">
                {formatPHP(budget?.totalAllocated ?? 0)}
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-on-surface-variant tabular-nums">
                <span>
                  Disbursed:{" "}
                  <strong className="text-on-surface">
                    {formatPHP(budget?.totalUtilized ?? 0)}
                  </strong>
                </span>
                <span aria-hidden="true">•</span>
                <span>
                  Remaining:{" "}
                  <strong className="text-primary-pink">
                    {formatPHP(budget?.remainingBalance ?? 0)}
                  </strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreateAllocation}
              className="pill-tactile-3d inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-bold tracking-wider uppercase transition-transform hover:-translate-y-0.5 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              <Plus className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
              <span>Add Allocation</span>
            </button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.96, y: 1 }}
              onClick={openLogTransaction}
              className="pill-pink-3d inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 font-mono text-[11px] font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
            >
              <ReceiptText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Log Disbursement</span>
            </motion.button>
          </div>
        </div>

        {/* Concentric Recessed Sector Breakdown */}
        <div className="surface-tile mt-6 rounded-[20px] p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase">
              SECTOR SHARE DISTRIBUTION
            </span>
            <span className="font-mono text-[10px] font-bold text-primary-pink uppercase tabular-nums">
              {budget?.categories.length ?? 0} SECTORS
            </span>
          </div>
          <AdminSectorBar segments={budgetSegments} />
        </div>
      </section>

      {/* Budget Categories Apple HIG Widget Grid */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {(budget?.categories ?? []).map((cat) => {
          const sharePct =
            budget && budget.totalAllocated > 0
              ? Math.round((cat.allocatedAmount / budget.totalAllocated) * 100)
              : 0;
          return (
            <article
              key={cat.id}
              className="surface-bento flex min-w-0 flex-col justify-between rounded-[28px] p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <AdminWidgetRing
                    percentage={cat.utilizationRate}
                    size={64}
                    strokeWidth={7}
                    valueLabel={`${cat.utilizationRate}%`}
                    ariaLabel={`${cat.category} utilization`}
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold tracking-widest text-primary-pink uppercase tabular-nums">
                        {sharePct}% SHARE
                      </span>
                    </div>
                    <h3 className="mt-0.5 truncate font-display text-xl font-extrabold text-on-surface">
                      {cat.category}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs font-bold text-on-surface-variant tabular-nums">
                      {formatPHP(cat.allocatedAmount)} cap
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openEditAllocation(cat)}
                  className="pill-tactile-3d inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  <Edit3 className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                  <span>Edit</span>
                </button>
              </div>

              {cat.description ? (
                <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
                  {cat.description}
                </p>
              ) : null}

              <div className="surface-tile mt-4 space-y-2.5 rounded-[18px] p-4">
                <RecessedProgressBar
                  percentage={cat.utilizationRate}
                  label={`${formatPHP(cat.utilizedAmount)} disbursed`}
                  valueText={`${cat.utilizationRate}%`}
                  size="sm"
                />
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-on-surface/10 pt-2 font-mono text-[10px] text-on-surface-variant tabular-nums">
                  <span>Allocated: {formatPHP(cat.allocatedAmount)}</span>
                  <span>
                    Remaining:{" "}
                    {formatPHP(
                      Math.max(0, cat.allocatedAmount - cat.utilizedAmount)
                    )}
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </section>

      {/* Recent Disbursements Ledger */}
      <section className="surface-bento min-w-0 rounded-[28px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-primary-pink uppercase">
            RECENT DISBURSEMENTS &amp; VOUCHERS
          </p>
          <span className="surface-recessed rounded-full px-3 py-1 font-mono text-[9px] font-bold text-on-surface-variant uppercase tabular-nums">
            {budget?.recentTransactions.length ?? 0} ENTRIES
          </span>
        </div>

        <div className="mt-4 space-y-2.5">
          {(budget?.recentTransactions ?? []).map((tx) => (
            <div
              key={tx.id}
              className="surface-tile flex flex-wrap items-center justify-between gap-3 rounded-[18px] px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-on-surface">
                  {tx.title}
                </p>
                <p className="truncate font-mono text-[10px] text-on-surface-variant tabular-nums">
                  {tx.referenceNo} • {tx.vendor} • {formatShortDate(tx.transactionDate)}
                </p>
              </div>
              <span className="pill-tactile-3d rounded-full px-3.5 py-1 font-mono text-xs font-bold text-primary-pink tabular-nums">
                {formatPHP(tx.amount)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Add / Edit Allocation Modal */}
      <AdminModal
        open={allocModalOpen}
        onOpenChange={setAllocModalOpen}
        eyebrow="ABYIP BUDGET ALLOCATION"
        title={editingAlloc ? "Edit Budget Category" : "New Budget Category"}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveAllocation} className="space-y-4">
          <AdminFormSection title="Category & Amounts">
            <AdminField id="alloc-cat" label="Category Name" required>
              <AdminInput
                id="alloc-cat"
                required
                value={allocForm.category}
                onChange={(e) => setAllocForm({ ...allocForm, category: e.target.value })}
                placeholder="Education, Sports & Youth, Health…"
              />
            </AdminField>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminField id="alloc-cap" label="Allocated Amount (PHP)" required>
                <AdminInput
                  id="alloc-cap"
                  type="number"
                  required
                  min={1}
                  value={allocForm.allocatedAmount}
                  onChange={(e) =>
                    setAllocForm({ ...allocForm, allocatedAmount: e.target.value })
                  }
                />
              </AdminField>

              <AdminField id="alloc-spent" label="Utilized Amount (PHP)">
                <AdminInput
                  id="alloc-spent"
                  type="number"
                  min={0}
                  value={allocForm.utilizedAmount}
                  onChange={(e) =>
                    setAllocForm({ ...allocForm, utilizedAmount: e.target.value })
                  }
                />
              </AdminField>
            </div>

            <AdminField id="alloc-desc" label="Plain-Language Description">
              <AdminTextarea
                id="alloc-desc"
                rows={3}
                value={allocForm.description}
                onChange={(e) =>
                  setAllocForm({ ...allocForm, description: e.target.value })
                }
                placeholder="Explain what youth programs this budget funds…"
              />
            </AdminField>
          </AdminFormSection>

          {error ? (
            <p role="alert" aria-live="polite" className="text-xs font-semibold text-primary-pink">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2.5 pt-1">
            <GlassButton
              size="md"
              material="tinted"
              onClick={() => setAllocModalOpen(false)}
              className="border border-white/12 bg-surface-high font-mono text-xs font-bold tracking-wider text-on-surface uppercase [[data-theme=light]_&]:border-black/10"
            >
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              size="md"
              material="tinted"
              disabled={isSaving}
              className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
            >
              {isSaving ? "Saving…" : "Save Allocation"}
            </GlassButton>
          </div>
        </form>
      </AdminModal>

      {/* Log Disbursement Modal */}
      <AdminModal
        open={txModalOpen}
        onOpenChange={setTxModalOpen}
        eyebrow="DISBURSEMENT VOUCHER"
        title="Log Budget Disbursement"
        description="Recording an expense automatically increments the category's utilized amount."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSaveTransaction} className="space-y-4">
          <AdminFormSection title="Voucher Details">
            <AdminGlassSelect
              label="Budget Category *"
              value={txForm.allocationId}
              onValueChange={(val) => setTxForm({ ...txForm, allocationId: val })}
              options={(budget?.categories ?? []).map((cat) => ({
                value: String(cat.id),
                label: `${cat.category} (${formatPHP(cat.allocatedAmount)})`,
              }))}
            />

            <AdminField id="tx-title" label="Expense / Voucher Title" required>
              <AdminInput
                id="tx-title"
                required
                value={txForm.title}
                onChange={(e) => setTxForm({ ...txForm, title: e.target.value })}
                placeholder="Study Hub Fiber Internet & Routers…"
              />
            </AdminField>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminField id="tx-amount" label="Amount (PHP)" required>
                <AdminInput
                  id="tx-amount"
                  type="number"
                  required
                  min={1}
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                />
              </AdminField>

              <AdminField id="tx-ref" label="Voucher No." hint="Auto if blank">
                <AdminInput
                  id="tx-ref"
                  value={txForm.referenceNo}
                  onChange={(e) => setTxForm({ ...txForm, referenceNo: e.target.value })}
                  placeholder={`DV-${activeFY}-0142…`}
                  spellCheck={false}
                />
              </AdminField>
            </div>

            <AdminField id="tx-vendor" label="Payee / Vendor">
              <AdminInput
                id="tx-vendor"
                value={txForm.vendor}
                onChange={(e) => setTxForm({ ...txForm, vendor: e.target.value })}
                placeholder="San Pedro Tech Supplies…"
              />
            </AdminField>
          </AdminFormSection>

          {error ? (
            <p role="alert" aria-live="polite" className="text-xs font-semibold text-primary-pink">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-2.5 pt-1">
            <GlassButton
              size="md"
              material="tinted"
              onClick={() => setTxModalOpen(false)}
              className="border border-white/12 bg-surface-high font-mono text-xs font-bold tracking-wider text-on-surface uppercase [[data-theme=light]_&]:border-black/10"
            >
              Cancel
            </GlassButton>
            <GlassButton
              type="submit"
              size="md"
              material="tinted"
              disabled={isSaving}
              className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
            >
              {isSaving ? "Logging…" : "Record Expense"}
            </GlassButton>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
