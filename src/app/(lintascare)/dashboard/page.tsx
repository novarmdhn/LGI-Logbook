"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LintasCareIcon } from "@/components/lintascare/lintascare-icon";
import { MetricCard } from "@/components/lintascare/metric-card";
import { PanelFrame } from "@/components/lintascare/panel-frame";
import { SearchField } from "@/components/lintascare/search-field";
import { StatusBadge, type BadgeTone } from "@/components/lintascare/status-badge";

type RoleName = "Service Desk" | "Engineer" | "PM / Admin";
type DashTab = "Ringkasan" | "Aktivitas Tim" | "Analytics";
type ScopeFilter = "Saya" | "My Queues" | "Semua";
type PeriodFilter = "7 hari" | "4 minggu" | "Bulan ini" | "Kustom";

interface TicketRow {
  id: string;
  subject: string;
  queue: string;
  priority: string;
  priorityTone: BadgeTone;
  owner: string;
  responsible: string;
  age: string;
  slaLeft: string;
  lockedBy: string | null;
  unread: boolean;
  isNew: boolean;
  slaState: "breached" | "at_risk" | "ok";
  scope: ScopeFilter[];
}

const INITIAL_TICKETS: TicketRow[] = [
  {
    id: "CARE0004821",
    subject: "BR0004120_CRQ0001479_RLM0000912 — Pod spms-api gagal mounting LUN 3",
    queue: "Storage & SAN",
    priority: "1 Emergency",
    priorityTone: "danger",
    owner: "Belum diambil",
    responsible: "—",
    age: "2 jam lalu",
    slaLeft: "Lewat 45 menit",
    lockedBy: null,
    unread: true,
    isNew: true,
    slaState: "breached",
    scope: ["My Queues", "Semua"],
  },
  {
    id: "CARE0004819",
    subject: "Node worker-04 mengalami high memory pressure di cluster prod",
    queue: "Application & Container",
    priority: "2 Critical",
    priorityTone: "warning",
    owner: "Rani Anggraini",
    responsible: "Bram Prasetyo",
    age: "4 jam lalu",
    slaLeft: "Jatuh tempo 1 jam lagi",
    lockedBy: "Rani Anggraini",
    unread: true,
    isNew: false,
    slaState: "at_risk",
    scope: ["Saya", "My Queues", "Semua"],
  },
  {
    id: "CRQ0001479",
    subject: "Implementasi patching hypervisor cluster A Jakarta",
    queue: "OS & Hypervisor",
    priority: "3 Normal",
    priorityTone: "info",
    owner: "Nadia Kusuma",
    responsible: "Nadia Kusuma",
    age: "1 hari lalu",
    slaLeft: "Jatuh tempo 3 jam lagi",
    lockedBy: "Nadia Kusuma",
    unread: false,
    isNew: false,
    slaState: "at_risk",
    scope: ["Semua"],
  },
  {
    id: "CARE0004803",
    subject: "Disk enclosure slot 7 degraded pada SAN Storage Palu",
    queue: "Storage & SAN",
    priority: "2 Critical",
    priorityTone: "warning",
    owner: "Belum diambil",
    responsible: "—",
    age: "6 jam lalu",
    slaLeft: "Lewat 2 jam",
    lockedBy: null,
    unread: false,
    isNew: true,
    slaState: "breached",
    scope: ["My Queues", "Semua"],
  },
  {
    id: "CARE0004790",
    subject: "Registry container menolak push image nightly build",
    queue: "Application & Container",
    priority: "3 Normal",
    priorityTone: "info",
    owner: "Rani Anggraini",
    responsible: "Rani Anggraini",
    age: "1 hari lalu",
    slaLeft: "Sisa 18 jam",
    lockedBy: "Rani Anggraini",
    unread: true,
    isNew: false,
    slaState: "ok",
    scope: ["Saya", "My Queues", "Semua"],
  },
  {
    id: "RRM0004265",
    subject: "Verifikasi restore job backup harian & validasi tape",
    queue: "Backup Management",
    priority: "4 Minor",
    priorityTone: "caution",
    owner: "Bram Prasetyo",
    responsible: "Rani Anggraini",
    age: "3 hari lalu",
    slaLeft: "Sisa 2 hari",
    lockedBy: null,
    unread: false,
    isNew: false,
    slaState: "ok",
    scope: ["Saya", "Semua"],
  },
];

const AGENDA_ITEMS = [
  {
    id: "ag-1",
    bucket: "Hari ini",
    ticket: "RRM0004265",
    title: "Pending reminder: Verifikasi restore job backup",
    time: "Lewat 94 hari",
    overdue: true,
    needsCleanup: true,
  },
  {
    id: "ag-2",
    bucket: "Hari ini",
    ticket: "CRQ0001479",
    title: "Jadwal eksekusi CRQ patching hypervisor cluster A",
    time: "Hari ini, 22:00 WIB",
    overdue: false,
    needsCleanup: false,
  },
  {
    id: "ag-3",
    bucket: "Besok",
    ticket: "CARE0004819",
    title: "Follow up vendor hardware enclosure SAN",
    time: "Besok, 10:00 WIB",
    overdue: false,
    needsCleanup: false,
  },
  {
    id: "ag-4",
    bucket: "Minggu ini",
    ticket: "",
    title: "Out Of Office: Dimas Prasetyo (Cuti Tahunan)",
    time: "10 – 12 Nov",
    overdue: false,
    needsCleanup: false,
  },
];

