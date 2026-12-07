"use client";

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import * as Switch from "@radix-ui/react-switch";

interface FieldWrapperProps {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}

export function AdminField({
  id,
  label,
  hint,
  required,
  children,
}: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="block font-mono text-[11px] font-bold tracking-wider text-on-surface-variant uppercase"
        >
          {label}
          {required ? <span className="ml-1 text-primary-pink">*</span> : null}
        </label>
        {hint ? (
          <span className="font-mono text-[10px] text-on-surface-variant/80">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function AdminInput({
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`surface-recessed w-full rounded-2xl px-4 py-2.5 text-base font-medium text-on-surface placeholder:text-on-surface-variant/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:text-sm ${className}`}
    />
  );
}

export function AdminTextarea({
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`surface-recessed w-full rounded-2xl px-4 py-3 text-base font-medium leading-relaxed text-on-surface placeholder:text-on-surface-variant/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:text-sm ${className}`}
    />
  );
}

export function AdminSelect({
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`surface-recessed w-full rounded-2xl bg-surface-recessed px-4 py-2.5 text-base font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:text-sm ${className}`}
    >
      {children}
    </select>
  );
}

interface AdminSwitchFieldProps {
  id: string;
  label: string;
  description?: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}

export function AdminSwitchField({
  id,
  label,
  description,
  checked,
  onCheckedChange,
}: AdminSwitchFieldProps) {
  return (
    <div className="surface-tile flex items-center justify-between gap-4 rounded-2xl px-4 py-3">
      <label htmlFor={id} className="min-w-0 cursor-pointer">
        <span className="block text-sm font-semibold text-on-surface">
          {label}
        </span>
        {description ? (
          <span className="mt-0.5 block text-xs text-on-surface-variant">
            {description}
          </span>
        ) : null}
      </label>
      <Switch.Root
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="surface-recessed relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink data-[state=checked]:bg-primary-container"
      >
        <Switch.Thumb className="block h-6 w-6 rounded-full bg-on-surface-variant shadow-md transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-pink" />
      </Switch.Root>
    </div>
  );
}

export function formatPHP(amount: number): string {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(amount) ? amount : 0);
}

export function formatShortDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export function toDateInputValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}
