"use client";

import { PanelFrame } from "./panel-frame";

const DEFAULT_SPARK =
  "0,39 10,13 20,15 30,25 40,5 50,24 60,19 70,34 80,20 90,30";

export function MetricCard({
  label,
  icon,
  value,
  delta,
  comparison = "vs last week",
  tone = "positive",
  points = DEFAULT_SPARK,
}: {
  label: string;
  icon?: string;
  value: string | number;
  delta?: string;
  comparison?: string;
  tone?: "positive" | "negative";
  points?: string;
}) {
  const toneColor =
    tone === "negative" ? "var(--color-danger)" : "var(--color-positive)";
  const textColor =
    tone === "negative" ? "var(--color-danger-text)" : "var(--color-positive)";

  return (
    <div style={{ minWidth: 0 }}>
      <PanelFrame
        title={label}
        icon={icon}
        height="140px"
        bodyPadding="var(--space-3)"
      >
        <div
          style={{
            display: "flex",
            flex: 1,
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "var(--space-2)",
          }}
        >
          <div style={{ minWidth: 0 }}>
            <p
              style={{
                margin: "0 0 var(--space-2)",
                fontSize: "var(--text-heading-md)",
                fontWeight: "var(--weight-medium)",
                fontVariantNumeric: "tabular-nums",
                letterSpacing: "var(--tracking-heading)",
                lineHeight: 1.3,
              }}
            >
              {value}
            </p>
            <p
              style={{
                margin: 0,
                color: "var(--color-text-muted)",
                fontSize: "var(--text-label-sm)",
                whiteSpace: "nowrap",
              }}
            >
              {delta ? (
                <span style={{ marginRight: "5px", color: textColor }}>
                  {delta}
                </span>
              ) : null}
              {comparison}
            </p>
          </div>
          <svg
            viewBox="0 0 90 40"
            aria-hidden="true"
            style={{
              flexShrink: 0,
              width: "80px",
              height: "40px",
              color: toneColor,
            }}
          >
            <polygon
              points={`${points} 90,40 0,40`}
              fill="currentColor"
              opacity="0.08"
            />
            <polyline
              points={points}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.2"
            />
          </svg>
        </div>
      </PanelFrame>
    </div>
  );
}
