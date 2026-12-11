"use client";

import { useMemo, useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Edit3, FolderKanban, MapPin, Plus, Trash2, UserCheck } from "lucide-react";
import type { ProjectDTO, ProjectStatus } from "@/lib/types";
import { RecessedProgressBar } from "@/components/ui/RecessedProgressBar";
import { AdminModal, ConfirmDeleteModal } from "@/components/admin/AdminModal";
import { GlassTabs } from "@/components/liquid-glass/glass-tabs";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import { toast } from "@/components/liquid-glass/glass-toast";
import {
  AdminField,
  AdminFormSection,
  AdminGlassSelect,
  AdminInput,
  AdminRangeField,
  AdminTextarea,
  formatPHP,
  toDateInputValue,
} from "@/components/admin/AdminFormFields";
import { AdminWidgetRing } from "@/components/admin/AdminWidgetRing";

const PROJECT_STATUSES: ProjectStatus[] = [
  "PLANNED",
  "ONGOING",
  "COMPLETED",
  "DELAYED",
];

interface ProjectsPanelProps {
  items: ProjectDTO[];
  avgProgress: number;
  onRefresh: () => Promise<void>;
}

export function ProjectsPanel({
  items,
  avgProgress,
  onRefresh,
}: ProjectsPanelProps) {
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectDTO | null>(null);
  const [form, setForm] = useState({
    title: "",
    titleFil: "",
    description: "",
    category: "Education",
    location: "Brgy. San Lorenzo Ruiz",
    status: "ONGOING" as ProjectStatus,
    progress: "50",
    budget: "150000",
    spent: "75000",
    leadOfficial: "SK Kagawad",
    startDate: "",
    targetEndDate: "",
  });

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<ProjectDTO | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return items;
    return items.filter((p) => p.status === statusFilter);
  }, [items, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: "",
      titleFil: "",
      description: "",
      category: "Education",
      location: "Brgy. San Lorenzo Ruiz",
      status: "ONGOING",
      progress: "0",
      budget: "150000",
      spent: "0",
      leadOfficial: "SK Council Officer",
      startDate: "",
      targetEndDate: "",
    });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (item: ProjectDTO) => {
    setEditing(item);
    setForm({
      title: item.title,
      titleFil: item.titleFil ?? "",
      description: item.description,
      category: item.category,
      location: item.location,
      status: item.status,
      progress: String(item.progress),
      budget: String(item.budget),
      spent: String(item.spent),
      leadOfficial: item.leadOfficial,
      startDate: toDateInputValue(item.startDate),
      targetEndDate: toDateInputValue(item.targetEndDate),
    });
    setError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.title.trim() || !form.description.trim()) {
      setError("Project title and description are required.");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        titleFil: form.titleFil.trim() || null,
        description: form.description.trim(),
        category: form.category.trim() || "Community",
        location: form.location.trim() || "Brgy. San Lorenzo Ruiz",
        status: form.status,
        progress: Math.max(0, Math.min(100, Number(form.progress) || 0)),
        budget: Number(form.budget) || 0,
        spent: Number(form.spent) || 0,
        leadOfficial: form.leadOfficial.trim() || "SK Council",
        startDate: form.startDate || null,
        targetEndDate: form.targetEndDate || null,
      };

      const res = await fetch(
        editing ? `/api/projects/${editing.id}` : "/api/projects",
        {
          method: editing ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        }
      );

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = data?.error ?? "Unable to save project.";
        setError(msg);
        toast.error(msg);
        return;
      }

      setModalOpen(false);
      toast.success(editing ? "Project updated" : "Project added", {
        description: form.title.trim(),
      });
      await onRefresh();
    } catch {
      setError("Network error while saving project.");
      toast.error("Network error while saving project.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/projects/${deletingItem.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        toast.success("Project deleted", { description: deletingItem.title });
        setDeletingItem(null);
        await onRefresh();
      } else {
        toast.error("Unable to delete project.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + Liquid Glass Status Tabs + Avg Completion Ring */}
      <section className="surface-bento min-w-0 rounded-[26px] p-4 sm:p-5">
        <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar max-w-full overflow-x-auto py-0.5">
            <GlassTabs
              aria-label="Filter projects by status"
              size="sm"
              value={statusFilter}
              onValueChange={(v) => setStatusFilter(v)}
              highlightClassName="bg-[#FF4D94] text-white"
              options={[
                { value: "ALL", label: `All (${items.length})` },
                ...PROJECT_STATUSES.map((status) => ({
                  value: status,
                  label: `${status.charAt(0) + status.slice(1).toLowerCase()} (${items.filter((p) => p.status === status).length})`,
                })),
              ]}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="surface-tile flex items-center gap-2.5 rounded-full py-1.5 pl-2 pr-4">
              <AdminWidgetRing
                percentage={avgProgress}
                size={36}
                strokeWidth={4.5}
                valueLabel={`${avgProgress}%`}
                ariaLabel="Average completion across projects"
              />
              <span className="font-mono text-[10px] font-bold tracking-wider text-on-surface-variant uppercase">
                AVG PROGRESS
              </span>
            </div>

            <GlassButton
              size="md"
              material="tinted"
              icon={<Plus className="h-4 w-4" aria-hidden="true" />}
              iconPosition="start"
              onClick={openCreate}
              className="bg-[#FF4D94] font-mono text-xs font-bold tracking-wider text-white uppercase"
            >
              New Project
            </GlassButton>
          </div>
        </div>
      </section>

      {/* Projects Apple HIG Widget Grid */}
      {filtered.length === 0 ? (
        <div className="surface-bento rounded-[28px] p-10 text-center">
          <FolderKanban
            className="mx-auto h-8 w-8 text-primary-pink"
            aria-hidden="true"
          />
          <p className="mt-3 font-display text-lg font-bold text-on-surface">
            No Projects in This Status
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="surface-bento flex min-w-0 flex-col justify-between rounded-[28px] p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 font-mono text-[9px] font-bold tracking-widest uppercase ${
                          project.status === "ONGOING"
                            ? "pill-pink-3d"
                            : "surface-recessed text-on-surface-variant"
                        }`}
                      >
                        {project.status}
                      </span>
                      <span className="font-mono text-xs font-bold text-primary-pink tabular-nums">
                        {formatPHP(project.budget)}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-lg font-extrabold leading-snug text-on-surface">
                      {project.title}
                    </h3>
                  </div>

                  <AdminWidgetRing
                    percentage={project.progress}
                    size={60}
                    strokeWidth={6.5}
                    valueLabel={`${project.progress}%`}
                    ariaLabel={`${project.title} completion`}
                  />
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                  {project.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 font-mono text-[10px] text-on-surface-variant">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {project.location}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                    {project.leadOfficial}
                  </span>
                </div>
              </div>

              <div className="surface-tile mt-4 space-y-3 rounded-[18px] p-4">
                <RecessedProgressBar
                  percentage={project.progress}
                  label={`Completion • ${project.category}`}
                  valueText={`${project.progress}%`}
                  size="sm"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-on-surface/10 pt-2.5">
                  <span className="font-mono text-[10px] text-on-surface-variant tabular-nums">
                    Spent: <strong className="text-on-surface">{formatPHP(project.spent)}</strong>
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(project)}
                      className="pill-tactile-3d inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-bold uppercase focus-visible:outline-2 focus-visible:outline-primary-pink"
                    >
                      <Edit3 className="h-3 w-3 text-primary-pink" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingItem(project)}
                      aria-label={`Delete ${project.title}`}
                      className="pill-tactile-3d inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-on-surface-variant hover:text-primary-pink focus-visible:outline-2 focus-visible:outline-primary-pink"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Create / Edit Project Modal */}
      <AdminModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        eyebrow="COMMUNITY INFRASTRUCTURE & YOUTH PROJECTS"
        title={editing ? "Update SK Project" : "Create SK Project"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <AdminFormSection title="Project Identity & Scope">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminField id="proj-title" label="Project Title" required>
                <AdminInput
                  id="proj-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Free Wi-Fi & Study Hub Upgrade…"
                />
              </AdminField>
              <AdminField id="proj-cat" label="Sector / Category">
                <AdminInput
                  id="proj-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  placeholder="Education, Safety & Eco…"
                />
              </AdminField>
            </div>

            <AdminField id="proj-desc" label="Project Description" required>
              <AdminTextarea
                id="proj-desc"
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Scope, beneficiaries, and deliverables…"
              />
            </AdminField>
          </AdminFormSection>

          <AdminFormSection title="Status & Completion Progress">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminGlassSelect
                label="Status"
                value={form.status}
                onValueChange={(val) =>
                  setForm({ ...form, status: val as ProjectStatus })
                }
                options={PROJECT_STATUSES.map((s) => ({ value: s, label: s }))}
              />

              <AdminField id="proj-lead" label="Lead Official">
                <AdminInput
                  id="proj-lead"
                  value={form.leadOfficial}
                  onChange={(e) => setForm({ ...form, leadOfficial: e.target.value })}
                />
              </AdminField>
            </div>

            <AdminRangeField
              label="Completion Progress (%)"
              value={Number(form.progress) || 0}
              onChange={(val) => setForm({ ...form, progress: String(val) })}
              min={0}
              max={100}
              step={5}
            />
          </AdminFormSection>

          <AdminFormSection title="Location, Budget & Schedule">
            <div className="grid gap-3.5 sm:grid-cols-3">
              <AdminField id="proj-loc" label="Location">
                <AdminInput
                  id="proj-loc"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
              </AdminField>
              <AdminField id="proj-budget" label="Budget (PHP)">
                <AdminInput
                  id="proj-budget"
                  type="number"
                  min={0}
                  value={form.budget}
                  onChange={(e) => setForm({ ...form, budget: e.target.value })}
                />
              </AdminField>
              <AdminField id="proj-spent" label="Spent (PHP)">
                <AdminInput
                  id="proj-spent"
                  type="number"
                  min={0}
                  value={form.spent}
                  onChange={(e) => setForm({ ...form, spent: e.target.value })}
                />
              </AdminField>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <AdminField id="proj-start" label="Start Date">
                <AdminInput
                  id="proj-start"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                />
              </AdminField>
              <AdminField id="proj-end" label="Target End Date">
                <AdminInput
                  id="proj-end"
                  type="date"
                  value={form.targetEndDate}
                  onChange={(e) => setForm({ ...form, targetEndDate: e.target.value })}
                />
              </AdminField>
            </div>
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
              {isSaving ? "Saving…" : editing ? "Save Project" : "Create Project"}
            </GlassButton>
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