const SUB_QUEUES = [
  { id: "app", label: "Application & Container", count: 4 },
  { id: "backup", label: "Backup Management", count: 0 },
  { id: "spms", label: "ITMO-SPMS", count: 6 },
  { id: "os", label: "OS & Hypervisor", count: 3 },
  { id: "storage", label: "Storage & SAN", count: 56 },
  { id: "x86", label: "x86 Server & Appliance", count: 1 },
];

type CellCode =
  | "clean"
  | "clean-ticket"
  | "problem-no-ticket"
  | "problem-ticket"
  | "ooo"
  | "missing"
  | "holiday"
  | "future";

const CELL_META: Record<
  CellCode,
  { label: string; short: string; bg: string; fg: string }
> = {
  clean: {
    label: "No problem, no ticket",
    short: "✓",
    bg: "#dcfce7",
    fg: "#166534",
  },
  "clean-ticket": {
    label: "No problem, have ticket",
    short: "T",
    bg: "#e5e7eb",
    fg: "#374151",
  },
  "problem-no-ticket": {
    label: "Have problem, no ticket",
    short: "!",
    bg: "#fef9c3",
    fg: "#854d0e",
  },
  "problem-ticket": {
    label: "Have problem, have ticket",
    short: "✕",
    bg: "#fee2e2",
    fg: "#991b1b",
  },
  ooo: {
    label: "Annual Leave (OOO)",
    short: "O",
    bg: "#1f2937",
    fg: "#ffffff",
  },
  missing: {
    label: "Belum lapor",
    short: "—",
    bg: "#fff1f2",
    fg: "#be123c",
  },
  holiday: {
    label: "Libur",
    short: "L",
    bg: "#f3f4f6",
    fg: "#9ca3af",
  },
  future: {
    label: "Belum terjadi",
    short: "·",
    bg: "#fafafa",
    fg: "#d1d5db",
  },
};

const ENGINEERS = [
  { id: "e1", name: "Bram Prasetyo", op: "2242", project: "Deployment Support", job: "New Site Implementation" },
  { id: "e2", name: "Nadia Kusuma", op: "2984", project: "Maintenance Support", job: "Software Update" },
  { id: "e3", name: "Dimas Pratama", op: "2242", project: "Manage Services", job: "Network Monitoring" },
  { id: "e4", name: "Sari Wulandari", op: "3136", project: "Warranty Support", job: "Onsite Support" },
  { id: "e5", name: "Hendra Wijaya", op: "3142", project: "Time and Material", job: "Data Provisioning" },
  { id: "e6", name: "Putri Handayani", op: "2242", project: "Manage Services", job: "Reporting Collection" },
];

const SAMPLE_EVIDENCE = [
  {
    id: "ev-1",
    name: "lun-degraded-alert.png",
    size: "412 KB",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="%23f4f4f5"/><rect x="16" y="16" width="288" height="28" rx="4" fill="%23e4e4e7"/><rect x="16" y="56" width="180" height="14" rx="3" fill="%23d4d4d8"/><rect x="16" y="78" width="288" height="86" rx="6" fill="%23ffffff" stroke="%23d4d4d8"/><circle cx="36" cy="100" r="6" fill="%23dc2626"/><rect x="52" y="95" width="160" height="10" rx="3" fill="%2371717a"/><rect x="30" y="120" width="240" height="8" rx="3" fill="%23e4e4e7"/></svg>',
  },
  {
    id: "ev-2",
    name: "vendor-rma-confirm.png",
    size: "286 KB",
    url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180"><rect width="320" height="180" fill="%23f4f4f5"/><rect x="16" y="16" width="288" height="148" rx="6" fill="%23ffffff" stroke="%23d4d4d8"/><circle cx="36" cy="40" r="6" fill="%2316a34a"/><rect x="52" y="35" width="140" height="10" rx="3" fill="%233f3f46"/><rect x="30" y="64" width="250" height="10" rx="3" fill="%23e4e4e7"/></svg>',
  },
];

const PROJECT_SERIES = [
  { name: "Deployment Support", color: "#1f2937", values: [64, 72, 68, 84] },
  { name: "Warranty Support", color: "#4268ff", values: [28, 34, 30, 38] },
  { name: "Maintenance Support", color: "#188336", values: [52, 48, 60, 56] },
  { name: "Manage Services", color: "#8b5cf6", values: [78, 82, 88, 92] },
  { name: "Time and Material", color: "#ff862f", values: [18, 24, 20, 26] },
];

const JOB_BARS = [
  { label: "Monitoring", hours: 148, color: "#1f2937" },
  { label: "New Site", hours: 112, color: "#4268ff" },
  { label: "Sw Update", hours: 94, color: "#188336" },
  { label: "Onsite", hours: 82, color: "#8b5cf6" },
  { label: "Provisioning", hours: 68, color: "#009cbc" },
  { label: "Lainnya (14)", hours: 96, color: "#ff862f" },
];

function getCellStatus(engIndex: number, day: number): CellCode {
  if (day > 24) return "future";
  if (day % 7 === 6 || day % 7 === 0) return "holiday";
  const mod = (engIndex * 7 + day) % 11;
  if (mod === 0) return "problem-ticket";
  if (mod === 3) return "clean-ticket";
  if (mod === 5) return "problem-no-ticket";
  if (mod === 8) return "ooo";
  if (mod === 10) return "missing";
  return "clean";
}

