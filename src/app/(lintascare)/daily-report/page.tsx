"use client";

import { useEffect, useMemo, useState } from "react";
import { LintasCareIcon } from "@/components/lintascare/lintascare-icon";
import { PanelFrame } from "@/components/lintascare/panel-frame";
import { StatusBadge } from "@/components/lintascare/status-badge";

const TODAY = "2025-11-03";
const TARGET_HOURS = 8;

const ASSIGNMENTS = [
  {
    id: "a1",
    op: "2242 · TELKOMSEL",
    site: "Jakarta — Gedung ITMO",
    project: "Deployment Support",
    job: "SPMS Container Platform",
    requestor: "Dimas Prasetyo",
    pm: "Rani Anggraini",
    period: "1 Agu – 31 Des 2025",
    status: "Aktif",
  },
  {
    id: "a2",
    op: "2984 · TELKOMSEL",
    site: "Bandung — DC Cimahi",
    project: "Maintenance Support",
    job: "Hypervisor Patching",
    requestor: "Yusuf Hidayat",
    pm: "Rani Anggraini",
    period: "1 Sep – 30 Nov 2025",
    status: "Aktif",
  },
  {
    id: "a0",
    op: "0000 (Tanpa Assignment)",
    site: "—",
    project: "—",
    job: "Waiting for Assignment",
    requestor: "",
    pm: "—",
    period: "Berlaku umum",
    status: "Aktif",
  },
  {
    id: "a3",
    op: "3136 · TELKOMSEL",
    site: "Surabaya — DC Kebonagung",
    project: "Manage Services",
    job: "Backup Verification",
    requestor: "Ayu Lestari",
    pm: "Rani Anggraini",
    period: "1 Jul – 31 Agu 2025",
    status: "Arsip",
  },
];

const JOB_ASSIGNMENTS = [
  "Waiting for Assignment",
  "New Site Implementation",
  "New Product Implementation",
  "Software Update",
  "Software Upgrade",
  "Change Request/New Software Development",
  "Network Monitoring",
  "Data Provisioning",
  "Re-Engineering/Re-Location",
  "Re-Configuration",
  "Expansion",
  "On Call",
  "PoC",
  "Trial",
  "Training",
  "Pre - Onsite Support",
  "Onsite Support",
  "Administratif Support",
  "Reporting Collection",
];

const ACTIVITY_STATUSES = ["On Progress", "Done", "Pending", "Cancelled"] as const;
const REQUESTORS = ["Dimas Prasetyo", "Yusuf Hidayat", "Ayu Lestari", "Sari Wulandari"];
const TICKET_SUGGESTIONS = ["CARE0004821", "CARE0004819", "CRQ0001479", "RRM0004265"];

interface EvidenceFile {
  id: string;
  name: string;
  size: string;
  url: string;
}

interface ActivityRow {
  id: string;
  activity: string;
  assignmentId: string;
  job: string;
  activityStatus: (typeof ACTIVITY_STATUSES)[number];
  requestor: string;
  hours: string;
  tickets: string[];
  proof: EvidenceFile[];
}

function makeRow(assignmentId = "a1"): ActivityRow {
  const isWaiting = assignmentId === "a0";
  return {
    id: `row-${Math.random().toString(36).slice(2, 9)}`,
    activity: "",
    assignmentId,
    job: isWaiting ? "Waiting for Assignment" : "Network Monitoring",
    activityStatus: "On Progress",
    requestor: isWaiting ? "" : "Dimas Prasetyo",
    hours: "4",
    tickets: [],
    proof: [],
  };
}

const INITIAL_HISTORY = [
  { date: "2025-10-31", site: "Jakarta — Gedung ITMO", requestor: "Dimas Prasetyo", issue: false, hours: 8, status: "Terisi" },
  { date: "2025-10-30", site: "Bandung — DC Cimahi", requestor: "Yusuf Hidayat", issue: true, hours: 7.5, status: "Terisi" },
  { date: "2025-10-29", site: "Jakarta — Gedung ITMO", requestor: "—", issue: false, hours: 0, status: "Belum lapor" },
  { date: "2025-10-28", site: "Jakarta — Gedung ITMO", requestor: "Ayu Lestari", issue: false, hours: 8, status: "Terisi" },
];

