"use client";

import { LintasCareIcon } from "./lintascare-icon";

export function SearchField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder?: string;
  value: string;
  onChange?: (next: string) => void;
}) {
  return (
    <label
      className="focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-focus-ring)]"
      style={{
        display: "flex",
        alignItems: "center",
        gap: "var(--space-2)",
        minWidth: 0,
        height: "32px",
        padding: "0 10px",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-control)",
        background: "var(--color-surface)",
        color: "var(--color-secondary)",
      }}
    >
      <LintasCareIcon name="lucide:search" style={{ width: "14px", height: "14px" }} />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        className="placeholder:text-[var(--color-text-muted)]"
        style={{
          width: "100%",
          minWidth: 0,
          border: 0,
          outline: "none",
          background: "transparent",
          color: "var(--color-text)",
          font: "inherit",
          fontSize: "var(--text-label-sm)",
        }}
      />
    </label>
  );
}
