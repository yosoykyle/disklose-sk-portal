"use client";

import type { ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

interface AdminModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  eyebrow?: string;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function AdminModal({
  open,
  onOpenChange,
  eyebrow,
  title,
  description,
  children,
  maxWidthClass = "max-w-2xl",
}: AdminModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-md transition-opacity duration-200" />
        <Dialog.Content
          className={`surface-bento fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-[30px] p-6 sm:p-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink ${maxWidthClass}`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              {eyebrow ? (
                <p className="font-mono text-[11px] font-bold tracking-[0.16em] text-primary-pink uppercase">
                  {eyebrow}
                </p>
              ) : null}
              <Dialog.Title className="mt-1 font-display text-2xl font-extrabold tracking-tight text-on-surface text-balance">
                {title}
              </Dialog.Title>
              {description ? (
                <Dialog.Description className="mt-1 text-sm text-on-surface-variant">
                  {description}
                </Dialog.Description>
              ) : null}
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close dialog"
                className="pill-tactile-3d inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-on-surface-variant transition-transform hover:scale-105 hover:text-on-surface active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          <div className="mt-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface ConfirmDeleteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemLabel: string;
  onConfirm: () => Promise<void> | void;
  isDeleting?: boolean;
}

export function ConfirmDeleteModal({
  open,
  onOpenChange,
  itemLabel,
  onConfirm,
  isDeleting = false,
}: ConfirmDeleteModalProps) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      eyebrow="CONFIRM REMOVAL"
      title="Delete Record?"
      description={`This will permanently remove “${itemLabel}” from the live transparency database.`}
      maxWidthClass="max-w-md"
    >
      <div className="surface-recessed rounded-2xl p-4">
        <p className="font-mono text-xs text-on-surface-variant">
          AUDIT NOTICE: Deleted records are removed immediately from public portal views. Ensure an archived copy is retained per RA&nbsp;10742 recordkeeping rules.
        </p>
      </div>

      <div className="mt-6 flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => onOpenChange(false)}
          disabled={isDeleting}
          className="pill-tactile-3d cursor-pointer rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase transition-transform active:translate-y-0.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isDeleting}
          className="pill-pink-3d cursor-pointer rounded-full px-5 py-2.5 font-mono text-xs font-bold tracking-wider uppercase transition-transform active:translate-y-0.5 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink"
        >
          {isDeleting ? "Deleting…" : "Delete Record"}
        </button>
      </div>
    </AdminModal>
  );
}