export default function DailyReportPage() {
  const [tab, setTab] = useState<"history" | "form" | "assignments">("form");
  const [reportDate, setReportDate] = useState(TODAY);
  const [assignmentId, setAssignmentId] = useState("a1");
  const [hasIssue, setHasIssue] = useState<"No" | "Yes">("No");
  const [issueDesc, setIssueDesc] = useState("");
  const [summary, setSummary] = useState("");
  const [rows, setRows] = useState<ActivityRow[]>(() => [makeRow("a1")]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [history, setHistory] = useState(INITIAL_HISTORY);
  const [lightbox, setLightbox] = useState<EvidenceFile | null>(null);
  const [multiOpen, setMultiOpen] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const activeAssignment =
    ASSIGNMENTS.find((a) => a.id === assignmentId) ?? ASSIGNMENTS[0];
  const totalHours = useMemo(
    () => rows.reduce((sum, r) => sum + (Number(r.hours) || 0), 0),
    [rows],
  );
  const belowTarget = totalHours < TARGET_HOURS;

  const updateRow = (id: string, patch: Partial<ActivityRow>) => {
    setRows((curr) => curr.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const handleFiles = (rowId: string, fileList: FileList | null) => {
    if (!fileList) return;
    const added: EvidenceFile[] = Array.from(fileList)
      .slice(0, 5)
      .map((f) => ({
        id: `ev-${Date.now()}-${f.name}`,
        name: f.name,
        size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
        url: URL.createObjectURL(f),
      }));
    setRows((curr) =>
      curr.map((r) =>
        r.id === rowId
          ? { ...r, proof: [...r.proof, ...added].slice(0, 5) }
          : r,
      ),
    );
  };

  const copyYesterday = () => {
    setRows([
      {
        ...makeRow("a1"),
        activity: "Validasi ulang LUN 3 setelah pembersihan snapshot",
        job: "Network Monitoring",
        activityStatus: "On Progress",
        requestor: "Dimas Prasetyo",
        hours: "4",
        tickets: ["CARE0004821"],
      },
    ]);
    setToast("Baris On Progress dari laporan sebelumnya disalin.");
  };

  const submitForm = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (hasIssue === "Yes" && !issueDesc.trim()) {
      next.issueDesc = "Deskripsi kendala wajib diisi saat Any Technical Issue = Yes.";
    }
    rows.forEach((r) => {
      if (!r.activity.trim()) next[`act-${r.id}`] = "Uraian aktivitas wajib diisi.";
      if (r.job !== "Waiting for Assignment" && !r.requestor.trim()) {
        next[`req-${r.id}`] = "Requestor wajib diisi.";
      }
      const h = Number(r.hours);
      if (!r.hours || Number.isNaN(h) || h <= 0 || h > 24) {
        next[`hrs-${r.id}`] = "Jam harus > 0 dan maksimal 24.";
      }
    });
    if (totalHours > 24) next.total = "Total jam per hari maksimal 24 jam.";
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setToast("Periksa isian yang ditandai merah.");
      return;
    }

    setHistory((curr) => [
      {
        date: reportDate,
        site: activeAssignment.site,
        requestor: rows[0]?.requestor || "—",
        issue: hasIssue === "Yes",
        hours: totalHours,
        status: "Terisi",
      },
      ...curr.filter((h) => h.date !== reportDate),
    ]);
    setToast(`Laporan tanggal ${reportDate} tersimpan (${totalHours} jam).`);
  };

  return (
    <main className="flex flex-col gap-4 pb-8">
      <section className="flex flex-wrap items-center justify-between gap-4 pt-2">
        <div>
          <h1 className="m-0 font-medium tracking-[-0.8px] text-[24px] leading-[1.3]">
            Daily Report
          </h1>
          <p className="m-0 text-[13px] text-[var(--color-secondary)]">
            Pelaporan harian engineer · batas edit pemilik laporan H+7
          </p>
        </div>
        <StatusBadge tone="positive" icon="lucide:circle-check">
          Batas edit H+7 aktif
        </StatusBadge>
      </section>

      {/* Missed Days Banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--color-warning)] bg-[var(--color-surface-muted)] px-3 py-2 text-[12px]">
        <div className="flex items-center gap-2">
          <LintasCareIcon
            name="lucide:triangle-alert"
            className="text-[var(--color-warning)]"
          />
          <span>
            Ada <strong>1 hari kerja</strong> yang belum dilaporkan (2025-10-29).
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            setReportDate("2025-10-29");
            setTab("form");
          }}
          className="h-7 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12px]"
        >
          Isi 2025-10-29
        </button>
      </div>

      {/* Tabs */}
      <div role="tablist" className="flex gap-4 border-b border-[var(--color-border)]">
        {(
          [
            ["history", "Laporan Saya"],
            ["form", "Isi / Edit Laporan"],
            ["assignments", "Assignment Saya"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`border-b-2 pb-2 text-[13px] ${
              tab === id
                ? "border-[var(--color-primary)] font-medium text-[var(--color-text)]"
                : "border-transparent text-[var(--color-secondary)]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "history" ? (
        <PanelFrame title="Riwayat Laporan Saya" icon="lucide:calendar-check" iconPlacement="start" bodyPadding="0">
          <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1 text-[13px]">
            {history.map((h) => (
              <li
                key={h.date}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 hover:bg-[var(--color-surface-muted)]"
              >
                <div>
                  <strong className="font-medium">{h.date}</strong>
                  <span className="ml-2 text-[12px] text-[var(--color-text-muted)]">
                    {h.site} · Requestor: {h.requestor}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge
                    tone={
                      h.status === "Belum lapor"
                        ? "danger"
                        : h.issue
                          ? "warning"
                          : "positive"
                    }
                    icon={
                      h.status === "Belum lapor"
                        ? "lucide:circle-dashed"
                        : "lucide:circle-check"
                    }
                  >
                    {h.status}
                  </StatusBadge>
                  <span className="w-12 text-right tabular-nums text-[12px]">
                    {h.hours} j
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setReportDate(h.date);
                      setTab("form");
                    }}
                    className="h-7 rounded border border-[var(--color-border)] px-2 text-[12px]"
                  >
                    {h.status === "Belum lapor" ? "Isi" : "Edit"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </PanelFrame>
      ) : null}

      {tab === "form" ? (
        <PanelFrame title="Form Laporan Harian" icon="lucide:clipboard-pen-line" iconPlacement="start">
          <form onSubmit={submitForm} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-2 border-b border-dashed border-[var(--color-border)] pb-3">
              <button
                type="button"
                onClick={copyYesterday}
                className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
              >
                <LintasCareIcon name="lucide:copy-check" />
                Salin dari kemarin
              </button>
              <button
                type="button"
                onClick={() => setMultiOpen(true)}
                className="inline-flex h-7 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
              >
                <LintasCareIcon name="lucide:calendar-plus" />
                Lapor beberapa hari
              </button>
            </div>

            {/* Header Laporan */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 text-[12px]">
              <label className="flex flex-col gap-1">
                <span>Report Date *</span>
                <input
                  type="date"
                  value={reportDate}
                  onChange={(e) => setReportDate(e.target.value)}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span>Assignment</span>
                <select
                  value={assignmentId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setAssignmentId(nextId);
                    setRows((curr) =>
                      curr.map((r) => ({
                        ...r,
                        assignmentId: nextId,
                        job: nextId === "a0" ? "Waiting for Assignment" : r.job,
                      })),
                    );
                  }}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  {ASSIGNMENTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.job} ({a.op})
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span>OP</span>
                <input
                  readOnly
                  value={activeAssignment.op}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2 text-[var(--color-secondary)]"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span>Any Technical Issue</span>
                <select
                  value={hasIssue}
                  onChange={(e) => setHasIssue(e.target.value as "No" | "Yes")}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </label>
            </div>

            <div className="rounded-[var(--radius-control)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-1.5 text-[12px] text-[var(--color-text-muted)]">
              Site: <strong className="text-[var(--color-text)]">{activeAssignment.site}</strong> · Project:{" "}
              <strong className="text-[var(--color-text)]">{activeAssignment.project}</strong> · PM{" "}
              {activeAssignment.pm}
            </div>

            {hasIssue === "Yes" ? (
              <label className="flex flex-col gap-1 text-[12px]">
                <span>Deskripsi Kendala *</span>
                <textarea
                  rows={2}
                  value={issueDesc}
                  onChange={(e) => setIssueDesc(e.target.value)}
                  placeholder="Jelaskan kendala teknis yang terjadi..."
                  className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
                />
                {errors.issueDesc ? (
                  <span className="text-[var(--color-danger-text)]">
                    {errors.issueDesc}
                  </span>
                ) : null}
              </label>
            ) : null}

            <label className="flex flex-col gap-1 text-[12px]">
              <span>Report Summary</span>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Ringkasan aktivitas harian secara keseluruhan"
                className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
              />
            </label>

            {/* Activity Rows */}
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-[13px] font-medium">
                Baris Aktivitas ({rows.length})
              </h3>
              <button
                type="button"
                onClick={() => setRows((curr) => [...curr, makeRow(assignmentId)])}
                className="inline-flex h-7 items-center gap-1 rounded border border-[var(--color-border)] px-2.5 text-[12px]"
              >
                <LintasCareIcon name="lucide:plus" />
                Tambah baris
              </button>
            </div>

            {rows.map((row, idx) => (
              <fieldset
                key={row.id}
                className="flex flex-col gap-2.5 rounded-[var(--radius-card)] border border-[var(--color-border)] p-3 text-[12px]"
              >
                <div className="flex items-center justify-between">
                  <legend className="font-medium text-[var(--color-secondary)]">
                    Aktivitas #{idx + 1}
                  </legend>
                  <button
                    type="button"
                    disabled={rows.length === 1}
                    onClick={() =>
                      setRows((curr) => curr.filter((r) => r.id !== row.id))
                    }
                    className="rounded border border-[var(--color-border)] p-1 text-[var(--color-secondary)] disabled:opacity-40"
                    aria-label="Hapus baris"
                  >
                    <LintasCareIcon name="lucide:trash-2" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_90px]">
                  <label className="flex flex-col gap-1">
                    <span>Uraian Aktivitas *</span>
                    <input
                      value={row.activity}
                      onChange={(e) =>
                        updateRow(row.id, { activity: e.target.value })
                      }
                      placeholder="Tindakan yang dikerjakan..."
                      className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    />
                    {errors[`act-${row.id}`] ? (
                      <span className="text-[var(--color-danger-text)]">
                        {errors[`act-${row.id}`]}
                      </span>
                    ) : null}
                  </label>

                  <label className="flex flex-col gap-1">
                    <span>Job Assignment *</span>
                    <select
                      value={row.job}
                      onChange={(e) =>
                        updateRow(row.id, { job: e.target.value })
                      }
                      className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    >
                      {JOB_ASSIGNMENTS.map((j) => (
                        <option key={j} value={j}>
                          {j}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span>Jam *</span>
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      max="24"
                      value={row.hours}
                      onChange={(e) =>
                        updateRow(row.id, { hours: e.target.value })
                      }
                      className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2 tabular-nums"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <label className="flex flex-col gap-1">
                    <span>
                      Requestor {row.job !== "Waiting for Assignment" ? "*" : "(Opsional)"}
                    </span>
                    <input
                      list={`req-list-${row.id}`}
                      value={row.requestor}
                      onChange={(e) =>
                        updateRow(row.id, { requestor: e.target.value })
                      }
                      placeholder="Nama peminta pekerjaan"
                      className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    />
                    <datalist id={`req-list-${row.id}`}>
                      {REQUESTORS.map((name) => (
                        <option key={name} value={name} />
                      ))}
                    </datalist>
                    {errors[`req-${row.id}`] ? (
                      <span className="text-[var(--color-danger-text)]">
                        {errors[`req-${row.id}`]}
                      </span>
                    ) : null}
                  </label>

                  <label className="flex flex-col gap-1">
                    <span>Activity Status *</span>
                    <select
                      value={row.activityStatus}
                      onChange={(e) =>
                        updateRow(row.id, {
                          activityStatus: e.target
                            .value as ActivityRow["activityStatus"],
                        })
                      }
                      className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    >
                      {ACTIVITY_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex flex-col gap-1">
                    <span>Trouble Ticket (CARE)</span>
                    <div className="flex flex-wrap gap-1">
                      {TICKET_SUGGESTIONS.map((code) => {
                        const active = row.tickets.includes(code);
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() =>
                              updateRow(row.id, {
                                tickets: active
                                  ? row.tickets.filter((c) => c !== code)
                                  : [...row.tickets, code],
                              })
                            }
                            className={`h-7 rounded-full border px-2 text-[11px] font-mono ${
                              active
                                ? "border-[var(--color-primary)] bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                                : "border-[var(--color-border)] bg-[var(--color-surface)]"
                            }`}
                          >
                            {code}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Evidence Upload */}
                <div>
                  <span className="mb-1 block text-[var(--color-secondary)]">
                    Evidence (PNG/JPG/WEBP, maks 5 file)
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded border border-dashed border-[var(--color-border)] bg-[var(--color-surface-muted)] px-2.5 text-[12px]">
                      <LintasCareIcon name="lucide:upload" />
                      Upload screenshot
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        multiple
                        className="sr-only"
                        onChange={(e) => handleFiles(row.id, e.target.files)}
                      />
                    </label>
                    {row.proof.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => setLightbox(ev)}
                        className="inline-flex items-center gap-1.5 rounded border border-[var(--color-border)] px-2 py-0.5 text-[11px]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ev.url}
                          alt={ev.name}
                          className="h-5 w-7 rounded object-cover"
                        />
                        {ev.name}
                      </button>
                    ))}
                  </div>
                </div>
              </fieldset>
            ))}

            {/* Footer Total Jam */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-inner)] border border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 py-2.5">
              <div>
                <span className="text-[12px] text-[var(--color-secondary)]">
                  Total jam hari ini:{" "}
                  <strong className="text-[16px] text-[var(--color-text)] tabular-nums">
                    {totalHours}
                  </strong>{" "}
                  / {TARGET_HOURS} jam
                </span>
                {belowTarget ? (
                  <p className="m-0 text-[11px] text-[var(--color-warning-text)]">
                    Peringatan: total jam masih di bawah jam kerja normal (8 jam).
                  </p>
                ) : null}
                {errors.total ? (
                  <p className="m-0 text-[11px] text-[var(--color-danger-text)]">
                    {errors.total}
                  </p>
                ) : null}
              </div>

              <button
                type="submit"
                className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] px-4 text-[13px] text-[var(--color-on-primary)]"
              >
                <LintasCareIcon name="lucide:save" />
                Simpan Laporan
              </button>
            </div>
          </form>
        </PanelFrame>
      ) : null}

      {tab === "assignments" ? (
        <PanelFrame title="Assignment Saya" icon="lucide:briefcase-business" iconPlacement="start" bodyPadding="0">
          <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1 text-[13px]">
            {ASSIGNMENTS.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
              >
                <div>
                  <strong className="font-medium">{a.job}</strong>
                  <p className="m-0 text-[12px] text-[var(--color-text-muted)]">
                    OP {a.op} · {a.site} · {a.project} · PM {a.pm} ({a.period})
                  </p>
                </div>
                <StatusBadge
                  tone={a.status === "Aktif" ? "positive" : "caution"}
                  icon={a.status === "Aktif" ? "lucide:circle-check" : "lucide:archive"}
                >
                  {a.status}
                </StatusBadge>
              </li>
            ))}
          </ul>
        </PanelFrame>
      ) : null}

      {multiOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setMultiOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-float)]"
          >
            <h2 className="mt-0 mb-2 text-[16px] font-medium">
              Lapor Beberapa Hari
            </h2>
            <p className="m-0 mb-3 text-[12px] text-[var(--color-text-muted)]">
              Salin aktivitas saat ini ke hari kerja yang terlewat (2025-10-29).
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMultiOpen(false)}
                className="h-8 rounded border border-[var(--color-border)] px-3 text-[12px]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  setMultiOpen(false);
                  setToast("Laporan untuk 2025-10-29 disalin.");
                }}
                className="h-8 rounded bg-[var(--color-primary)] px-3 text-[12px] text-[var(--color-on-primary)]"
              >
                Terapkan
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {lightbox ? (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-[640px] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="mb-2 flex items-center justify-between">
              <strong className="text-[13px]">{lightbox.name}</strong>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="rounded border border-[var(--color-border)] p-1"
              >
                <LintasCareIcon name="lucide:x" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={lightbox.url}
              alt={lightbox.name}
              className="max-h-[70vh] w-full rounded"
            />
          </div>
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