export default function DashboardPage() {
  const [role, setRole] = useState<RoleName>("PM / Admin");
  const [tab, setTab] = useState<DashTab>("Ringkasan");
  const [scope, setScope] = useState<ScopeFilter>("Semua");
  const [period, setPeriod] = useState<PeriodFilter>("4 minggu");
  const [tickets, setTickets] = useState<TicketRow[]>(INITIAL_TICKETS);
  const [ticketQuery, setTicketQuery] = useState("");
  const [slaTab, setSlaTab] = useState<"breached" | "at_risk">("breached");
  const [favorites, setFavorites] = useState<string[]>(["app", "spms", "storage"]);
  const [opFilter, setOpFilter] = useState("Semua OP");
  const [projectFilter, setProjectFilter] = useState("Semua Project");
  const [nameFilter, setNameFilter] = useState("");
  const [drawer, setDrawer] = useState<{
    engineer: (typeof ENGINEERS)[number];
    day: number;
    status: CellCode;
  } | null>(null);
  const [evidencePreview, setEvidencePreview] = useState<
    (typeof SAMPLE_EVIDENCE)[number] | null
  >(null);
  const [hiddenJobs, setHiddenJobs] = useState<string[]>([]);
  const [toast, setToast] = useState<{
    message: string;
    undo?: () => void;
  } | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  const switchRole = (nextRole: RoleName) => {
    setRole(nextRole);
    if (nextRole === "Service Desk") {
      setTab("Ringkasan");
      setScope("My Queues");
    } else if (nextRole === "Engineer") {
      setTab("Ringkasan");
      setScope("Saya");
    } else {
      setTab("Aktivitas Tim");
      setScope("Semua");
    }
  };

  const visibleTickets = useMemo(() => {
    const needle = ticketQuery.trim().toLowerCase();
    return tickets.filter((t) => {
      if (!t.scope.includes(scope)) return false;
      if (!needle) return true;
      return `${t.id} ${t.subject} ${t.queue} ${t.owner}`
        .toLowerCase()
        .includes(needle);
    });
  }, [tickets, scope, ticketQuery]);

  const actionTickets = useMemo(
    () => visibleTickets.filter((t) => t.isNew || t.unread || t.slaState !== "ok"),
    [visibleTickets],
  );

  const slaTickets = useMemo(
    () => visibleTickets.filter((t) => t.slaState === slaTab),
    [visibleTickets, slaTab],
  );

  const takeTicket = (ticket: TicketRow) => {
    const prev = { ...ticket };
    setTickets((curr) =>
      curr.map((item) =>
        item.id === ticket.id
          ? {
              ...item,
              owner: "Rani Anggraini",
              responsible: "Rani Anggraini",
              lockedBy: "Rani Anggraini",
              isNew: false,
            }
          : item,
      ),
    );
    setToast({
      message: `Tiket ${ticket.id} diambil & di-lock ke Rani Anggraini.`,
      undo: () =>
        setTickets((curr) =>
          curr.map((item) => (item.id === ticket.id ? prev : item)),
        ),
    });
  };

  const toggleLock = (ticket: TicketRow) => {
    const nextLocked = ticket.lockedBy ? null : "Rani Anggraini";
    setTickets((curr) =>
      curr.map((item) =>
        item.id === ticket.id ? { ...item, lockedBy: nextLocked } : item,
      ),
    );
    setToast({
      message: nextLocked
        ? `${ticket.id} di-lock.`
        : `${ticket.id} di-unlock.`,
    });
  };

  const markRead = (ticket: TicketRow) => {
    setTickets((curr) =>
      curr.map((item) =>
        item.id === ticket.id ? { ...item, unread: false } : item,
      ),
    );
    setToast({ message: `Pesan baru pada ${ticket.id} ditandai sudah dibaca.` });
  };

  const toggleFavorite = (id: string) => {
    setFavorites((curr) =>
      curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id],
    );
  };

  const filteredEngineers = useMemo(() => {
    const needle = nameFilter.trim().toLowerCase();
    return ENGINEERS.filter((eng) => {
      if (opFilter !== "Semua OP" && eng.op !== opFilter) return false;
      if (projectFilter !== "Semua Project" && eng.project !== projectFilter)
        return false;
      if (needle && !eng.name.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [opFilter, projectFilter, nameFilter]);

  const exportCsv = (name: string) => {
    setToast({ message: `Ekspor CSV untuk "${name}" disiapkan (simulasi frontend).` });
  };

  return (
    <main className="flex flex-col gap-4 pb-8">
      <section className="flex flex-wrap items-start justify-between gap-4 pt-2">
        <div className="min-w-0">
          <h1 className="m-0 font-medium tracking-[-0.8px] text-[24px] leading-[1.3]">
            Dashboard Operasional
          </h1>
          <p className="m-0 text-[13px] text-[var(--color-secondary)]">
            Pusat informasi real-time · Ringkasan tiket, kepatuhan tim, dan analitik beban kerja
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Simulasi role"
            className="flex items-center gap-1 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-0.5"
          >
            {(["Service Desk", "Engineer", "PM / Admin"] as RoleName[]).map(
              (r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => switchRole(r)}
                  className={`h-7 rounded-[6px] px-2.5 text-[12px] transition-colors ${
                    role === r
                      ? "bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-[var(--shadow-raised)]"
                      : "text-[var(--color-secondary)] hover:text-[var(--color-text)]"
                  }`}
                >
                  {r}
                </button>
              ),
            )}
          </div>
        </div>
      </section>

      {/* Global Filter & Tab bar */}
      <section className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
        <div role="tablist" aria-label="Tab Dashboard" className="flex gap-4">
          {(["Ringkasan", "Aktivitas Tim", "Analytics"] as DashTab[]).map(
            (item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={tab === item}
                onClick={() => setTab(item)}
                className={`border-b-2 pb-2 text-[13px] transition-colors ${
                  tab === item
                    ? "border-[var(--color-primary)] font-medium text-[var(--color-text)]"
                    : "border-transparent text-[var(--color-secondary)] hover:text-[var(--color-text)]"
                }`}
              >
                {item}
              </button>
            ),
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter scope"
            className="flex rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5"
          >
            {(["Saya", "My Queues", "Semua"] as ScopeFilter[]).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setScope(s)}
                className={`h-7 rounded-[6px] px-2.5 text-[12px] ${
                  scope === s
                    ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                    : "text-[var(--color-secondary)] hover:text-[var(--color-text)]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter periode"
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
            className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12px] text-[var(--color-text)]"
          >
            <option value="7 hari">7 hari terakhir</option>
            <option value="4 minggu">4 minggu terakhir</option>
            <option value="Bulan ini">Bulan ini</option>
            <option value="Kustom">Rentang kustom</option>
          </select>
        </div>
      </section>

      {tab === "Ringkasan" ? (
        <div className="flex flex-col gap-4">
          {/* KPI Cards */}
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
            <Link href="/tickets?filter=action" className="no-underline">
              <MetricCard
                label="Perlu Tindakan"
                icon="lucide:inbox"
                value={actionTickets.length}
                delta="+2"
                comparison="vs kemarin"
                tone="negative"
              />
            </Link>
            <Link href="/tickets?filter=unread" className="no-underline">
              <MetricCard
                label="Pesan Baru"
                icon="lucide:mail"
                value={visibleTickets.filter((t) => t.unread).length}
                delta="3 belum dibaca"
                comparison=""
                tone="negative"
              />
            </Link>
            <Link href="/tickets?sla=breached" className="no-underline">
              <MetricCard
                label="SLA Breached"
                icon="lucide:flame"
                value={visibleTickets.filter((t) => t.slaState === "breached").length}
                delta="Escalated"
                comparison=""
                tone="negative"
              />
            </Link>
            <Link href="/tickets?sla=at_risk" className="no-underline">
              <MetricCard
                label="SLA At Risk"
                icon="lucide:timer"
                value={visibleTickets.filter((t) => t.slaState === "at_risk").length}
                delta="< 25% sisa"
                comparison=""
                tone="negative"
              />
            </Link>
            <Link href="/tickets?locked=me" className="no-underline">
              <MetricCard
                label="Locked oleh Saya"
                icon="lucide:lock"
                value={
                  visibleTickets.filter((t) => t.lockedBy === "Rani Anggraini")
                    .length
                }
                delta="Aktif"
                comparison=""
                tone="positive"
              />
            </Link>
            <Link href="/tickets?responsible=me" className="no-underline">
              <MetricCard
                label="Responsible"
                icon="lucide:user-check"
                value={
                  visibleTickets.filter(
                    (t) => t.responsible === "Rani Anggraini",
                  ).length
                }
                delta="Assigned"
                comparison=""
                tone="positive"
              />
            </Link>
            <Link href="/daily-report?new=1" className="no-underline">
              <MetricCard
                label="Daily Report"
                icon="lucide:clipboard-pen-line"
                value="Belum"
                delta="Isi hari ini"
                comparison=""
                tone="negative"
              />
            </Link>
          </section>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            {/* Perlu Tindakan */}
            <PanelFrame
              title="Perlu Tindakan"
              icon="lucide:inbox"
              iconPlacement="start"
              bodyPadding="0"
              tools={
                <div className="w-48">
                  <SearchField
                    label="Cari tiket perlu tindakan"
                    placeholder="Cari tiket..."
                    value={ticketQuery}
                    onChange={setTicketQuery}
                  />
                </div>
              }
            >
              <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1">
                {actionTickets.map((t) => (
                  <li
                    key={t.id}
                    className="group flex flex-wrap items-center justify-between gap-2 rounded-md px-3 py-2.5 hover:bg-[var(--color-surface-muted)]"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge tone={t.priorityTone} icon="lucide:signal-high">
                          {t.priority}
                        </StatusBadge>
                        <Link
                          href={`/tickets?q=${t.id}`}
                          className="font-mono text-[12px] font-medium text-[var(--color-text)] hover:underline"
                        >
                          {t.id}
                        </Link>
                        {t.unread ? (
                          <span className="rounded-full bg-[var(--color-info)] px-1.5 py-0.5 text-[10px] text-white">
                            Pesan baru
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 mb-0 truncate text-[13px] text-[var(--color-text)]">
                        {t.subject}
                      </p>
                      <p className="mt-0.5 mb-0 text-[12px] text-[var(--color-text-muted)]">
                        {t.queue} · {t.owner} · {t.age} · {t.slaLeft}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {!t.lockedBy ? (
                        <button
                          type="button"
                          onClick={() => takeTicket(t)}
                          className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
                        >
                          Ambil tiket
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => toggleLock(t)}
                          className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[12px] hover:bg-[var(--color-surface-muted)]"
                        >
                          {t.lockedBy === "Rani Anggraini" ? "Unlock" : `Locked (${t.lockedBy})`}
                        </button>
                      )}
                      {t.unread ? (
                        <button
                          type="button"
                          onClick={() => markRead(t)}
                          className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[12px] hover:bg-[var(--color-surface-muted)]"
                        >
                          Tandai dibaca
                        </button>
                      ) : null}
                      <Link
                        href={`/tickets?q=${t.id}`}
                        className="inline-flex h-7 items-center rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[12px] text-[var(--color-text)] no-underline hover:bg-[var(--color-surface-muted)]"
                      >
                        Buka
                      </Link>
                    </div>
                  </li>
                ))}
                {actionTickets.length === 0 ? (
                  <li className="p-6 text-center text-[13px] text-[var(--color-text-muted)]">
                    Tidak ada tiket perlu tindakan pada filter ini.
                  </li>
                ) : null}
              </ul>
            </PanelFrame>

            {/* SLA + Agenda */}
            <div className="flex flex-col gap-4">
              <PanelFrame
                title="SLA Monitor"
                icon="lucide:timer"
                iconPlacement="start"
                bodyPadding="0"
                tools={
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setSlaTab("breached")}
                      className={`h-6 rounded-full px-2.5 text-[12px] ${
                        slaTab === "breached"
                          ? "bg-[var(--color-danger)] text-white"
                          : "border border-[var(--color-border)] text-[var(--color-secondary)]"
                      }`}
                    >
                      Breached
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlaTab("at_risk")}
                      className={`h-6 rounded-full px-2.5 text-[12px] ${
                        slaTab === "at_risk"
                          ? "bg-[var(--color-warning)] text-white"
                          : "border border-[var(--color-border)] text-[var(--color-secondary)]"
                      }`}
                    >
                      At Risk
                    </button>
                  </div>
                }
              >
                <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1">
                  {slaTickets.map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-2 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <Link
                          href={`/tickets?q=${t.id}`}
                          className="font-mono text-[12px] font-medium text-[var(--color-text)] hover:underline"
                        >
                          {t.id}
                        </Link>
                        <p className="m-0 truncate text-[12px] text-[var(--color-text-muted)]">
                          {t.queue} · {t.slaLeft}
                        </p>
                      </div>
                      {!t.lockedBy ? (
                        <button
                          type="button"
                          onClick={() => takeTicket(t)}
                          className="h-7 shrink-0 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2 text-[12px] hover:bg-[var(--color-surface-muted)]"
                        >
                          Ambil
                        </button>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </PanelFrame>

              <PanelFrame
                title="Agenda & OOO"
                icon="lucide:calendar"
                iconPlacement="start"
                bodyPadding="0"
              >
                <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1">
                  {AGENDA_ITEMS.map((ag) => (
                    <li
                      key={ag.id}
                      className="flex items-start justify-between gap-2 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
                            {ag.bucket}
                          </span>
                          {ag.overdue ? (
                            <StatusBadge tone="danger" icon="lucide:alarm-clock">
                              Terlambat
                            </StatusBadge>
                          ) : null}
                          {ag.needsCleanup ? (
                            <span className="rounded-full border border-[var(--color-warning)] px-1.5 py-px text-[10px] text-[var(--color-warning-text)]">
                              Perlu dibersihkan
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-0.5 mb-0 text-[13px] text-[var(--color-text)]">
                          {ag.title}
                        </p>
                        <p className="m-0 text-[12px] text-[var(--color-text-muted)]">
                          {ag.time}
                        </p>
                      </div>
                      {ag.ticket ? (
                        <Link
                          href={`/tickets?q=${ag.ticket}`}
                          className="shrink-0 text-[12px] text-[var(--color-info)] hover:underline"
                        >
                          Detail
                        </Link>
                      ) : null}
                    </li>
                  ))}
                </ul>
              </PanelFrame>
            </div>
          </div>

          {/* Queue Overview & Tren Tiket */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <PanelFrame
              title="Queue Overview"
              icon="lucide:layers"
              iconPlacement="start"
            >
              <div className="text-[13px]">
                <div className="font-medium">TELKOMSEL (70)</div>
                <div className="mt-1 ml-4 font-medium text-[var(--color-secondary)]">
                  ITMO TSEL (70)
                </div>
                <ul className="mt-2 ml-8 list-none space-y-1.5 p-0">
                  {SUB_QUEUES.map((q) => {
                    const starred = favorites.includes(q.id);
                    return (
                      <li
                        key={q.id}
                        className="flex items-center justify-between rounded-md px-2 py-1 hover:bg-[var(--color-surface-muted)]"
                      >
                        <Link
                          href={`/tickets?queue=${q.id}`}
                          className="text-[var(--color-text)] no-underline hover:underline"
                        >
                          {q.label}{" "}
                          <span className="text-[var(--color-text-muted)]">
                            ({q.count})
                          </span>
                        </Link>
                        <button
                          type="button"
                          aria-pressed={starred}
                          aria-label={`Toggle ${q.label} di My Queues`}
                          onClick={() => toggleFavorite(q.id)}
                          className={`grid h-6 w-6 place-items-center rounded ${
                            starred
                              ? "text-[var(--color-warning)]"
                              : "text-[var(--color-text-muted)]"
                          }`}
                        >
                          <LintasCareIcon name="lucide:star" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </PanelFrame>

            <PanelFrame
              title="Tren Tiket (Masuk vs Selesai)"
              icon="lucide:trending-up"
              iconPlacement="start"
            >
              <svg
                viewBox="0 0 420 150"
                role="img"
                aria-label="Grafik tren tiket masuk dan selesai"
                className="h-40 w-full"
              >
                <path
                  d="M20 110 L90 85 L160 95 L230 65 L300 72 L380 48"
                  fill="none"
                  stroke="var(--color-text)"
                  strokeWidth="2"
                />
                <path
                  d="M20 120 L90 100 L160 88 L230 78 L300 62 L380 54"
                  fill="none"
                  stroke="var(--color-positive)"
                  strokeWidth="2"
                  strokeDasharray="4 4"
                />
              </svg>
              <div className="mt-2 flex gap-4 text-[12px] text-[var(--color-text-muted)]">
                <span>— Tiket Masuk</span>
                <span className="text-[var(--color-positive)]">
                  -- Tiket Selesai
                </span>
              </div>
            </PanelFrame>
          </div>
        </div>
      ) : null}

      {tab === "Aktivitas Tim" ? (
        <div className="flex flex-col gap-4">
          <PanelFrame
            title="Matriks Aktivitas Tim (Monthly Team Activity Matrix)"
            icon="lucide:users"
            iconPlacement="start"
            tools={
              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Filter OP"
                  value={opFilter}
                  onChange={(e) => setOpFilter(e.target.value)}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[12px]"
                >
                  <option>Semua OP</option>
                  <option>2242</option>
                  <option>2984</option>
                  <option>3136</option>
                  <option>3142</option>
                </select>
                <select
                  aria-label="Filter Project"
                  value={projectFilter}
                  onChange={(e) => setProjectFilter(e.target.value)}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2 text-[12px]"
                >
                  <option>Semua Project</option>
                  <option>Deployment Support</option>
                  <option>Warranty Support</option>
                  <option>Maintenance Support</option>
                  <option>Manage Services</option>
                  <option>Time and Material</option>
                </select>
                <div className="w-44">
                  <SearchField
                    label="Cari engineer"
                    placeholder="Cari nama..."
                    value={nameFilter}
                    onChange={setNameFilter}
                  />
                </div>
              </div>
            }
          >
            <div className="mb-3 flex flex-wrap gap-2 text-[11px]">
              {(Object.keys(CELL_META) as CellCode[]).map((code) => (
                <span
                  key={code}
                  className="inline-flex items-center gap-1 rounded border border-[var(--color-border)] px-2 py-0.5"
                >
                  <span
                    className="inline-grid h-4 w-4 place-items-center rounded text-[10px] font-semibold"
                    style={{
                      background: CELL_META[code].bg,
                      color: CELL_META[code].fg,
                    }}
                  >
                    {CELL_META[code].short}
                  </span>
                  {CELL_META[code].label}
                </span>
              ))}
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface-muted)]">
                    <th className="sticky left-0 bg-[var(--color-surface-muted)] px-2.5 py-2 text-left font-medium">
                      Engineer
                    </th>
                    {Array.from({ length: 30 }, (_, i) => i + 1).map((day) => (
                      <th
                        key={day}
                        className="min-w-[26px] px-1 py-2 text-center font-normal text-[var(--color-text-muted)] tabular-nums"
                      >
                        {String(day).padStart(2, "0")}
                      </th>
                    ))}
                    <th className="px-2 py-2 text-right font-medium">Lapor</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEngineers.map((eng, engIdx) => (
                    <tr
                      key={eng.id}
                      className="border-b border-[var(--color-divider)] hover:bg-[var(--color-surface-muted)]"
                    >
                      <td className="sticky left-0 bg-[var(--color-surface)] px-2.5 py-1.5 font-medium whitespace-nowrap">
                        {eng.name}
                        <span className="block text-[11px] font-normal text-[var(--color-text-muted)]">
                          OP {eng.op} · {eng.project}
                        </span>
                      </td>
                      {Array.from({ length: 30 }, (_, i) => i + 1).map(
                        (day) => {
                          const st = getCellStatus(engIdx, day);
                          const meta = CELL_META[st];
                          const clickable =
                            st !== "holiday" &&
                            st !== "future" &&
                            st !== "missing";
                          return (
                            <td key={day} className="p-0.5 text-center">
                              <button
                                type="button"
                                disabled={!clickable}
                                title={`${eng.name} · Tgl ${day}: ${meta.label}`}
                                onClick={() =>
                                  clickable &&
                                  setDrawer({ engineer: eng, day, status: st })
                                }
                                className="grid h-6 w-6 place-items-center rounded text-[10px] font-semibold disabled:cursor-default"
                                style={{
                                  background: meta.bg,
                                  color: meta.fg,
                                }}
                              >
                                {meta.short}
                              </button>
                            </td>
                          );
                        },
                      )}
                      <td className="px-2 py-1.5 text-right tabular-nums text-[var(--color-positive)]">
                        92%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PanelFrame>
        </div>
      ) : null}

      {tab === "Analytics" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <PanelFrame
            title="Jam per Project (Summary Project Assignment)"
            icon="lucide:folder-kanban"
            iconPlacement="start"
            tools={
              <button
                type="button"
                onClick={() => exportCsv("Jam per Project")}
                className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
              >
                Ekspor CSV / PNG
              </button>
            }
          >
            <div className="flex flex-col gap-3">
              {PROJECT_SERIES.map((series) => (
                <div key={series.name} className="flex items-center gap-3 text-[12px]">
                  <span className="w-40 truncate text-[var(--color-secondary)]">
                    {series.name}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${series.values[3]}%`,
                        background: series.color,
                      }}
                    />
                  </div>
                  <span className="w-12 text-right font-medium tabular-nums">
                    {series.values.reduce((a, b) => a + b, 0)} j
                  </span>
                </div>
              ))}
            </div>
          </PanelFrame>

          <PanelFrame
            title="Jam per Job (Summary Job Assignment)"
            icon="lucide:briefcase"
            iconPlacement="start"
            tools={
              <button
                type="button"
                onClick={() => exportCsv("Jam per Job")}
                className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
              >
                Ekspor CSV / PNG
              </button>
            }
          >
            <div className="flex flex-wrap gap-1.5 pb-3">
              {JOB_BARS.map((job) => {
                const hidden = hiddenJobs.includes(job.label);
                return (
                  <button
                    key={job.label}
                    type="button"
                    aria-pressed={!hidden}
                    onClick={() =>
                      setHiddenJobs((curr) =>
                        hidden
                          ? curr.filter((x) => x !== job.label)
                          : [...curr, job.label],
                      )
                    }
                    className={`rounded-full border px-2 py-0.5 text-[11px] ${
                      hidden
                        ? "border-[var(--color-border)] text-[var(--color-text-muted)] line-through"
                        : "border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[var(--color-text)]"
                    }`}
                  >
                    {job.label}
                  </button>
                );
              })}
            </div>
            <div className="flex flex-col gap-2">
              {JOB_BARS.filter((j) => !hiddenJobs.includes(j.label)).map(
                (job) => (
                  <div
                    key={job.label}
                    className="flex items-center gap-3 text-[12px]"
                  >
                    <span className="w-28 truncate text-[var(--color-secondary)]">
                      {job.label}
                    </span>
                    <div className="h-3 flex-1 overflow-hidden rounded bg-[var(--color-surface-muted)]">
                      <div
                        className="h-full rounded"
                        style={{
                          width: `${Math.min(100, Math.round((job.hours / 160) * 100))}%`,
                          background: job.color,
                        }}
                      />
                    </div>
                    <span className="w-12 text-right tabular-nums">
                      {job.hours} j
                    </span>
                  </div>
                ),
              )}
            </div>
          </PanelFrame>

          <PanelFrame
            title="Tren Backlog Tiket (Total Open vs Total Closed)"
            icon="lucide:activity"
            iconPlacement="start"
            tools={
              <button
                type="button"
                onClick={() => exportCsv("Tren Backlog Tiket")}
                className="h-7 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
              >
                Ekspor CSV / PNG
              </button>
            }
          >
            <svg
              viewBox="0 0 420 140"
              role="img"
              aria-label="Total Open Ticket vs Total Closed Ticket"
              className="h-36 w-full"
            >
              <path
                d="M20 90 L120 78 L220 72 L320 65 L390 60"
                fill="none"
                stroke="var(--color-text)"
                strokeWidth="2"
              />
              <path
                d="M20 110 L120 96 L220 82 L320 74 L390 52"
                fill="none"
                stroke="var(--color-info)"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
            </svg>
            <div className="mt-2 flex gap-4 text-[12px] text-[var(--color-text-muted)]">
              <span>— Total Open Ticket</span>
              <span className="text-[var(--color-info)]">
                -- Total Closed Ticket
              </span>
            </div>
          </PanelFrame>
        </div>
      ) : null}

      {/* Cell Drawer (Read Only) */}
      {drawer ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail laporan ${drawer.engineer.name}`}
          onClick={() => setDrawer(null)}
          className="fixed inset-0 z-50 flex justify-end bg-[var(--color-overlay)]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[460px] flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-float)]"
          >
            <div className="flex items-start gap-2 border-b border-[var(--color-border)] p-4">
              <div className="min-w-0 flex-1">
                <p className="m-0 text-[12px] text-[var(--color-text-muted)]">
                  {String(drawer.day).padStart(2, "0")} September 2025 · Read only
                </p>
                <h2 className="mt-1 mb-0 text-[18px] font-medium">
                  {drawer.engineer.name}
                </h2>
                <p className="mt-0.5 mb-0 text-[12px] text-[var(--color-text-muted)]">
                  OP {drawer.engineer.op} · {drawer.engineer.project}
                </p>
              </div>
              <Link
                href="/daily-report"
                className="inline-flex h-7 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] text-[var(--color-text)] no-underline hover:bg-[var(--color-surface-muted)]"
              >
                <LintasCareIcon name="lucide:pencil" />
                Edit
              </Link>
              <button
                type="button"
                aria-label="Tutup detail laporan"
                onClick={() => setDrawer(null)}
                className="grid h-7 w-7 place-items-center rounded-[var(--radius-control)] border border-[var(--color-border)]"
              >
                <LintasCareIcon name="lucide:x" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4">
              <div className="flex items-center justify-between rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2.5">
                <StatusBadge
                  tone={
                    drawer.status.includes("problem") ? "warning" : "positive"
                  }
                  icon={
                    drawer.status.includes("problem")
                      ? "lucide:triangle-alert"
                      : "lucide:circle-check"
                  }
                >
                  {drawer.status.includes("problem")
                    ? "Any Technical Issue: Yes"
                    : "Any Technical Issue: No"}
                </StatusBadge>
                <span className="text-[12px] text-[var(--color-text-muted)]">
                  2 baris aktivitas
                </span>
              </div>

              {drawer.status.includes("problem") ? (
                <div>
                  <h3 className="m-0 mb-1 text-[11px] uppercase text-[var(--color-text-muted)]">
                    Deskripsi Kendala
                  </h3>
                  <p className="m-0 text-[13px] leading-relaxed">
                    Volume storage mengalami degraded sehingga akses aplikasi
                    melambat sejak pagi dan perlu koordinasi vendor hardware.
                  </p>
                </div>
              ) : null}

              <div>
                <h3 className="m-0 mb-1 text-[11px] uppercase text-[var(--color-text-muted)]">
                  Report Summary
                </h3>
                <p className="m-0 text-[13px] leading-relaxed">
                  Pemantauan platform, koordinasi vendor, dan penyelesaian
                  aktivitas harian sesuai assignment.
                </p>
              </div>

              {[
                {
                  id: "a1",
                  site: "Jakarta — Gedung ITMO",
                  status: "On Progress",
                  op: drawer.engineer.op,
                  pm: "Rani Anggraini",
                  project: drawer.engineer.project,
                  job: drawer.engineer.job,
                  requestor: "Dimas Prasetyo",
                  hours: "4 jam",
                  ticket: "CARE0004821",
                  evidence: [SAMPLE_EVIDENCE[0]],
                },
                {
                  id: "a2",
                  site: "Jakarta — Gedung ITMO",
                  status: "Done",
                  op: drawer.engineer.op,
                  pm: "Rani Anggraini",
                  project: drawer.engineer.project,
                  job: "Reporting Collection",
                  requestor: "Yusuf Hidayat",
                  hours: "4 jam",
                  ticket: "",
                  evidence: [SAMPLE_EVIDENCE[1]],
                },
              ].map((act) => (
                <article
                  key={act.id}
                  className="rounded-[var(--radius-card)] border border-[var(--color-border)] p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <strong className="text-[13px] font-medium">
                      {act.site}
                    </strong>
                    <StatusBadge
                      tone={act.status === "Done" ? "positive" : "info"}
                      icon={
                        act.status === "Done"
                          ? "lucide:circle-check"
                          : "lucide:clock"
                      }
                    >
                      {act.status}
                    </StatusBadge>
                  </div>
                  <dl className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
                    <div>
                      <dt className="text-[var(--color-text-muted)]">OP</dt>
                      <dd className="m-0">{act.op}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-muted)]">
                        Project Manager
                      </dt>
                      <dd className="m-0">{act.pm}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-muted)]">
                        Project Assignment
                      </dt>
                      <dd className="m-0">{act.project}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-muted)]">
                        Job Assignment
                      </dt>
                      <dd className="m-0">{act.job}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-muted)]">
                        Requestor
                      </dt>
                      <dd className="m-0">{act.requestor}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--color-text-muted)]">Jam</dt>
                      <dd className="m-0">{act.hours}</dd>
                    </div>
                  </dl>
                  {act.ticket ? (
                    <Link
                      href={`/tickets?q=${act.ticket}`}
                      className="mt-2 inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 py-0.5 text-[12px] text-[var(--color-text)] no-underline"
                    >
                      <LintasCareIcon name="lucide:ticket" />
                      Trouble Ticket (CARE) · {act.ticket}
                    </Link>
                  ) : null}
                  {act.evidence.length > 0 ? (
                    <div className="mt-2.5">
                      <span className="mb-1 block text-[12px] text-[var(--color-text-muted)]">
                        Evidence ({act.evidence.length})
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {act.evidence.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setEvidencePreview(ev)}
                            className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-1 pr-2 text-[12px]"
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={ev.url}
                              alt={ev.name}
                              className="h-6 w-9 rounded object-cover"
                            />
                            <span className="max-w-[140px] truncate">
                              {ev.name}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {/* Evidence Lightbox */}
      {evidencePreview ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Pratinjau ${evidencePreview.name}`}
          onClick={() => setEvidencePreview(null)}
          className="fixed inset-0 z-[60] grid place-items-center bg-[var(--color-overlay)] p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-w-[680px] flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-float)]"
          >
            <div className="flex items-center gap-2">
              <strong className="text-[13px] font-medium">
                {evidencePreview.name}
              </strong>
              <span className="text-[12px] text-[var(--color-text-muted)]">
                {evidencePreview.size}
              </span>
              <button
                type="button"
                aria-label="Tutup pratinjau"
                onClick={() => setEvidencePreview(null)}
                className="ml-auto grid h-7 w-7 place-items-center rounded-[var(--radius-control)] border border-[var(--color-border)]"
              >
                <LintasCareIcon name="lucide:x" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={evidencePreview.url}
              alt={evidencePreview.name}
              className="max-h-[70vh] w-full rounded-[var(--radius-control)] border border-[var(--color-border)]"
            />
          </div>
        </div>
      ) : null}

      {/* Toast */}
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 flex w-[min(520px,calc(100vw-32px))] -translate-x-1/2 items-center gap-3 rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 py-2.5 text-[12px] text-[var(--color-on-primary)] shadow-[var(--shadow-float)]"
        >
          <LintasCareIcon name="lucide:info" />
          <span className="flex-1">{toast.message}</span>
          {toast.undo ? (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="rounded border border-[var(--color-on-primary)] px-2 py-0.5 text-[12px]"
            >
              Batalkan
            </button>
          ) : null}
          <button
            type="button"
            aria-label="Tutup notifikasi"
            onClick={() => setToast(null)}
          >
            <LintasCareIcon name="lucide:x" />
          </button>
        </div>
      ) : null}
    </main>
  );
}
