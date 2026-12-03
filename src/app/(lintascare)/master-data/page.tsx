"use client";

import { useEffect, useMemo, useState } from "react";
import { LintasCareIcon } from "@/components/lintascare/lintascare-icon";
import { PanelFrame } from "@/components/lintascare/panel-frame";
import { SearchField } from "@/components/lintascare/search-field";
import { StatusBadge } from "@/components/lintascare/status-badge";

interface CategoryDef {
  id: string;
  label: string;
  icon: string;
  description: string;
  columns: string[];
  entries: { id: string; values: string[] }[];
}

const CATEGORIES: CategoryDef[] = [
  {
    id: "queue",
    label: "Queue",
    icon: "lucide:layers",
    description: "Struktur queue ITMO Telkomsel beserta parent-nya.",
    columns: ["Nama queue", "Parent", "Jumlah tiket"],
    entries: [
      { id: "q-telkomsel", values: ["TELKOMSEL", "—", "70"] },
      { id: "q-itmo", values: ["ITMO TSEL", "TELKOMSEL", "70"] },
      { id: "q-app", values: ["Application & Container", "ITMO TSEL", "4"] },
      { id: "q-backup", values: ["Backup Management", "ITMO TSEL", "0"] },
      { id: "q-spms", values: ["ITMO-SPMS", "ITMO TSEL", "6"] },
      { id: "q-os", values: ["OS & Hypervisor", "ITMO TSEL", "3"] },
      { id: "q-storage", values: ["Storage & SAN", "ITMO TSEL", "56"] },
      { id: "q-x86", values: ["x86 Server & Appliance", "ITMO TSEL", "1"] },
    ],
  },
  {
    id: "sla",
    label: "Service & SLA",
    icon: "lucide:timer",
    description: "Batas waktu respons dan penyelesaian per service.",
    columns: ["Service", "First response", "Resolution", "Ambang at risk"],
    entries: [
      { id: "sla-app", values: ["Application Support", "30 menit", "8 jam", "25%"] },
      { id: "sla-hyper", values: ["Hypervisor Care", "1 jam", "24 jam", "25%"] },
      { id: "sla-storage", values: ["Storage Incident", "2 jam", "48 jam", "30%"] },
      { id: "sla-crq", values: ["Change Request (CRQ)", "4 jam", "Sesuai jadwal", "20%"] },
    ],
  },
  {
    id: "ticket-type",
    label: "Ticket Type",
    icon: "lucide:tags",
    description: "Kategori layanan IT Managed Services untuk pembuatan tiket.",
    columns: ["Ticket Type", "Kelompok", "Status"],
    entries: [
      { id: "tt-inc", values: ["Incident Response", "Operasional", "Aktif"] },
      { id: "tt-cr", values: ["CR (Change Request)", "Perubahan", "Aktif"] },
      { id: "tt-srsm", values: ["SRSM", "Operasional", "Aktif"] },
      { id: "tt-flm", values: ["FLM", "Operasional", "Aktif"] },
      { id: "tt-ms", values: ["MS", "Operasional", "Aktif"] },
      { id: "tt-pm", values: ["Preventive Maintenance", "Pemeliharaan", "Aktif"] },
      { id: "tt-onsite", values: ["On-Site Support", "Dukungan", "Aktif"] },
      { id: "tt-prov", values: ["Provisioning", "Implementasi", "Aktif"] },
      { id: "tt-npi", values: ["NPI", "Implementasi", "Aktif"] },
      { id: "tt-cyber", values: ["Cyber Hunt", "Keamanan", "Aktif"] },
      { id: "tt-threat", values: ["Threat Analysis", "Keamanan", "Aktif"] },
    ],
  },
  {
    id: "priority",
    label: "Priority",
    icon: "lucide:signal-high",
    description: "Tingkat prioritas penanganan tiket.",
    columns: ["Priority", "Level", "Default"],
    entries: [
      { id: "prio-1", values: ["1 Emergency", "P1", "Tidak"] },
      { id: "prio-2", values: ["2 Critical", "P2", "Tidak"] },
      { id: "prio-3", values: ["3 Normal", "P3", "Ya"] },
      { id: "prio-4", values: ["4 Minor", "P4", "Tidak"] },
      { id: "prio-5", values: ["Technical Query", "Query", "Tidak"] },
    ],
  },
  {
    id: "state",
    label: "State",
    icon: "lucide:git-commit-horizontal",
    description: "Status siklus hidup tiket.",
    columns: ["State", "Kategori", "Keterangan"],
    entries: [
      { id: "st-new", values: ["new", "Open", "Belum pernah di-lock / direspons"] },
      { id: "st-open", values: ["open", "Open", "Sedang ditangani"] },
      { id: "st-pend", values: ["pending reminder", "Pending", "Menunggu hingga Pending Date"] },
      { id: "st-auto", values: ["pending auto close+", "Pending", "Otomatis close saat jatuh tempo"] },
      { id: "st-res", values: ["resolve", "Closed", "Selesai, menunggu konfirmasi"] },
      { id: "st-cls", values: ["closed successful", "Closed", "Tiket ditutup selesai"] },
    ],
  },
  {
    id: "op",
    label: "OP (Order/Project)",
    icon: "lucide:hash",
    description: "Kode Order/Project untuk penugasan dan Daily Report.",
    columns: ["Kode OP", "Customer", "Status"],
    entries: [
      { id: "op-0000", values: ["0000", "Tanpa Assignment (Waiting)", "Aktif"] },
      { id: "op-2242", values: ["2242", "TELKOMSEL", "Aktif"] },
      { id: "op-2984", values: ["2984", "TELKOMSEL", "Aktif"] },
      { id: "op-3136", values: ["3136", "TELKOMSEL", "Aktif"] },
      { id: "op-3142", values: ["3142", "TELKOMSEL", "Aktif"] },
      { id: "op-3188", values: ["3188", "TELKOMSEL", "Aktif"] },
      { id: "op-3195", values: ["3195", "TELKOMSEL", "Aktif"] },
      { id: "op-3221", values: ["3221", "TELKOMSEL", "Aktif"] },
    ],
  },
  {
    id: "site",
    label: "Site",
    icon: "lucide:building-2",
    description: "Daftar lokasi site operasional.",
    columns: ["Site", "OP", "Kota", "Engineer"],
    entries: [
      { id: "site-jkt", values: ["Jakarta — Gedung ITMO", "2242 · TELKOMSEL", "Jakarta", "24"] },
      { id: "site-bdg", values: ["Bandung — DC Cimahi", "2984 · TELKOMSEL", "Bandung", "12"] },
      { id: "site-sby", values: ["Surabaya — DC Rungkut", "3136 · TELKOMSEL", "Surabaya", "9"] },
    ],
  },
  {
    id: "project",
    label: "Project Assignment",
    icon: "lucide:folder-kanban",
    description: "5 kategori Project Assignment yang menjadi kategori jam di analytics.",
    columns: ["Project", "PM", "Periode", "Engineer"],
    entries: [
      { id: "prj-deploy", values: ["Deployment Support", "Rani Anggraini", "1 Agu – 31 Des 2025", "38"] },
      { id: "prj-warranty", values: ["Warranty Support", "Rani Anggraini", "1 Jan – 31 Des 2025", "21"] },
      { id: "prj-maint", values: ["Maintenance Support", "Rani Anggraini", "1 Sep – 30 Nov 2025", "34"] },
      { id: "prj-ms", values: ["Manage Services", "Rani Anggraini", "1 Jan – 31 Des 2025", "28"] },
      { id: "prj-tm", values: ["Time and Material", "Rani Anggraini", "1 Okt – 31 Des 2025", "17"] },
    ],
  },
  {
    id: "job",
    label: "Job Assignment",
    icon: "lucide:briefcase",
    description: "19 kategori Job Assignment beserta label pendek untuk grafik.",
    columns: ["Job Assignment", "Label Pendek", "Status"],
    entries: [
      { id: "job-1", values: ["Waiting for Assignment", "Waiting", "Aktif"] },
      { id: "job-2", values: ["New Site Implementation", "New Site", "Aktif"] },
      { id: "job-3", values: ["New Product Implementation", "NPI", "Aktif"] },
      { id: "job-4", values: ["Software Update", "Sw Update", "Aktif"] },
      { id: "job-5", values: ["Software Upgrade", "Sw Upgrade", "Aktif"] },
      { id: "job-6", values: ["Change Request/New Software Development", "CR / Dev", "Aktif"] },
      { id: "job-7", values: ["Network Monitoring", "Monitoring", "Aktif"] },
      { id: "job-8", values: ["Data Provisioning", "Provisioning", "Aktif"] },
      { id: "job-9", values: ["Re-Engineering/Re-Location", "Re-Eng", "Aktif"] },
      { id: "job-10", values: ["Re-Configuration", "Re-Config", "Aktif"] },
      { id: "job-11", values: ["Expansion", "Expansion", "Aktif"] },
      { id: "job-12", values: ["On Call", "On Call", "Aktif"] },
      { id: "job-13", values: ["PoC", "PoC", "Aktif"] },
      { id: "job-14", values: ["Trial", "Trial", "Aktif"] },
      { id: "job-15", values: ["Training", "Training", "Aktif"] },
      { id: "job-16", values: ["Pre - Onsite Support", "Pre-Onsite", "Aktif"] },
      { id: "job-17", values: ["Onsite Support", "Onsite", "Aktif"] },
      { id: "job-18", values: ["Administratif Support", "Admin", "Aktif"] },
      { id: "job-19", values: ["Reporting Collection", "Reporting", "Aktif"] },
    ],
  },
  {
    id: "assignment",
    label: "Assignment Engineer",
    icon: "lucide:user-check",
    description: "Penugasan engineer per site, project, dan job.",
    columns: ["Engineer", "Site", "Project", "Job", "Periode"],
    entries: [
      { id: "asg-1", values: ["Bram Prasetyo", "Jakarta — Gedung ITMO", "Deployment Support", "New Site Implementation", "1 Agu – 31 Des 2025"] },
      { id: "asg-2", values: ["Nadia Kusuma", "Bandung — DC Cimahi", "Maintenance Support", "Software Update", "1 Sep – 30 Nov 2025"] },
    ],
  },
  {
    id: "holiday",
    label: "Kalender Libur",
    icon: "lucide:calendar-off",
    description: "Libur nasional dan cuti bersama.",
    columns: ["Tanggal", "Nama Libur", "Jenis"],
    entries: [
      { id: "hol-1", values: ["2025-09-05", "Maulid Nabi Muhammad SAW", "Libur Nasional"] },
      { id: "hol-2", values: ["2025-12-25", "Hari Raya Natal", "Libur Nasional"] },
      { id: "hol-3", values: ["2025-12-26", "Cuti Bersama Natal", "Cuti Bersama"] },
    ],
  },
  {
    id: "user",
    label: "User & Role",
    icon: "lucide:users",
    description: "Akun karyawan, role, dan status aktif.",
    columns: ["Nama", "Email", "Role", "Status"],
    entries: [
      { id: "u-rani", values: ["Rani Anggraini", "rani.a@lintascare.id", "Project Manager / Admin", "Aktif"] },
      { id: "u-bram", values: ["Bram Prasetyo", "bram.p@lintascare.id", "Technical Engineer", "Aktif"] },
      { id: "u-sari", values: ["Sari Wulandari", "sari.w@lintascare.id", "Service Desk / Agent", "Aktif"] },
    ],
  },
  {
    id: "template",
    label: "Template Jawaban",
    icon: "lucide:message-square-text",
    description: "Balasan standar dan signature yang dipakai di tiket.",
    columns: ["Nama template", "Queue", "Signature"],
    entries: [
      { id: "tpl-ack", values: ["Konfirmasi tiket diterima", "Storage & SAN", "Rani Anggraini — LintasCare"] },
      { id: "tpl-pending", values: ["Menunggu customer", "Semua queue", "Rani Anggraini — LintasCare"] },
    ],
  },
];

