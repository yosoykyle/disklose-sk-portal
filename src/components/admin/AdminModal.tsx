"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass/glass-button";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";
import { DISKLOS_SECONDARY_BTN_CLASS } from "@/lib/disklose-glass";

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
    <GlassDialog open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent
        tint={0.82}
        blur={14}
        className={`w-[min(42rem,calc(100%-2rem))] max-h-[86dvh] ${maxWidthClass}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow ? (
              <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-primary-pink uppercase">
                {eyebrow}
              </p>
            ) : null}
            <GlassDialogTitle className="mt-0.5 font-display text-xl font-extrabold tracking-tight text-on-surface sm:text-2xl">
              {title}
            </GlassDialogTitle>
            {description ? (
              <GlassDialogDescription className="mt-1 text-xs leading-relaxed text-on-surface-variant sm:text-sm">
                {description}
              </GlassDialogDescription>
            ) : null}
          </div>

          <GlassDialogClose
            aria-label="Close dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center !rounded-full !px-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </GlassDialogClose>
        </div>

        <div className="no-scrollbar -mx-4 min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-4 pt-1 pb-5">
          {children}
        </div>
      </GlassDialogContent>
    </GlassDialog>
  );
}

export interface AdminDialogButtonProps {
  variant?: "quiet" | "primary";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  children?: ReactNode;
  "aria-label"?: string;
}

export function AdminDialogButton({
  variant = "quiet",
  type = "button",
  className = "",
  children,
  ...props
}: AdminDialogButtonProps) {
  const tone =
    variant === "primary"
      ? "bg-[#FF4D94] text-white"
      : DISKLOS_SECONDARY_BTN_CLASS;
  return (
    <GlassButton
      size="md"
      material="tinted"
      type={type}
      className={`font-mono text-xs font-bold tracking-wider uppercase ${tone} ${className}`.trim()}
      {...props}
    >
      {children}
    </GlassButton>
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
    <GlassDialog alert open={open} onOpenChange={onOpenChange}>
      <GlassDialogContent>
        <GlassDialogTitle>Delete Record?</GlassDialogTitle>
        <GlassDialogDescription>
          {`This will permanently remove “${itemLabel}” from the public transparency records.`}
        </GlassDialogDescription>

        <div className="surface-recessed rounded-2xl p-3.5">
          <p className="font-mono text-[11px] text-on-surface-variant">
            AUDIT NOTICE: Deleted records are removed immediately from public
            portal views. Ensure an archived copy is retained per RA&nbsp;10742
            recordkeeping rules.
          </p>
        </div>

        <GlassDialogFooter>
          <GlassDialogClose disabled={isDeleting}>Cancel</GlassDialogClose>
          <GlassDialogClose
            variant="solid"
            action={onConfirm}
            disabled={isDeleting}
            className="!bg-[#FF4D94] !text-white"
          >
            {isDeleting ? "Deleting…" : "Delete Record"}
          </GlassDialogClose>
        </GlassDialogFooter>
      </GlassDialogContent>
    </GlassDialog>
  );
}
