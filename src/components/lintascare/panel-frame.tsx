"use client";

import type { ReactNode } from "react";
import { LintasCareIcon } from "./lintascare-icon";

export function PanelFrame({
  title,
  icon,
  iconPlacement = "end",
  tools,
  height,
  bodyHeight,
  bodyPadding = "12px 14px",
  children,
}: {
  title: string;
  icon?: string;
  iconPlacement?: "start" | "end";
  tools?: ReactNode;
  height?: string;
  bodyHeight?: string;
  bodyPadding?: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={title}
      style={{
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        height,
        padding: "3px",
        border: "1px solid var(--color-border)",
        borderRadius: "var(--radius-card)",
        background: "var(--surface-frame)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "var(--space-3)",
          minHeight: tools ? "48px" : "32px",
          padding: "0 var(--space-2)",
          color: "var(--color-secondary)",
        }}
      >
        {icon && iconPlacement === "start" ? (
          <LintasCareIcon name={icon} />
        ) : null}
        <h2
          style={{
            flex: 1,
            margin: 0,
            fontSize: "var(--text-body-md)",
            fontWeight: "var(--weight-regular)",
          }}
        >
          {title}
        </h2>
        {tools}
        {icon && iconPlacement === "end" ? <LintasCareIcon name={icon} /> : null}
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          minWidth: 0,
          minHeight: 0,
          height: bodyHeight,
          padding: bodyPadding,
          border: "1px solid var(--color-border)",
          borderRadius: "var(--radius-inner)",
          background: "var(--color-surface)",
        }}
      >
        {children}
      </div>
    </section>
  );
}
