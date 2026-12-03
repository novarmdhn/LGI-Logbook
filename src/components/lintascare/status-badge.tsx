"use client";

import type { ReactNode } from "react";
import { LintasCareIcon } from "./lintascare-icon";

export type BadgeTone = "info" | "positive" | "danger" | "warning" | "caution";

const TONE_COLOR: Record<BadgeTone, string> = {
  info: "var(--color-info)",
  positive: "var(--color-positive)",
  danger: "var(--color-danger)",
  warning: "var(--color-warning)",
  caution: "var(--color-caution)",
};

export function StatusBadge({
  tone = "info",
  icon = "lucide:circle",
  children,
}: {
  tone?: BadgeTone;
  icon?: string;
  children: ReactNode;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "var(--space-2)",
        color: "var(--color-text)",
        fontSize: "var(--text-label-sm)",
        whiteSpace: "nowrap",
      }}
    >
      <LintasCareIcon
        name={icon}
        style={{ width: "14px", height: "14px", color: TONE_COLOR[tone] }}
      />
      <span>{children}</span>
    </span>
  );
}
