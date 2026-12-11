"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { X } from "lucide-react";
import {
  GlassDialog,
  GlassDialogClose,
  GlassDialogContent,
  GlassDialogDescription,
  GlassDialogFooter,
  GlassDialogTitle,
} from "@/components/liquid-glass/glass-dialog";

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

        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto overflow-x-hidden overscroll-contain px-0.5 py-1">
          {children}
        </div>
      </GlassDialogContent>
    </GlassDialog>
  );
}

export interface AdminDialogButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "quiet" | "primary";
}

export function AdminDialogButton({
  variant = "quiet",
  type = "button",
  className = "",
  ...props
}: AdminDialogButtonProps) {
  const tone =
    variant === "primary"
      ? "bg-[#FF4D94] text-white shadow-[0_6px_18px_rgba(255,77,148,0.24)] hover:brightness-105"
      : "bg-black/[0.07] text-on-surface hover:bg-black/[0.12] dark:bg-white/[0.10] dark:hover:bg-white/[0.15]";
  return (
    <button
      type={type}
      className={`inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full px-5 font-mono text-xs font-bold tracking-wider uppercase whitespace-nowrap outline-none transition-[background-color,transform,filter] duration-150 select-none active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink disabled:cursor-not-allowed disabled:opacity-45 ${tone} ${className}`.trim()}
      {...props}
    />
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
