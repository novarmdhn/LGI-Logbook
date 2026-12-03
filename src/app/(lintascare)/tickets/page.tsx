"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LintasCareIcon } from "@/components/lintascare/lintascare-icon";
import { PanelFrame } from "@/components/lintascare/panel-frame";
import { SearchField } from "@/components/lintascare/search-field";
import { StatusBadge, type BadgeTone } from "@/components/lintascare/status-badge";

interface Article {
  id: string;
  sender: "customer" | "agent" | "internal";
  author: string;
  time: string;
  body: string;
}

interface TicketItem {
  id: string;
  subject: string;
  queueId: string;
  queue: string;
  type: string;
  priority: string;
  priorityTone: BadgeTone;
  state: string;
  owner: string;
  responsible: string;
  customerId: string;
  product: string;
  site: string;
  age: string;
  ageHours: number;
  lockedBy: string | null;
  slaLeft: string;
  articles: Article[];
  activity: { time: string; actor: string; change: string }[];
  linked: string[];
}

const QUEUES = [
  { id: "all", label: "Semua Queue", count: 70 },
  { id: "app", label: "Application & Container", count: 4 },
  { id: "backup", label: "Backup Management", count: 0 },
  { id: "spms", label: "ITMO-SPMS", count: 6 },
  { id: "os", label: "OS & Hypervisor", count: 3 },
  { id: "storage", label: "Storage & SAN", count: 56 },
  { id: "x86", label: "x86 Server & Appliance", count: 1 },
];

const TICKET_TYPES = [
  "Incident Response",
  "CR (Change Request)",
  "SRSM",
  "FLM",
  "MS",
  "Preventive Maintenance",
  "On-Site Support",
  "Pre Onsite Support",
  "Provisioning",
  "NPI",
  "Test & Commissioning",
  "Cyber Hunt",
  "Threat Analysis",
  "SPMS",
  "WM",
  "Consumable Spare",
  "Product Update / Upgrade",
  "O&M Assistance",
  "Additional Support",
  "Time & Materials",
  "Others",
];

const AGENTS = [
  { name: "Rani Anggraini", ooo: false },
  { name: "Bram Prasetyo", ooo: false },
  { name: "Nadia Kusuma", ooo: false },
  { name: "Sari Wulandari", ooo: false },
  { name: "Dimas Pratama", ooo: true },
];

