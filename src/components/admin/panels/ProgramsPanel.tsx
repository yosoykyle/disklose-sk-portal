"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import {
  CalendarDays,
  Clock,
  Edit3,
  MapPin,
  Plus,
  Star,
  Trash2,
  Users,
} from "lucide-react";
import type { ProgramCategory, ProgramDTO, ProgramStatus } from "@/lib/types";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import {
  AdminField,
  AdminInput,
  AdminSelect,
  AdminSwitchField,
  AdminTextarea,
  formatShortDate,
  toDateInputValue,
} from "@/components/admin/AdminFormFields";

const PROGRAM_CATEGORIES: ProgramCategory[] = [
  "CIVIC",
  "EDUCATION",
  "SPORTS",
  "HEALTH",
  "ENVIRONMENT",
  "LIVELIHOOD",
  "AID",
];

const PROGRAM_STATUSES: ProgramStatus[] = [
  "UPCOMING",
  "ONGOING",
  "COMPLETED",
  "CANCELLED",
];

interface ProgramsPanelProps {
  items: ProgramDTO[];
  onRefresh: () => Promise<void>;
}

export function ProgramsPanel({ items, onRefresh }: ProgramsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProgramDTO | null>(null);
  const [form, setForm] = useState({
    title: "",
    titleFil: "",
    description: "",
    category: "CIVIC" as ProgramCategory,
    eventDate: "",
    timeLabel: "2:00 PM – 5:00 PM",
    location: "Brgy. Covered Court",
    organizer: "SK Brgy. San Lorenzo Ruiz",
    capacity: "100",
    registeredCount: "0",
    status: "UPCOMING" as ProgramStatus,
    isFeatured: false,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<ProgramDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: "",
      titleFil: "",
      description: "",
      category: "CIVIC",
      eventDate: new Date().toISOString().slice(0, 10),
      timeLabel: "2:00 PM – 5:00 PM",
      location: "Brgy. Covered Court",
      organizer: "SK Brgy. San Lorenzo Ruiz",
      capacity: "100",
      registeredCount: "0",
      status: "UPCOMING",
      isFeatured: false,
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: ProgramDTO) => {
    setEditing(item);
    setForm({
      title: item.title,
      titleFil: item.titleFil ?? "",
      description: item.description,
      category: item.category,
      eventDate: toDateInputValue(item.eventDate),
      timeLabel: item.timeLabel,
      location: item.location,
      organizer: item.organizer,
      capacity: item.capacity !== null ? String(item.capacity) : "",
      registeredCount: String(item.registeredCount),
      status: item.status,
      isFeatured: item.isFeatured,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.eventDate) {
      setError("Program title and event date are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        titleFil: form.titleFil.trim() || null,
        description: form.description.trim() || form.title.trim(),
        category: form.category,
        eventDate: form.eventDate,
        timeLabel: form.timeLabel.trim() || "TBA",
        location: form.location.trim() || "Brgy. Covered Court",
        organizer: form.organizer.trim() || "SK Council",
        capacity: form.capacity ? Number(form.capacity) : null,
        registeredCount: Number(form.registeredCount) || 0,
        status: form.status,
        isFeatured: form.isFeatured,
      };

      const res = await fetch(
        editing ? `/api/programs/${editing.id}` : "/api/programs",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data?.error ?? "Unable to save program.");
        return;
      }

      setModalOpen(false);
      await onRefresh();
    } catch {
      setError("Network error while saving program.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/programs/${deletingItem.id}`, {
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
      <section className="surface-bento flex flex-wrap items-center justify-between gap-4 rounded-[28px] p-5">
        <div>
          <p className="font-mono text-[11px] font-bold tracking-[0.14em] text-primary-pink uppercase">
            YOUTH CALENDAR &amp; KK ASSEMBLIES
          </p>
          <p className="mt-0.5 text-sm text-on-surface-variant tabular-nums">
            {items.length} scheduled youth programs synced to the public calendar.
          </p>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.96, y: 1 }}
          onClick={openCreate}
          className="pill-pink-3d inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Program</span>
        </motion.button>
      </section>

      {items.length === 0 ? (
        <div className="surface-bento rounded-[28px] p-10 text-center">
          <CalendarDays
            className="mx-auto h-8 w-8 text-primary-pink"
            aria-hidden="true"
          />
          <p className="mt-3 font-display text-lg font-bold text-on-surface">
            No Programs Scheduled
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((prog) => (
            <article
              key={prog.id}
              className="surface-bento flex flex-col gap-4 rounded-[26px] p-5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="pill-pink-3d rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold tracking-wider uppercase">
                    {prog.category}
                  </span>
                  <span className="surface-recessed rounded-full px-2.5 py-0.5 font-mono text-[9px] font-bold text-on-surface-variant uppercase">
                    {prog.status}
                  </span>
                  {prog.isFeatured ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-primary-pink">
                      <Star className="h-3 w-3 fill-primary-pink" aria-hidden="true" />
                      Featured
                    </span>
                  ) : null}
                </div>

                <h3 className="font-display text-lg font-extrabold text-on-surface">
                  {prog.title}
                </h3>
                <p className="line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                  {prog.description}
                </p>

                <div className="flex flex-wrap gap-3 border-t border-on-surface/10 pt-2.5 font-mono text-[10px] text-on-surface-variant tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <CalendarDays className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {formatShortDate(prog.eventDate)}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {prog.timeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {prog.location}
                  </span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Users className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {prog.registeredCount}
                    {prog.capacity ? ` / ${prog.capacity}` : ""} registered
                  </span>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEdit(prog)}
                  className="pill-tactile-3d inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 font-mono text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  <Edit3 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingItem(prog)}
                  aria-label={`Delete ${prog.title}`}
                  className="pill-tactile-3d inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-on-surface-variant hover:text-primary-pink focus-visible:outline-2 focus-visible:outline-primary-pink"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Program Modal */}
      <AdminModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        eyebrow="PROGRAMS & YOUTH CALENDAR"
        title={editing ? "Edit Youth Program" : "Schedule Youth Program"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <AdminField id="prog-title" label="Program Title" required>
              <AdminInput
                id="prog-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Q4 Youth Forum & Budget Consultation…"
              />
            </AdminField>

            <AdminField id="prog-cat" label="Category">
              <AdminSelect
                id="prog-cat"
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as ProgramCategory })
                }
              >
                {PROGRAM_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          <AdminField id="prog-desc" label="Description">
            <AdminTextarea
              id="prog-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Event agenda, eligibility (ages 15-30), and registration notes…"
            />
          </AdminField>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="prog-date" label="Event Date" required>
              <AdminInput
                id="prog-date"
                type="date"
                required
                value={form.eventDate}
                onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              />
            </AdminField>
            <AdminField id="prog-time" label="Time Label">
              <AdminInput
                id="prog-time"
                value={form.timeLabel}
                onChange={(e) => setForm({ ...form, timeLabel: e.target.value })}
                placeholder="2:00 PM – 5:00 PM…"
              />
            </AdminField>
            <AdminField id="prog-status" label="Status">
              <AdminSelect
                id="prog-status"
                value={form.status}
                onChange={(e) =>
                  setForm({ ...form, status: e.target.value as ProgramStatus })
                }
              >
                {PROGRAM_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </AdminSelect>
            </AdminField>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <AdminField id="prog-loc" label="Venue / Location">
              <AdminInput
                id="prog-loc"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </AdminField>
            <AdminField id="prog-cap" label="Capacity">
              <AdminInput
                id="prog-cap"
                type="number"
                min={0}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              />
            </AdminField>
            <AdminField id="prog-reg" label="Registered">
              <AdminInput
                id="prog-reg"
                type="number"
                min={0}
                value={form.registeredCount}
                onChange={(e) =>
                  setForm({ ...form, registeredCount: e.target.value })
                }
              />
            </AdminField>
          </div>

          <AdminSwitchField
            id="prog-featured"
            label="Feature on Portal Hero & Calendar Top"
            description="Highlights this program as the primary upcoming KK Assembly or event."
            checked={form.isFeatured}
            onCheckedChange={(checked) => setForm({ ...form, isFeatured: checked })}
          />

          {error ? (
            <p role="alert" aria-live="polite" className="text-xs font-semibold text-primary-pink">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="pill-tactile-3d cursor-pointer rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="pill-pink-3d cursor-pointer rounded-full px-6 py-2.5 font-mono text-xs font-bold uppercase disabled:opacity-50"
            >
              {isSaving ? "Saving…" : editing ? "Save Program" : "Create Program"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onOpenChange={(open) => {
          if (!open) setDeletingItem(null);
        }}
        itemLabel={deletingItem?.title ?? ""}
        onConfirm={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
