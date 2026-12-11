"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  MessageSquareHeart,
  Reply,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import type { FeedbackStatus, YouthFeedbackDTO } from "@/lib/types";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import { GlassCard } from "@/components/liquid-glass/glass-card";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { toast } from "@/components/liquid-glass/glass-toast";
import { DISKLOS_GLASS_SURFACE } from "@/lib/disklose-glass";
import {
  AdminField,
  AdminFormSection,
  AdminGlassSelect,
  AdminSwitchField,
  AdminTextarea,
  formatShortDate,
} from "@/components/admin/AdminFormFields";

const FEEDBACK_STATUSES: { value: FeedbackStatus; label: string }[] = [
  { value: "PENDING", label: "Pending" },
  { value: "IN_REVIEW", label: "In Review" },
  { value: "RESPONDED", label: "Responded" },
  { value: "RESOLVED", label: "Resolved" },
];

interface FeedbackPanelProps {
  items: YouthFeedbackDTO[];
  onRefresh: () => Promise<void>;
  externalSelected?: YouthFeedbackDTO | null;
  onConsumeExternalSelected?: () => void;
}

export function FeedbackPanel({
  items,
  onRefresh,
  externalSelected,
  onConsumeExternalSelected,
}: FeedbackPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [activeItem, setActiveItem] = useState<YouthFeedbackDTO | null>(null);
  const [status, setStatus] = useState<FeedbackStatus>("RESPONDED");
  const [adminResponse, setAdminResponse] = useState("");
  const [isPublic, setIsPublic] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [deletingItem, setDeletingItem] = useState<YouthFeedbackDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (externalSelected) {
      setActiveItem(externalSelected);
      setStatus(
        externalSelected.status === "PENDING"
          ? "RESPONDED"
          : externalSelected.status
      );
      setAdminResponse(externalSelected.adminResponse ?? "");
      setIsPublic(externalSelected.isPublic);
      setError(null);
      onConsumeExternalSelected?.();
    }
  }, [externalSelected, onConsumeExternalSelected]);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return items;
    return items.filter((f) => f.status === statusFilter);
  }, [items, statusFilter]);

  const openModerate = (item: YouthFeedbackDTO) => {
    setActiveItem(item);
    setStatus(item.status === "PENDING" ? "RESPONDED" : item.status);
    setAdminResponse(item.adminResponse ?? "");
    setIsPublic(item.isPublic);
    setError(null);
  };

  const handleSaveModeration = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeItem) return;
    setError(null);
    setIsSaving(true);

    try {
      const res = await fetch(`/api/feedback/${activeItem.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          status,
          adminResponse: adminResponse.trim() || undefined,
          isPublic,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.error ?? "Unable to update feedback moderation.";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success(`Updated #${activeItem.trackingCode}`, {
        description: "Feedback status and council response saved.",
      });
      setActiveItem(null);
      await onRefresh();
    } catch {
      setError("Network error while saving moderation response.");
      toast.error("Network error while saving moderation response.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/feedback/${deletingItem.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        toast.success(`Removed #${deletingItem.trackingCode}`);
        setDeletingItem(null);
        await onRefresh();
      } else {
        toast.error("Unable to delete feedback record.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Liquid Glass Status Filter Bar */}
      <GlassCard
        {...DISKLOS_GLASS_SURFACE}
        className="relative rounded-[24px] p-2"
      >
        <div className="no-scrollbar max-w-full overflow-x-auto py-0.5">
          <GlassTabs
            aria-label="Filter feedback by status"
            size="sm"
            value={statusFilter}
            onValueChange={(v) => setStatusFilter(v)}
            highlightClassName="bg-[#FF4D94] text-white"
            className="!flex w-full min-w-max [&>button]:flex-1 [&>[role=radio]]:flex-1"
            options={[
              { value: "ALL", label: `All (${items.length})` },
              ...FEEDBACK_STATUSES.map((st) => ({
                value: st.value,
                label: `${st.label} (${items.filter((f) => f.status === st.value).length})`,
              })),
            ]}
          />
        </div>
      </GlassCard>

      {/* Grouped-List Metadata Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1">
        <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-on-surface-variant uppercase tabular-nums">
          {filtered.length} {filtered.length === 1 ? "SUBMISSION" : "SUBMISSIONS"} SHOWN
        </p>
        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
          <ShieldCheck className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
          RA 10173 Privacy Protected
        </span>
      </div>

      {/* Feedback Queue Cards */}
      {filtered.length === 0 ? (
        <div className="surface-bento rounded-[28px] p-10 text-center">
          <MessageSquareHeart
            className="mx-auto h-8 w-8 text-primary-pink"
            aria-hidden="true"
          />
          <p className="mt-3 font-display text-lg font-bold text-on-surface">
            No Feedback Items in This Queue
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="surface-bento shape-asymmetric min-w-0 p-6"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                      #{item.trackingCode}
                    </span>
                    <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-primary-pink uppercase">
                      {item.category}
                    </span>
                    <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                      {item.status.replace("_", " ")}
                    </span>
                    <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                      {item.authorName}
                      {item.purok ? ` • ${item.purok}` : ""} •{" "}
                      {formatShortDate(item.createdAt)}
                    </span>
                  </div>

                  <h3 className="break-words font-display text-lg font-extrabold text-on-surface">
                    {item.subject}
                  </h3>
                  <p className="break-words text-sm leading-relaxed text-on-surface-variant">
                    {item.message}
                  </p>

                  {item.adminResponse ? (
                    <div className="surface-recessed mt-3 rounded-2xl p-4">
                      <p className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          SK Council Response
                          {item.respondedBy ? ` • ${item.respondedBy}` : ""}
                        </span>
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-on-surface">
                        {item.adminResponse}
                      </p>
                    </div>
                  ) : null}
                </div>

                <GlassButtonGroup
                  size="sm"
                  aria-label={`Actions for feedback #${item.trackingCode}`}
                  className="w-fit shrink-0 self-start border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/10"
                >
                  <GlassButtonGroupItem
                    reveal={item.adminResponse ? "Update" : "Respond"}
                    onClick={() => openModerate(item)}
                  >
                    <Reply className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  </GlassButtonGroupItem>
                  <GlassButtonGroupSeparator />
                  <GlassButtonGroupItem
                    reveal="Delete"
                    onClick={() => setDeletingItem(item)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  </GlassButtonGroupItem>
                </GlassButtonGroup>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Moderate / Reply Modal */}
      <AdminModal
        open={Boolean(activeItem)}
        onOpenChange={(open) => {
          if (!open) setActiveItem(null);
        }}
        eyebrow={
          activeItem
            ? `FEEDBACK MODERATION • #${activeItem.trackingCode}`
            : "FEEDBACK MODERATION"
        }
        title={activeItem?.subject ?? "Respond to Youth Feedback"}
        description={
          activeItem
            ? `Submitted by ${activeItem.authorName}${activeItem.purok ? ` (${activeItem.purok})` : ""}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {activeItem ? (
          <form onSubmit={handleSaveModeration} className="space-y-4">
            <AdminFormSection title="Youth Submission">
              <p className="text-sm leading-relaxed text-on-surface">
                {activeItem.message}
              </p>
            </AdminFormSection>

            <AdminFormSection title="Council Response & Visibility">
              <AdminGlassSelect
                label="Moderation Status *"
                value={status}
                onValueChange={(val) => setStatus(val as FeedbackStatus)}
                options={FEEDBACK_STATUSES}
              />

              <AdminField
                id="fb-reply"
                label="Official SK Council Response"
                hint="Shown on public feedback board if public"
              >
                <AdminTextarea
                  id="fb-reply"
                  rows={4}
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Write a clear, respectful official update or action plan from the SK Council…"
                />
              </AdminField>

              <AdminSwitchField
                id="fb-public"
                label="Visible on Public Youth Feedback Feed"
                description="Turn off to keep this submission internal for SK Council review only."
                checked={isPublic}
                onCheckedChange={setIsPublic}
              />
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
                onClick={() => setActiveItem(null)}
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
                {isSaving ? "Saving…" : "Save Moderation"}
              </GlassButton>
            </div>
          </form>
        ) : null}
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
        itemLabel={deletingItem?.subject ?? ""}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