const INITIAL_LIST: TicketItem[] = [
  {
    id: "CARE0004821",
    subject: "Pod spms-api gagal mounting LUN 3 pada cluster prod",
    queueId: "storage",
    queue: "Storage & SAN",
    type: "Incident Response",
    priority: "1 Emergency",
    priorityTone: "danger",
    state: "new",
    owner: "Belum diambil",
    responsible: "—",
    customerId: "TSEL-ITMO",
    product: "Huawei OceanStor",
    site: "Jakarta — Gedung ITMO",
    age: "2 jam lalu",
    ageHours: 2,
    lockedBy: null,
    slaLeft: "Lewat 45 menit",
    linked: ["CRQ0001479"],
    articles: [
      {
        id: "art-1",
        sender: "customer",
        author: "noc@telkomsel.co.id",
        time: "2 jam lalu",
        body: "Mohon pengecekan pod spms-api tidak bisa mount LUN 3 setelah maintenance switch SAN.",
      },
    ],
    activity: [
      { time: "2 jam lalu", actor: "System", change: "Tiket dibuat via Email Inbound" },
    ],
  },
  {
    id: "CARE0004819",
    subject: "Node worker-04 mengalami high memory pressure",
    queueId: "app",
    queue: "Application & Container",
    type: "Incident Response",
    priority: "2 Critical",
    priorityTone: "warning",
    state: "open",
    owner: "Rani Anggraini",
    responsible: "Bram Prasetyo",
    customerId: "TSEL-ITMO",
    product: "OpenShift Container",
    site: "Jakarta — Gedung ITMO",
    age: "4 jam lalu",
    ageHours: 4,
    lockedBy: "Rani Anggraini",
    slaLeft: "Jatuh tempo 1 jam lagi",
    linked: [],
    articles: [
      {
        id: "art-1",
        sender: "customer",
        author: "infra@telkomsel.co.id",
        time: "4 jam lalu",
        body: "Alert memory usage > 92% di worker-04.",
      },
      {
        id: "art-2",
        sender: "internal",
        author: "Rani Anggraini",
        time: "3 jam lalu",
        body: "Sudah dicek top pod memory, sedang koordinasi restart deployment.",
      },
      {
        id: "art-3",
        sender: "agent",
        author: "Rani Anggraini",
        time: "2 jam lalu",
        body: "Kami sedang melakukan analisis pod yang memakan memori berlebih.",
      },
    ],
    activity: [
      { time: "4 jam lalu", actor: "System", change: "State: new → open" },
      { time: "3 jam lalu", actor: "Rani Anggraini", change: "Owner diset ke Rani Anggraini" },
    ],
  },
  {
    id: "CRQ0001479",
    subject: "Implementasi patching hypervisor cluster A Jakarta",
    queueId: "os",
    queue: "OS & Hypervisor",
    type: "CR (Change Request)",
    priority: "3 Normal",
    priorityTone: "info",
    state: "pending reminder",
    owner: "Nadia Kusuma",
    responsible: "Nadia Kusuma",
    customerId: "TSEL-DC",
    product: "VMware ESXi 8",
    site: "Jakarta — Gedung ITMO",
    age: "1 hari lalu",
    ageHours: 24,
    lockedBy: "Nadia Kusuma",
    slaLeft: "Jatuh tempo 3 jam lagi",
    linked: ["CARE0004821"],
    articles: [
      {
        id: "art-1",
        sender: "agent",
        author: "Nadia Kusuma",
        time: "1 hari lalu",
        body: "CRQ dijadwalkan malam ini pukul 22:00 WIB.",
      },
    ],
    activity: [
      { time: "1 hari lalu", actor: "Nadia Kusuma", change: "State: open → pending reminder" },
    ],
  },
  {
    id: "RRM0004265",
    subject: "Verifikasi restore job backup harian & validasi tape",
    queueId: "spms",
    queue: "ITMO-SPMS",
    type: "Preventive Maintenance",
    priority: "4 Minor",
    priorityTone: "caution",
    state: "open",
    owner: "Bram Prasetyo",
    responsible: "Rani Anggraini",
    customerId: "TSEL-SPMS",
    product: "Veritas NetBackup",
    site: "Bandung — DC Cimahi",
    age: "3 hari lalu",
    ageHours: 72,
    lockedBy: null,
    slaLeft: "Sisa 2 hari",
    linked: [],
    articles: [
      {
        id: "art-1",
        sender: "customer",
        author: "ops@telkomsel.co.id",
        time: "3 hari lalu",
        body: "Mohon lampirkan hasil restore test mingguan.",
      },
    ],
    activity: [
      { time: "3 hari lalu", actor: "System", change: "Tiket dibuat" },
    ],
  },
];

