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
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassButtonGroup,
  GlassButtonGroupItem,
  GlassButtonGroupSeparator,
} from "@/components/liquid-glass/glass-button-group";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  AdminField,
  AdminFormSection,
  AdminGlassSelect,
  AdminInput,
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

  const [rosterProgram, setRosterProgram] = useState<ProgramDTO | null>(null);
  const [rosterItems, setRosterItems] = useState<
    Array<{
      id: number;
      fullName: string;
      age: number;
      purok: string;
      contactEmail: string | null;
      createdAt: string;
    }>
  >([]);
  const [loadingRoster, setLoadingRoster] = useState(false);

  const openRoster = async (prog: ProgramDTO) => {
    setRosterProgram(prog);
    setRosterItems([]);
    setLoadingRoster(true);
    try {
      const res = await fetch(`/api/programs/${prog.id}/register`, {
        credentials: "include",
      });
      if (res.ok) {
        const json = (await res.json()) as {
          items?: Array<{
            id: number;
            fullName: string;
            age: number;
            purok: string;
            contactEmail: string | null;
            createdAt: string;
          }>;
        };
        setRosterItems(json.items ?? []);
      } else {
        toast.error("Unable to load attendee roster.");
      }
    } catch {
      toast.error("Network error while loading attendee roster.");
    } finally {
      setLoadingRoster(false);
    }
  };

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
        const msg = data?.error ?? "Unable to save program.";
        setError(msg);
        toast.error(msg);
        return;
      }

      setModalOpen(false);
      toast.success(editing ? "Program updated" : "Program scheduled", {
        description: form.title.trim(),
      });
      await onRefresh();
    } catch {
      setError("Network error while saving program.");
      toast.error("Network error while saving program.");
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
        toast.success("Program deleted", { description: deletingItem.title });
        setDeletingItem(null);
        await onRefresh();
      } else {
        toast.error("Unable to delete program.");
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

              <GlassButtonGroup
                size="sm"
                aria-label={`Actions for ${prog.title}`}
                className="shrink-0 border border-white/12 bg-surface-high text-on-surface [[data-theme=light]_&]:border-black/10"
              >
                <GlassButtonGroupItem
                  reveal="Roster"
                  onClick={() => void openRoster(prog)}
                >
                  <Users className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  reveal="Edit"
                  onClick={() => openEdit(prog)}
                >
                  <Edit3 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
                <GlassButtonGroupSeparator />
                <GlassButtonGroupItem
                  reveal="Delete"
                  onClick={() => setDeletingItem(prog)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-primary-pink" aria-hidden="true" />
                </GlassButtonGroupItem>
              </GlassButtonGroup>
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
          <AdminFormSection title="Program Details">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminField id="prog-title" label="Program Title" required>
                <AdminInput
                  id="prog-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Q4 Youth Forum & Budget Consultation…"
                />
              </AdminField>

              <AdminGlassSelect
                label="Category"
                value={form.category}
                onValueChange={(val) =>
                  setForm({ ...form, category: val as ProgramCategory })
                }
                options={PROGRAM_CATEGORIES.map((c) => ({ value: c, label: c }))}
              />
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
          </AdminFormSection>

          <AdminFormSection title="Schedule, Venue & Capacity">
            <div className="grid gap-3.5 sm:grid-cols-3">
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
              <AdminGlassSelect
                label="Status"
                value={form.status}
                onValueChange={(val) =>
                  setForm({ ...form, status: val as ProgramStatus })
                }
                options={PROGRAM_STATUSES.map((s) => ({ value: s, label: s }))}
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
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
              onClick={() => setModalOpen(false)}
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
              {isSaving ? "Saving…" : editing ? "Save Program" : "Create Program"}
            </GlassButton>
          </div>
        </form>
      </AdminModal>

      {/* Attendee Roster Modal */}
      <AdminModal
        open={Boolean(rosterProgram)}
        onOpenChange={(open) => {
          if (!open) setRosterProgram(null);
        }}
        eyebrow="KATIPUNAN NG KABATAAN REGISTRATIONS"
        title={rosterProgram ? `${rosterProgram.title} — Roster` : "Event Roster"}
        description="Youth participants who registered via the public calendar."
      >
        {loadingRoster ? (
          <p className="py-6 text-center text-xs text-on-surface-variant">
            Loading registered youth…
          </p>
        ) : rosterItems.length === 0 ? (
          <div className="surface-recessed rounded-2xl p-6 text-center">
            <p className="font-display text-sm font-bold text-on-surface">
              No online registrations yet
            </p>
            <p className="mt-1 text-xs text-on-surface-variant">
              Youth sign-ups submitted from the public Youth Calendar will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {rosterItems.map((reg) => (
              <div
                key={reg.id}
                className="surface-recessed flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-on-surface">
                    {reg.fullName}{" "}
                    <span className="font-mono text-[10px] font-semibold text-primary-pink">
                      • Age {reg.age}
                    </span>
                  </p>
                  <p className="font-mono text-[10px] text-on-surface-variant">
                    {reg.purok}
                    {reg.contactEmail ? ` • ${reg.contactEmail}` : ""}
                  </p>
                </div>
                <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                  {formatShortDate(reg.createdAt)}
                </span>
              </div>
            ))}
          </div>
        )}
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