const INITIAL_AUDIT = [
  { id: "au-1", user: "Rani Anggraini", time: "Hari ini 09:14", entity: "SLA · Storage Incident", field: "Resolution", before: "48 jam", after: "36 jam" },
  { id: "au-2", user: "Rani Anggraini", time: "Hari ini 08:52", entity: "Assignment · Bram Prasetyo", field: "Site", before: "Bandung — DC Cimahi", after: "Jakarta — Gedung ITMO" },
];

export default function MasterDataPage() {
  const [categoryId, setCategoryId] = useState("queue");
  const [tab, setTab] = useState<"data" | "audit">("data");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>("q-app");
  const [extra, setExtra] = useState<Record<string, { id: string; values: string[] }[]>>({});
  const [edited, setEdited] = useState<Record<string, string[]>>({});
  const [inactiveIds, setInactiveIds] = useState<string[]>([]);
  const [audit, setAudit] = useState(INITIAL_AUDIT);
  const [composer, setComposer] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState<string | null>(null);
  const [draft, setDraft] = useState<string[]>([]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const category = CATEGORIES.find((c) => c.id === categoryId) ?? CATEGORIES[0];
  const entries = useMemo(() => {
    const base = [
      ...(extra[category.id] ?? []),
      ...category.entries,
    ].map((entry) =>
      edited[entry.id] ? { ...entry, values: edited[entry.id] } : entry,
    );
    const needle = query.trim().toLowerCase();
    return needle
      ? base.filter((e) => e.values.join(" ").toLowerCase().includes(needle))
      : base;
  }, [category, extra, edited, query]);

  const selected = entries.find((e) => e.id === selectedId) ?? null;

  const switchCategory = (id: string) => {
    setCategoryId(id);
    setSelectedId(CATEGORIES.find((c) => c.id === id)?.entries[0]?.id ?? null);
    setQuery("");
    setTab("data");
  };

  const openAdd = () => {
    setEditingEntryId(null);
    setDraft(category.columns.map(() => ""));
    setComposer(true);
  };

  const openEdit = (entry: { id: string; values: string[] }) => {
    setEditingEntryId(entry.id);
    setDraft([...entry.values]);
    setComposer(true);
  };

  const toggleInactive = (entry: { id: string; values: string[] }) => {
    const wasInactive = inactiveIds.includes(entry.id);
    setInactiveIds((curr) =>
      wasInactive ? curr.filter((x) => x !== entry.id) : [...curr, entry.id],
    );
    setAudit((curr) => [
      {
        id: `au-${Date.now()}`,
        user: "Rani Anggraini",
        time: "Baru saja",
        entity: `${category.label} · ${entry.values[0]}`,
        field: "Status",
        before: wasInactive ? "Nonaktif" : "Aktif",
        after: wasInactive ? "Aktif" : "Nonaktif",
      },
      ...curr,
    ]);
    setToast(
      `${category.label} "${entry.values[0]}" ${wasInactive ? "diaktifkan" : "dinonaktifkan (soft delete)"}.`,
    );
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (draft.some((v) => !v.trim())) {
      setToast("Semua kolom wajib diisi.");
      return;
    }
    const vals = draft.map((v) => v.trim());
    if (editingEntryId) {
      const prev = entries.find((x) => x.id === editingEntryId);
      setEdited((curr) => ({ ...curr, [editingEntryId]: vals }));
      setAudit((curr) => [
        {
          id: `au-${Date.now()}`,
          user: "Rani Anggraini",
          time: "Baru saja",
          entity: `${category.label} · ${vals[0]}`,
          field: "Perubahan entri",
          before: prev?.values.join(" · ") ?? "—",
          after: vals.join(" · "),
        },
        ...curr,
      ]);
      setComposer(false);
      setToast(`${category.label} "${vals[0]}" diperbarui.`);
      return;
    }
    const entry = { id: `${category.id}-${Date.now()}`, values: vals };
    setExtra((curr) => ({
      ...curr,
      [category.id]: [entry, ...(curr[category.id] ?? [])],
    }));
    setAudit((curr) => [
      {
        id: `au-${Date.now()}`,
        user: "Rani Anggraini",
        time: "Baru saja",
        entity: `${category.label} · ${vals[0]}`,
        field: "Entri baru",
        before: "—",
        after: vals.join(" · "),
      },
      ...curr,
    ]);
    setSelectedId(entry.id);
    setComposer(false);
    setToast(`${category.label} "${vals[0]}" ditambahkan.`);
  };

  return (
    <main className="flex flex-col gap-4 pb-8">
      <section className="flex flex-wrap items-start justify-between gap-4 pt-2">
        <div>
          <h1 className="m-0 font-medium tracking-[-0.8px] text-[24px] leading-[1.3]">
            Master Data
          </h1>
          <p className="m-0 text-[13px] text-[var(--color-secondary)]">
            Khusus PM/Admin · mendukung tambah, edit, soft delete, dan audit log
          </p>
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge tone="positive" icon="lucide:shield-check">
            Akses PM / Admin
          </StatusBadge>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 text-[13px] text-[var(--color-on-primary)]"
          >
            <LintasCareIcon name="lucide:plus" />
            Tambah {category.label}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[232px_minmax(0,1fr)_280px]">
        <nav aria-label="Kategori master data" className="flex flex-col gap-0.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => switchCategory(c.id)}
              className={`flex h-8 items-center gap-2 rounded-[var(--radius-control)] border px-2.5 text-left text-[13px] ${
                c.id === categoryId && tab === "data"
                  ? "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-[var(--shadow-raised)]"
                  : "border-transparent text-[var(--color-secondary)] hover:bg-[var(--color-surface-muted)]"
              }`}
            >
              <LintasCareIcon name={c.icon} />
              <span className="truncate">{c.label}</span>
              <span className="ml-auto text-[11px] tabular-nums text-[var(--color-text-muted)]">
                {c.entries.length}
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab("audit")}
            className={`mt-2 flex h-8 items-center gap-2 rounded-[var(--radius-control)] border border-dashed px-2.5 text-left text-[13px] ${
              tab === "audit"
                ? "border-[var(--color-primary)] bg-[var(--color-surface)] font-medium text-[var(--color-text)]"
                : "border-[var(--color-border)] text-[var(--color-secondary)]"
            }`}
          >
            <LintasCareIcon name="lucide:history" />
            <span>Audit Log</span>
            <span className="ml-auto text-[11px] tabular-nums text-[var(--color-text-muted)]">
              {audit.length}
            </span>
          </button>
        </nav>

        <div className="min-w-0">
          {tab === "data" ? (
            <PanelFrame
              title={category.label}
              icon={category.icon}
              iconPlacement="start"
              bodyPadding="0"
              tools={
                <div className="w-48">
                  <SearchField
                    label={`Cari ${category.label}`}
                    placeholder="Cari entri..."
                    value={query}
                    onChange={setQuery}
                  />
                </div>
              }
            >
              <p className="m-0 border-b border-[var(--color-divider)] px-3 py-2 text-[12px] text-[var(--color-text-muted)]">
                {category.description}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[13px]">
                  <thead>
                    <tr className="border-b border-[var(--color-divider)] bg-[var(--color-surface-muted)] text-[12px] text-[var(--color-secondary)]">
                      {category.columns.map((col) => (
                        <th key={col} className="px-3 py-2 font-medium whitespace-nowrap">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {entries.map((entry) => {
                      const inactive = inactiveIds.includes(entry.id);
                      return (
                        <tr
                          key={entry.id}
                          onClick={() => setSelectedId(entry.id)}
                          className={`cursor-pointer border-b border-[var(--color-divider)] hover:bg-[var(--color-surface-muted)] ${
                            entry.id === selectedId ? "bg-[var(--color-surface-muted)]" : ""
                          } ${inactive ? "opacity-55 line-through" : ""}`}
                        >
                          {entry.values.map((val, idx) => (
                            <td key={idx} className="px-3 py-2 whitespace-nowrap">
                              {val}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </PanelFrame>
          ) : (
            <PanelFrame title="Audit Log" icon="lucide:history" iconPlacement="start" bodyPadding="0">
              <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1 text-[12px]">
                {audit.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                    <div>
                      <strong className="font-medium">{item.entity}</strong>{" "}
                      <span className="text-[var(--color-text-muted)]">({item.field})</span>
                      <div className="text-[11px] text-[var(--color-text-muted)]">
                        {item.user} · {item.time}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[var(--color-danger-text)] line-through">
                        {item.before}
                      </span>
                      <LintasCareIcon name="lucide:arrow-right" />
                      <span>{item.after}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </PanelFrame>
          )}
        </div>

        <aside>
          <PanelFrame title="Detail Entri" icon="lucide:file-text">
            {selected ? (
              <div className="flex flex-col gap-3 text-[12px]">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="text-[14px] font-medium">
                    {selected.values[0]}
                  </strong>
                  <StatusBadge
                    tone={inactiveIds.includes(selected.id) ? "warning" : "positive"}
                    icon={inactiveIds.includes(selected.id) ? "lucide:archive" : "lucide:check"}
                  >
                    {inactiveIds.includes(selected.id) ? "Nonaktif" : "Aktif"}
                  </StatusBadge>
                </div>
                <dl className="m-0 space-y-1.5">
                  {category.columns.slice(1).map((col, idx) => (
                    <div
                      key={col}
                      className="flex justify-between border-b border-dashed border-[var(--color-border)] pb-1"
                    >
                      <dt className="text-[var(--color-text-muted)]">{col}</dt>
                      <dd className="m-0 text-right">{selected.values[idx + 1] || "—"}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEdit(selected)}
                    className="inline-flex h-7 items-center gap-1 rounded border border-[var(--color-border)] px-2.5 text-[12px]"
                  >
                    <LintasCareIcon name="lucide:pencil" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleInactive(selected)}
                    className="inline-flex h-7 items-center gap-1 rounded border border-[var(--color-border)] px-2.5 text-[12px]"
                  >
                    <LintasCareIcon
                      name={inactiveIds.includes(selected.id) ? "lucide:rotate-ccw" : "lucide:ban"}
                    />
                    {inactiveIds.includes(selected.id) ? "Aktifkan" : "Nonaktifkan"}
                  </button>
                </div>
              </div>
            ) : (
              <p className="m-0 text-[12px] text-[var(--color-text-muted)]">
                Pilih satu entri untuk melihat detail.
              </p>
            )}
          </PanelFrame>
        </aside>
      </div>

      {composer ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setComposer(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-4"
        >
          <form
            onSubmit={submit}
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[460px] flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-float)]"
          >
            <h2 className="m-0 text-[16px] font-medium">
              {editingEntryId ? `Edit ${category.label}` : `Tambah ${category.label}`}
            </h2>
            {category.columns.map((col, idx) => (
              <label key={col} className="flex flex-col gap-1 text-[12px]">
                <span>{col}</span>
                <input
                  value={draft[idx] ?? ""}
                  onChange={(e) =>
                    setDraft((curr) =>
                      curr.map((v, i) => (i === idx ? e.target.value : v)),
                    )
                  }
                  className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                />
              </label>
            ))}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setComposer(false)}
                className="h-8 rounded border border-[var(--color-border)] px-3 text-[12px]"
              >
                Batal
              </button>
              <button
                type="submit"
                className="h-8 rounded bg-[var(--color-primary)] px-3 text-[12px] text-[var(--color-on-primary)]"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      ) : null}

      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-[var(--radius-control)] bg-[var(--color-primary)] px-4 py-2 text-[12px] text-[var(--color-on-primary)] shadow-[var(--shadow-float)]"
        >
          {toast}
        </div>
      ) : null}
    </main>
  );
}
