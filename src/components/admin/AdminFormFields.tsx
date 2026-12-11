"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { GlassInput } from "@/components/liquid-glass/glass-input";
import type { GlassSelectOption } from "@/components/liquid-glass/glass-select";
import { Switch } from "@/components/liquid-glass/controls/Switch";
import { RangeSlider } from "@/components/liquid-glass/controls/RangeSlider";
import {
  DISKLOS_INPUT_CLASS,
  DISKLOS_INPUT_OPTICS,
} from "@/lib/disklose-glass";

interface FieldWrapperProps {
  id: string;
  label: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}

export function AdminFormSection({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-3.5 rounded-[20px] border border-white/10 bg-black/[0.03] p-4 [[data-theme=dark]_&]:bg-white/[0.03] [[data-theme=light]_&]:border-black/[0.06]">
      {(title || description) && (
        <div className="space-y-0.5 border-b border-white/10 pb-2.5 [[data-theme=light]_&]:border-black/10">
          {title ? (
            <p className="font-mono text-[10px] font-bold tracking-[0.14em] text-primary-pink uppercase">
              {title}
            </p>
          ) : null}
          {description ? (
            <p className="text-xs text-on-surface-variant">{description}</p>
          ) : null}
        </div>
      )}
      {children}
    </section>
  );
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
          className="block font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase"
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
  value,
  defaultValue,
  onChange,
  ...props
}: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <GlassInput
      size="md"
      material="tinted"
      optics={DISKLOS_INPUT_OPTICS}
      clearable={false}
      value={value !== undefined ? String(value) : undefined}
      defaultValue={defaultValue !== undefined ? String(defaultValue) : undefined}
      onChange={onChange}
      className={`${DISKLOS_INPUT_CLASS} ${className}`.trim()}
      {...(props as Record<string, unknown>)}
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
      className={`surface-tile w-full rounded-[16px] px-4 py-3 text-base font-medium leading-relaxed text-on-surface placeholder:text-on-surface-variant/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:text-sm ${className}`}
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
      className={`surface-tile w-full rounded-full px-4 py-2.5 text-base font-medium text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-pink sm:text-sm ${className}`}
    >
      {children}
    </select>
  );
}

export function AdminGlassSelect({
  label,
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  className = "",
}: {
  label: ReactNode;
  options: GlassSelectOption[];
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}) {
  const selectId = useId();
  return (
    <div className={`min-w-0 space-y-1.5 ${className}`.trim()}>
      <label
        htmlFor={selectId}
        className="block font-mono text-[10px] font-bold tracking-[0.12em] text-on-surface-variant uppercase"
      >
        {label}
      </label>
      <div className="relative">
        <select
          id={selectId}
          value={value}
          disabled={disabled}
          onChange={(e) => {
            if (e.target.value) onValueChange(e.target.value);
          }}
          style={{ appearance: "none", WebkitAppearance: "none" }}
          className={`h-10 w-full cursor-pointer appearance-none rounded-full bg-none pr-10 pl-4 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-pink disabled:cursor-not-allowed disabled:opacity-50 ${DISKLOS_INPUT_CLASS}`}
        >
          {placeholder ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((opt) => (
            <option
              key={opt.value}
              value={opt.value}
              disabled={opt.disabled}
              className="bg-surface-container text-on-surface"
            >
              {typeof opt.label === "string" || typeof opt.label === "number"
                ? opt.label
                : opt.value}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-primary-pink"
          aria-hidden="true"
        />
      </div>
    </div>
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
  label,
  description,
  checked,
  onCheckedChange,
}: AdminSwitchFieldProps) {
  return (
    <div className="surface-recessed rounded-[18px] px-4 py-3">
      <Switch
        checked={checked}
        onChange={onCheckedChange}
        color="#FF4D94"
        size="md"
        label={label}
        description={description}
      />
    </div>
  );
}

export function AdminRangeField({
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 5,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
}) {
  return (
    <div className="surface-recessed rounded-[18px] px-4 py-3.5">
      <RangeSlider
        label={label}
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={step}
        showValue
        color="#FF4D94"
        size="md"
      />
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