export default function TicketsPage() {
  const [tickets, setTickets] = useState<TicketItem[]>(INITIAL_LIST);
  const [queueFilter, setQueueFilter] = useState("all");
  const [density, setDensity] = useState<"Comfortable" | "Compact">("Comfortable");
  const [query, setQuery] = useState("");
  const [advOpen, setAdvOpen] = useState(false);
  const [advType, setAdvType] = useState("");
  const [advState, setAdvState] = useState("");
  const [sortBy, setSortBy] = useState<"id" | "ageHours" | "state" | "queue" | "owner">("ageHours");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(INITIAL_LIST[0].id);
  const [zoomId, setZoomId] = useState<string | null>(null);
  const [zoomTab, setZoomTab] = useState<"percakapan" | "activity">("percakapan");
  const [composerMode, setComposerMode] = useState<"customer" | "internal">("customer");
  const [replyText, setReplyText] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [createMode, setCreateMode] = useState<"Inbound" | "Outbound">("Inbound");
  const [createAnother, setCreateAnother] = useState(false);
  const [newForm, setNewForm] = useState({
    type: "Incident Response",
    customer: "TSEL-ITMO",
    subject: "",
    body: "",
    queue: "Storage & SAN",
    priority: "3 Normal",
    owner: "Rani Anggraini",
    state: "new",
    markDone: false,
    product: "",
    site: "Jakarta — Gedung ITMO",
  });
  const [savedViews] = useState([
    { label: "CRQ minggu ini", queue: "os" },
    { label: "Storage & SAN terbuka", queue: "storage" },
  ]);
  const [toast, setToast] = useState("");
  const seqRef = useRef(4830);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tickets
      .filter((t) => {
        if (queueFilter !== "all" && t.queueId !== queueFilter) return false;
        if (advType && t.type !== advType) return false;
        if (advState && t.state !== advState) return false;
        if (!needle) return true;
        return `${t.id} ${t.subject} ${t.queue} ${t.customerId} ${t.owner}`
          .toLowerCase()
          .includes(needle);
      })
      .sort((a, b) => {
        const av = a[sortBy];
        const bv = b[sortBy];
        const cmp = av < bv ? -1 : av > bv ? 1 : 0;
        return sortDir === "asc" ? cmp : -cmp;
      });
  }, [tickets, queueFilter, advType, advState, query, sortBy, sortDir]);

  const previewTicket = tickets.find((t) => t.id === previewId) ?? null;
  const zoomTicket = tickets.find((t) => t.id === zoomId) ?? null;

  const toggleSort = (col: typeof sortBy) => {
    if (sortBy === col) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(col);
      setSortDir("asc");
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((curr) =>
      curr.includes(id) ? curr.filter((x) => x !== id) : [...curr, id],
    );
  };

  const bulkAction = (label: string) => {
    setToast(`${label} diterapkan pada ${selectedIds.length} tiket.`);
    setSelectedIds([]);
  };

  const patchTicket = (id: string, changes: Partial<TicketItem>) => {
    setTickets((curr) =>
      curr.map((t) => (t.id === id ? { ...t, ...changes } : t)),
    );
  };

  const sendReply = (mode: "send" | "pending" | "close") => {
    if (!zoomTicket || !replyText.trim()) return;
    const nextState =
      mode === "pending"
        ? "pending reminder"
        : mode === "close"
          ? "closed successful"
          : zoomTicket.state === "new"
            ? "open"
            : zoomTicket.state;

    const newArticle: Article = {
      id: `art-${zoomTicket.articles.length + 1}`,
      sender: composerMode === "customer" ? "agent" : "internal",
      author: "Rani Anggraini",
      time: "Baru saja",
      body: replyText.trim(),
    };

    patchTicket(zoomTicket.id, {
      state: nextState,
      lockedBy: "Rani Anggraini",
      articles: [...zoomTicket.articles, newArticle],
      activity: [
        {
          time: "Baru saja",
          actor: "Rani Anggraini",
          change:
            composerMode === "customer"
              ? `Balasan dikirim (${nextState})`
              : "Catatan internal ditambahkan",
        },
        ...zoomTicket.activity,
      ],
    });
    setReplyText("");
    setToast(
      mode === "pending"
        ? "Balasan terkirim, tiket dipindah ke pending reminder."
        : mode === "close"
          ? "Balasan terkirim dan tiket ditutup."
          : "Pesan terkirim.",
    );
  };

  const createTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.subject.trim()) {
      setToast("Subject wajib diisi.");
      return;
    }
    seqRef.current += 1;
    const id = `CARE000${seqRef.current}`;
    const item: TicketItem = {
      id,
      subject: newForm.subject.trim(),
      queueId: "storage",
      queue: newForm.queue,
      type: newForm.type,
      priority: newForm.priority,
      priorityTone: newForm.priority.startsWith("1")
        ? "danger"
        : newForm.priority.startsWith("2")
          ? "warning"
          : "info",
      state: newForm.markDone ? "closed successful" : newForm.state,
      owner: newForm.owner,
      responsible: newForm.owner,
      customerId: newForm.customer,
      product: newForm.product || "—",
      site: newForm.site,
      age: "Baru saja",
      ageHours: 0,
      lockedBy: newForm.owner,
      slaLeft: "Sisa 24 jam",
      linked: [],
      articles: [
        {
          id: "art-1",
          sender: createMode === "Inbound" ? "customer" : "agent",
          author:
            createMode === "Inbound" ? newForm.customer : newForm.owner,
          time: "Baru saja",
          body: newForm.body || newForm.subject,
        },
      ],
      activity: [
        {
          time: "Baru saja",
          actor: "Rani Anggraini",
          change: `Tiket dibuat (${createMode})`,
        },
      ],
    };
    setTickets((curr) => [item, ...curr]);
    setToast(`Tiket ${id} berhasil dibuat.`);
    if (createAnother) {
      setNewForm((f) => ({ ...f, subject: "", body: "" }));
    } else {
      setCreateOpen(false);
      setZoomId(id);
    }
  };

  return (
    <main className="flex flex-col gap-4 pb-8">
      <section className="flex flex-wrap items-start justify-between gap-4 pt-2">
        <div className="min-w-0">
          <h1 className="m-0 font-medium tracking-[-0.8px] text-[24px] leading-[1.3]">
            Tiket
          </h1>
          <p className="m-0 text-[13px] text-[var(--color-secondary)]">
            QueueView, pencarian, bulk action, pembuatan tiket, dan TicketZoom
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-0.5">
            {(["Comfortable", "Compact"] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDensity(d)}
                className={`h-7 rounded-[6px] px-2.5 text-[12px] ${
                  density === d
                    ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                    : "text-[var(--color-secondary)]"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 text-[13px] text-[var(--color-on-primary)]"
          >
            <LintasCareIcon name="lucide:plus" />
            Buat Tiket
          </button>
        </div>
      </section>

      {selectedIds.length > 0 ? (
        <div className="sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-primary)] bg-[var(--color-surface)] px-3 py-2 shadow-[var(--shadow-float)]">
          <span className="text-[12px] font-medium">
            {selectedIds.length} tiket terpilih
          </span>
          <button
            type="button"
            onClick={() => bulkAction("Bulk Move Queue")}
            className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
          >
            Move Queue
          </button>
          <button
            type="button"
            onClick={() => bulkAction("Bulk Change State")}
            className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
          >
            Change State
          </button>
          <button
            type="button"
            onClick={() => bulkAction("Bulk Lock/Unlock")}
            className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
          >
            Lock / Unlock
          </button>
          <button
            type="button"
            onClick={() => bulkAction("Bulk Merge")}
            className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] hover:bg-[var(--color-surface-muted)]"
          >
            Merge
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds([])}
            className="ml-auto text-[12px] text-[var(--color-text-muted)]"
          >
            Batal
          </button>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[220px_minmax(0,1fr)_300px]">
        {/* Left Queue Tree & Saved Views */}
        <aside className="flex flex-col gap-3">
          <PanelFrame title="Queue Tree" icon="lucide:layers" bodyPadding="6px">
            <ul className="m-0 list-none space-y-0.5 p-0">
              {QUEUES.map((q) => (
                <li key={q.id}>
                  <button
                    type="button"
                    onClick={() => setQueueFilter(q.id)}
                    className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-[12px] ${
                      queueFilter === q.id
                        ? "bg-[var(--color-surface-muted)] font-medium text-[var(--color-text)]"
                        : "text-[var(--color-secondary)] hover:bg-[var(--color-surface-muted)]"
                    }`}
                  >
                    <span className="truncate">{q.label}</span>
                    <span className="ml-2 text-[11px] tabular-nums text-[var(--color-text-muted)]">
                      {q.count}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </PanelFrame>

          <PanelFrame
            title="Saved Views"
            icon="lucide:bookmark"
            bodyPadding="6px"
          >
            <ul className="m-0 list-none space-y-0.5 p-0">
              {savedViews.map((v) => (
                <li key={v.label}>
                  <button
                    type="button"
                    onClick={() => setQueueFilter(v.queue)}
                    className="flex w-full items-center gap-1.5 rounded-md px-2.5 py-1.5 text-left text-[12px] text-[var(--color-secondary)] hover:bg-[var(--color-surface-muted)]"
                  >
                    <LintasCareIcon name="lucide:filter" />
                    <span className="truncate">{v.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </PanelFrame>
        </aside>

        {/* Center Ticket Table */}
        <div className="min-w-0">
          <PanelFrame
            title="Daftar Tiket"
            icon="lucide:ticket"
            iconPlacement="start"
            bodyPadding="0"
            tools={
              <div className="flex flex-wrap items-center gap-2">
                <div className="w-48">
                  <SearchField
                    label="Quick search tiket"
                    placeholder="Nomor CARE / CRQ..."
                    value={query}
                    onChange={setQuery}
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setAdvOpen((v) => !v)}
                  className="inline-flex h-8 items-center gap-1 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-[12px]"
                >
                  <LintasCareIcon name="lucide:sliders-horizontal" />
                  Filter
                </button>
              </div>
            }
          >
            {advOpen ? (
              <div className="flex flex-wrap gap-2 border-b border-[var(--color-divider)] bg-[var(--color-surface-muted)] p-2.5 text-[12px]">
                <select
                  aria-label="Filter Type"
                  value={advType}
                  onChange={(e) => setAdvType(e.target.value)}
                  className="h-7 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  <option value="">Semua Type</option>
                  {TICKET_TYPES.map((tp) => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Filter State"
                  value={advState}
                  onChange={(e) => setAdvState(e.target.value)}
                  className="h-7 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  <option value="">Semua State</option>
                  <option value="new">new</option>
                  <option value="open">open</option>
                  <option value="pending reminder">pending reminder</option>
                  <option value="closed successful">closed successful</option>
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setAdvType("");
                    setAdvState("");
                    setQuery("");
                  }}
                  className="h-7 rounded border border-[var(--color-border)] px-2 text-[12px]"
                >
                  Reset
                </button>
              </div>
            ) : null}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-[12px]">
                <thead>
                  <tr className="border-b border-[var(--color-divider)] bg-[var(--color-surface-muted)] text-[var(--color-secondary)]">
                    <th className="w-8 px-2.5 py-2">
                      <span className="sr-only">Pilih</span>
                    </th>
                    <th className="px-2 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("id")}
                        className="font-medium hover:underline"
                      >
                        Ticket#
                      </button>
                    </th>
                    <th className="px-2 py-2 font-medium">Subject</th>
                    <th className="px-2 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("state")}
                        className="font-medium hover:underline"
                      >
                        State
                      </button>
                    </th>
                    <th className="px-2 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("queue")}
                        className="font-medium hover:underline"
                      >
                        Queue
                      </button>
                    </th>
                    <th className="px-2 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("owner")}
                        className="font-medium hover:underline"
                      >
                        Owner
                      </button>
                    </th>
                    <th className="px-2 py-2 font-medium">
                      <button
                        type="button"
                        onClick={() => toggleSort("ageHours")}
                        className="font-medium hover:underline"
                      >
                        Age
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setPreviewId(t.id)}
                      className={`cursor-pointer border-b border-[var(--color-divider)] hover:bg-[var(--color-surface-muted)] ${
                        previewId === t.id ? "bg-[var(--color-surface-muted)]" : ""
                      }`}
                    >
                      <td
                        className="px-2.5 py-2"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          aria-label={`Pilih ${t.id}`}
                          checked={selectedIds.includes(t.id)}
                          onChange={() => toggleSelect(t.id)}
                        />
                      </td>
                      <td className="px-2 py-2 font-mono whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setZoomId(t.id);
                          }}
                          className="font-medium text-[var(--color-text)] hover:underline"
                        >
                          {t.id}
                        </button>
                      </td>
                      <td
                        className={`px-2 py-2 ${
                          density === "Compact" ? "max-w-[200px] truncate" : ""
                        }`}
                      >
                        <div className="font-medium text-[var(--color-text)]">
                          {t.subject}
                        </div>
                        {density === "Comfortable" ? (
                          <div className="text-[11px] text-[var(--color-text-muted)]">
                            {t.type} · {t.customerId}
                          </div>
                        ) : null}
                      </td>
                      <td className="px-2 py-2 whitespace-nowrap">
                        <StatusBadge tone={t.priorityTone} icon="lucide:circle">
                          {t.state}
                        </StatusBadge>
                      </td>
                      <td className="px-2 py-2 whitespace-nowrap text-[var(--color-secondary)]">
                        {t.queue}
                      </td>
                      <td className="px-2 py-2 whitespace-nowrap text-[var(--color-secondary)]">
                        {t.owner}
                      </td>
                      <td className="px-2 py-2 whitespace-nowrap text-[var(--color-text-muted)]">
                        {t.age}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </PanelFrame>
        </div>

        {/* Right Side Panel Preview */}
        <aside>
          <PanelFrame title="Preview Tiket" icon="lucide:file-text">
            {previewTicket ? (
              <div className="flex flex-col gap-3 text-[12px]">
                <div>
                  <span className="font-mono text-[var(--color-text-muted)]">
                    {previewTicket.id}
                  </span>
                  <h3 className="mt-1 mb-0 text-[14px] font-medium">
                    {previewTicket.subject}
                  </h3>
                </div>
                <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-muted)] p-2.5">
                  <p className="m-0 mb-1 text-[11px] text-[var(--color-text-muted)]">
                    Pesan terakhir ({previewTicket.articles.at(-1)?.author})
                  </p>
                  <p className="m-0 leading-relaxed">
                    {previewTicket.articles.at(-1)?.body}
                  </p>
                </div>
                <dl className="m-0 space-y-1.5">
                  <div className="flex justify-between">
                    <dt className="text-[var(--color-text-muted)]">Queue</dt>
                    <dd className="m-0">{previewTicket.queue}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--color-text-muted)]">Priority</dt>
                    <dd className="m-0">{previewTicket.priority}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--color-text-muted)]">Owner</dt>
                    <dd className="m-0">{previewTicket.owner}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-[var(--color-text-muted)]">SLA</dt>
                    <dd className="m-0">{previewTicket.slaLeft}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => setZoomId(previewTicket.id)}
                  className="mt-1 h-8 w-full rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] text-[12px] text-[var(--color-on-primary)]"
                >
                  Buka Detail Tiket (TicketZoom)
                </button>
              </div>
            ) : (
              <p className="m-0 text-[12px] text-[var(--color-text-muted)]">
                Pilih satu tiket pada tabel untuk melihat pratinjau.
              </p>
            )}
          </PanelFrame>
        </aside>
      </div>

      {/* Create Ticket Modal */}
      {createOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Buat Tiket Baru"
          onClick={() => setCreateOpen(false)}
          className="fixed inset-0 z-50 grid place-items-center bg-[var(--color-overlay)] p-4"
        >
          <form
            onSubmit={createTicket}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-[640px] overflow-y-auto rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-float)]"
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="m-0 text-[18px] font-medium">Buat Tiket Baru</h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setCreateOpen(false)}
                className="grid h-7 w-7 place-items-center rounded border border-[var(--color-border)]"
              >
                <LintasCareIcon name="lucide:x" />
              </button>
            </div>

            <div className="mb-3 flex gap-2 border-b border-[var(--color-border)] pb-2">
              {(["Inbound", "Outbound"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setCreateMode(m)}
                  className={`h-7 rounded-[var(--radius-control)] px-3 text-[12px] ${
                    createMode === m
                      ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                      : "border border-[var(--color-border)] text-[var(--color-secondary)]"
                  }`}
                >
                  {m === "Inbound"
                    ? "Inbound (Phone / Internal)"
                    : "Outbound (Email Ticket)"}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 text-[12px]">
              <label className="flex flex-col gap-1">
                <span>Type</span>
                <select
                  value={newForm.type}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, type: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  {TICKET_TYPES.map((tp) => (
                    <option key={tp}>{tp}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span>Customer</span>
                <input
                  value={newForm.customer}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, customer: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                />
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span>Subject *</span>
                <input
                  required
                  value={newForm.subject}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, subject: e.target.value }))
                  }
                  placeholder="Ringkasan kendala atau permintaan"
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                />
              </label>

              <label className="flex flex-col gap-1">
                <span>Queue</span>
                <select
                  value={newForm.queue}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, queue: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  {QUEUES.filter((q) => q.id !== "all").map((q) => (
                    <option key={q.id}>{q.label}</option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span>Priority</span>
                <select
                  value={newForm.priority}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, priority: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  <option>1 Emergency</option>
                  <option>2 Critical</option>
                  <option>3 Normal</option>
                  <option>4 Minor</option>
                  <option>Technical Query</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span>Owner</span>
                <select
                  value={newForm.owner}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, owner: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  {AGENTS.map((a) => (
                    <option key={a.name} value={a.name}>
                      {a.name}
                      {a.ooo ? " (Out Of Office)" : ""}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span>Initial State</span>
                <select
                  value={newForm.state}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, state: e.target.value }))
                  }
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                >
                  <option value="new">new</option>
                  <option value="open">open</option>
                  <option value="pending reminder">pending reminder</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 sm:col-span-2">
                <span>Body</span>
                <textarea
                  rows={3}
                  value={newForm.body}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, body: e.target.value }))
                  }
                  placeholder="Isi laporan / email..."
                  className="rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2"
                />
              </label>
            </div>

            <details className="mt-3 rounded-[var(--radius-control)] border border-[var(--color-border)] p-2.5 text-[12px]">
              <summary className="cursor-pointer text-[var(--color-secondary)]">
                Detail tambahan (Product, Site, Actual Start/End, Lampiran)
              </summary>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <input
                  placeholder="Product"
                  value={newForm.product}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, product: e.target.value }))
                  }
                  className="h-8 rounded border border-[var(--color-border)] px-2"
                />
                <input
                  placeholder="Site"
                  value={newForm.site}
                  onChange={(e) =>
                    setNewForm((f) => ({ ...f, site: e.target.value }))
                  }
                  className="h-8 rounded border border-[var(--color-border)] px-2"
                />
              </div>
            </details>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-[12px]">
                <input
                  type="checkbox"
                  checked={createAnother}
                  onChange={(e) => setCreateAnother(e.target.checked)}
                />
                Buat tiket lagi setelah submit
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] px-3 text-[12px]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-8 rounded-[var(--radius-control)] border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 text-[12px] text-[var(--color-on-primary)]"
                >
                  Simpan Tiket
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : null}

      {/* TicketZoom Slide-over */}
      {zoomTicket ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detail tiket ${zoomTicket.id}`}
          onClick={() => setZoomId(null)}
          className="fixed inset-0 z-50 flex justify-end bg-[var(--color-overlay)]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-[920px] flex-col border-l border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-float)]"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <div className="min-w-0">
                <span className="font-mono text-[12px] text-[var(--color-text-muted)]">
                  {zoomTicket.id} · {zoomTicket.queue}
                </span>
                <h2 className="m-0 truncate text-[16px] font-medium">
                  {zoomTicket.subject}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup detail tiket"
                onClick={() => setZoomId(null)}
                className="grid h-7 w-7 place-items-center rounded border border-[var(--color-border)]"
              >
                <LintasCareIcon name="lucide:x" />
              </button>
            </div>

            <div className="grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_280px]">
              {/* Left: Thread + Composer */}
              <div className="flex flex-col border-r border-[var(--color-border)] p-4">
                <div className="mb-3 flex gap-4 border-b border-[var(--color-border)]">
                  {(["percakapan", "activity"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setZoomTab(t)}
                      className={`border-b-2 pb-2 text-[13px] capitalize ${
                        zoomTab === t
                          ? "border-[var(--color-primary)] font-medium text-[var(--color-text)]"
                          : "border-transparent text-[var(--color-secondary)]"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {zoomTab === "percakapan" ? (
                  <div className="flex flex-1 flex-col gap-3">
                    {zoomTicket.articles.map((art, idx) => (
                      <article
                        key={art.id}
                        className={`rounded-[var(--radius-card)] border p-3 text-[13px] ${
                          art.sender === "internal"
                            ? "border-dashed border-[var(--color-warning)] bg-[var(--color-surface-muted)]"
                            : "border-[var(--color-border)]"
                        }`}
                      >
                        <div className="mb-1 flex items-center justify-between text-[12px] text-[var(--color-text-muted)]">
                          <span>
                            Article {idx + 1} ·{" "}
                            <strong className="text-[var(--color-text)]">
                              {art.author}
                            </strong>{" "}
                            ({art.sender})
                          </span>
                          <span>{art.time}</span>
                        </div>
                        <p className="m-0 leading-relaxed">{art.body}</p>
                      </article>
                    ))}

                    {/* Composer */}
                    <div className="mt-auto rounded-[var(--radius-card)] border border-[var(--color-border)] p-3">
                      <div className="mb-2 flex gap-2">
                        {(
                          [
                            ["customer", "Balas customer"],
                            ["internal", "Catatan internal"],
                          ] as const
                        ).map(([mode, label]) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setComposerMode(mode)}
                            className={`h-7 rounded px-2.5 text-[12px] ${
                              composerMode === mode
                                ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                                : "border border-[var(--color-border)] text-[var(--color-secondary)]"
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                      <textarea
                        rows={3}
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder={
                          composerMode === "customer"
                            ? "Tulis balasan ke customer (tiket otomatis ter-lock)..."
                            : "Tulis catatan internal (tidak dikirim ke customer)..."
                        }
                        className="w-full rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-[13px]"
                      />
                      <div className="mt-2 flex flex-wrap justify-end gap-2">
                        <button
                          type="button"
                          disabled={!replyText.trim()}
                          onClick={() => sendReply("pending")}
                          className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] disabled:opacity-50"
                        >
                          Kirim & Pending
                        </button>
                        <button
                          type="button"
                          disabled={!replyText.trim()}
                          onClick={() => sendReply("close")}
                          className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px] disabled:opacity-50"
                        >
                          Kirim & Close
                        </button>
                        <button
                          type="button"
                          disabled={!replyText.trim()}
                          onClick={() => sendReply("send")}
                          className="h-7 rounded border border-[var(--color-primary)] bg-[var(--color-primary)] px-3 text-[12px] text-[var(--color-on-primary)] disabled:opacity-50"
                        >
                          Kirim
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <ul className="m-0 list-none space-y-2 p-0 text-[12px]">
                    {zoomTicket.activity.map((act, idx) => (
                      <li
                        key={idx}
                        className="flex justify-between border-b border-[var(--color-divider)] pb-2"
                      >
                        <span>
                          <strong>{act.actor}</strong>: {act.change}
                        </span>
                        <span className="text-[var(--color-text-muted)]">
                          {act.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Right: Inline Property Panel */}
              <div className="flex flex-col gap-3 bg-[var(--color-surface-muted)] p-4 text-[12px]">
                <h3 className="m-0 text-[12px] font-medium uppercase text-[var(--color-text-muted)]">
                  Properti Tiket
                </h3>
                <label className="flex flex-col gap-1">
                  <span>State</span>
                  <select
                    value={zoomTicket.state}
                    onChange={(e) =>
                      patchTicket(zoomTicket.id, { state: e.target.value })
                    }
                    className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                  >
                    <option value="new">new</option>
                    <option value="open">open</option>
                    <option value="pending reminder">pending reminder</option>
                    <option value="pending auto close+">pending auto close+</option>
                    <option value="resolve">resolve</option>
                    <option value="closed successful">closed successful</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span>Queue</span>
                  <select
                    value={zoomTicket.queue}
                    onChange={(e) =>
                      patchTicket(zoomTicket.id, { queue: e.target.value })
                    }
                    className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                  >
                    {QUEUES.filter((q) => q.id !== "all").map((q) => (
                      <option key={q.id}>{q.label}</option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span>Owner</span>
                  <select
                    value={zoomTicket.owner}
                    onChange={(e) =>
                      patchTicket(zoomTicket.id, { owner: e.target.value })
                    }
                    className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                  >
                    <option value="Belum diambil">Belum diambil</option>
                    {AGENTS.map((a) => (
                      <option key={a.name} value={a.name}>
                        {a.name}
                        {a.ooo ? " (OOO)" : ""}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-2">
                  <div className="text-[var(--color-text-muted)]">Lock</div>
                  <div className="mt-1 flex items-center justify-between">
                    <span>
                      {zoomTicket.lockedBy
                        ? `Dikunci: ${zoomTicket.lockedBy}`
                        : "Unlocked"}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        patchTicket(zoomTicket.id, {
                          lockedBy: zoomTicket.lockedBy
                            ? null
                            : "Rani Anggraini",
                        })
                      }
                      className="rounded border border-[var(--color-border)] px-2 py-0.5 text-[11px]"
                    >
                      {zoomTicket.lockedBy ? "Unlock" : "Lock"}
                    </button>
                  </div>
                </div>

                <div className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-2">
                  <div className="text-[var(--color-text-muted)]">
                    Tiket Terkait
                  </div>
                  {zoomTicket.linked.length > 0 ? (
                    <ul className="mt-1 mb-0 list-none space-y-1 p-0">
                      {zoomTicket.linked.map((id) => (
                        <li key={id} className="font-mono">
                          {id}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-[var(--color-text-muted)]">
                      Belum ada tautan
                    </span>
                  )}
                </div>
              </div>
            </div>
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
