"use client";

import { useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CheckCircle2,
  MessageSquareHeart,
  Reply,
  Trash2,
} from "lucide-react";
import type { FeedbackStatus, YouthFeedbackDTO } from "@/lib/types";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import {
  AdminField,
  AdminSelect,
  AdminSwitchField,
  AdminTextarea,
  formatShortDate,
} from "@/components/admin/AdminFormFields";

const FEEDBACK_STATUSES: FeedbackStatus[] = [
  "PENDING",
  "IN_REVIEW",
  "RESPONDED",
  "RESOLVED",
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

  if (externalSelected && activeItem?.id !== externalSelected.id) {
    setActiveItem(externalSelected);
    setStatus(
      externalSelected.status === "PENDING" ? "RESPONDED" : externalSelected.status
    );
    setAdminResponse(externalSelected.adminResponse ?? "");
    setIsPublic(externalSelected.isPublic);
    setError(null);
    onConsumeExternalSelected?.();
  }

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
        setError(data?.error ?? "Unable to update feedback moderation.");
        return;
      }

      setActiveItem(null);
      await onRefresh();
    } catch {
      setError("Network error while saving moderation response.");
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
        setDeletingItem(null);
        await onRefresh();
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Filter Bar */}
      <section className="surface-bento flex flex-wrap items-center justify-between gap-3 rounded-[28px] p-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`cursor-pointer rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-wider uppercase tabular-nums ${
              statusFilter === "ALL"
                ? "pill-pink-3d"
                : "pill-tactile-3d text-on-surface-variant"
            }`}
          >
            All ({items.length})
          </button>
          {FEEDBACK_STATUSES.map((st) => {
            const count = items.filter((f) => f.status === st).length;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`cursor-pointer rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-wider uppercase tabular-nums ${
                  statusFilter === st
                    ? "pill-pink-3d"
                    : "pill-tactile-3d text-on-surface-variant"
                }`}
              >
                {st.replace("_", " ")} ({count})
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
          RA 10173 Privacy Protected
        </span>
      </section>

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
              className="surface-bento shape-asymmetric p-6"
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

                  <h3 className="font-display text-lg font-extrabold text-on-surface">
                    {item.subject}
                  </h3>
                  <p className="text-sm leading-relaxed text-on-surface-variant">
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

                <div className="flex shrink-0 items-center gap-2">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96, y: 1 }}
                    onClick={() => openModerate(item)}
                    className="pill-pink-3d inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
                  >
                    <Reply className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{item.adminResponse ? "Update Reply" : "Respond"}</span>
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setDeletingItem(item)}
                    aria-label={`Delete feedback ${item.trackingCode}`}
                    className="pill-tactile-3d inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-on-surface-variant hover:text-primary-pink focus-visible:outline-2 focus-visible:outline-primary-pink"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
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
            <div className="surface-recessed rounded-2xl p-4">
              <p className="font-mono text-[10px] font-bold tracking-wider text-primary-pink uppercase">
                YOUTH MESSAGE
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-on-surface">
                {activeItem.message}
              </p>
            </div>

            <AdminField id="fb-status" label="Moderation Status" required>
              <AdminSelect
                id="fb-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as FeedbackStatus)}
              >
                {FEEDBACK_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st.replace("_", " ")}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>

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
              description="Uncheck to keep this submission internal for SK Council review only."
              checked={isPublic}
              onCheckedChange={setIsPublic}
            />

            {error ? (
              <p role="alert" aria-live="polite" className="text-xs font-semibold text-primary-pink">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setActiveItem(null)}
                className="pill-tactile-3d cursor-pointer rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="pill-pink-3d cursor-pointer rounded-full px-6 py-2.5 font-mono text-xs font-bold uppercase disabled:opacity-50"
              >
                {isSaving ? "Saving…" : "Save Moderation"}
              </button>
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
