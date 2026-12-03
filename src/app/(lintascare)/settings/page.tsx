"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LintasCareIcon } from "@/components/lintascare/lintascare-icon";
import { PanelFrame } from "@/components/lintascare/panel-frame";
import { StatusBadge } from "@/components/lintascare/status-badge";

const TABS = [
  { id: "profile", label: "Profil & Tampilan", icon: "lucide:user-round" },
  { id: "notifications", label: "Notifikasi", icon: "lucide:bell" },
  { id: "queues", label: "My Queues", icon: "lucide:star" },
  { id: "ooo", label: "Out Of Office", icon: "lucide:plane" },
] as const;

const NOTIFICATION_EVENTS = [
  { id: "new-ticket", label: "New Ticket", detail: "Tiket baru masuk ke My Queues." },
  { id: "follow-up", label: "Follow Up", detail: "Customer membalas tiket milikmu atau tiket unlocked di My Queues." },
  { id: "lock-timeout", label: "Ticket Lock Timeout", detail: "Tiket yang dikunci otomatis di-unlock sistem karena melewati batas waktu tidak aktif." },
  { id: "move", label: "Move", detail: "Tiket dari queue lain dipindahkan ke My Queues." },
  { id: "sla-risk", label: "SLA At Risk", detail: "Tiket milikmu atau di My Queues mendekati batas SLA." },
  { id: "report-reminder", label: "Pengingat Daily Report", detail: "Pengingat jika laporan hari ini belum diisi (tidak dikirim saat OOO atau libur)." },
];

const ALL_QUEUES = [
  { id: "app", label: "Application & Container", tickets: 4 },
  { id: "backup", label: "Backup Management", tickets: 0 },
  { id: "spms", label: "ITMO-SPMS", tickets: 6 },
  { id: "os", label: "OS & Hypervisor", tickets: 3 },
  { id: "storage", label: "Storage & SAN", tickets: 56 },
  { id: "x86", label: "x86 Server & Appliance", tickets: 1 },
];

export default function SettingsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("profile");
  const [profile, setProfile] = useState({
    name: "Rani Anggraini",
    email: "rani.a@lintascare.id",
    language: "English (United States)",
    theme: "System Default",
    nextPwd: "",
    confirmPwd: "",
  });
  const [notifications, setNotifications] = useState<
    Record<string, { email: boolean; inApp: boolean }>
  >({
    "new-ticket": { email: true, inApp: true },
    "follow-up": { email: true, inApp: true },
    "lock-timeout": { email: false, inApp: true },
    move: { email: false, inApp: true },
    "sla-risk": { email: true, inApp: true },
    "report-reminder": { email: false, inApp: true },
  });
  const [queues, setQueues] = useState(["app", "spms", "storage"]);
  const [oooActive, setOooActive] = useState(false);
  const [leave, setLeave] = useState({ from: "2025-11-10", to: "2025-11-12", reason: "Cuti tahunan" });
  const [oooList, setOooList] = useState([
    { id: "ooo-1", from: "2025-11-10", to: "2025-11-12", reason: "Cuti tahunan" },
  ]);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const applyTheme = (mode: string) => {
    setProfile((p) => ({ ...p, theme: mode }));
    const root = document.documentElement;
    if (mode === "Dark") root.classList.add("dark");
    else if (mode === "Light") root.classList.remove("dark");
    else {
      root.classList.toggle(
        "dark",
        window.matchMedia("(prefers-color-scheme: dark)").matches,
      );
    }
    setToast(`Tema ${mode} diterapkan.`);
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (profile.nextPwd && profile.nextPwd !== profile.confirmPwd) {
      setToast("Konfirmasi password baru belum cocok.");
      return;
    }
    setProfile((p) => ({ ...p, nextPwd: "", confirmPwd: "" }));
    setToast("Profil dan preferensi tersimpan.");
  };

  return (
    <main className="flex flex-col gap-4 pb-8">
      <section className="flex flex-wrap items-start justify-between gap-4 pt-2">
        <div>
          <h1 className="m-0 font-medium tracking-[-0.8px] text-[24px] leading-[1.3]">
            Settings
          </h1>
          <p className="m-0 text-[13px] text-[var(--color-secondary)]">
            Profil & tampilan, matriks notifikasi, My Queues, dan Out Of Office
          </p>
        </div>
        <StatusBadge tone="positive" icon="lucide:shield-check">
          Project Manager / Admin
        </StatusBadge>
      </section>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-label="Bagian pengaturan" className="flex flex-col gap-1">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex h-8 items-center gap-2 rounded-[var(--radius-control)] border px-2.5 text-left text-[13px] ${
                tab === item.id
                  ? "border-[var(--color-border)] bg-[var(--color-surface)] font-medium text-[var(--color-text)] shadow-[var(--shadow-raised)]"
                  : "border-transparent text-[var(--color-secondary)] hover:bg-[var(--color-surface-muted)]"
              }`}
            >
              <LintasCareIcon name={item.icon} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="min-w-0">
          {tab === "profile" ? (
            <PanelFrame title="Profil & Tampilan" icon="lucide:user-round" iconPlacement="start">
              <form onSubmit={saveProfile} className="flex flex-col gap-4 text-[12px]">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span>Nama</span>
                    <input
                      value={profile.name}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, name: e.target.value }))
                      }
                      className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span>Email</span>
                    <input
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, email: e.target.value }))
                      }
                      className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span>Language</span>
                    <select
                      value={profile.language}
                      onChange={(e) =>
                        setProfile((p) => ({ ...p, language: e.target.value }))
                      }
                      className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    >
                      <option value="English (United States)">
                        English (United States)
                      </option>
                      <option value="Bahasa Indonesia">Bahasa Indonesia</option>
                    </select>
                  </label>
                  <label className="flex flex-col gap-1">
                    <span>Theme</span>
                    <select
                      value={profile.theme}
                      onChange={(e) => applyTheme(e.target.value)}
                      className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                    >
                      <option value="Light">Light</option>
                      <option value="Dark">Dark</option>
                      <option value="System Default">System Default</option>
                    </select>
                  </label>
                </div>

                <div className="border-t border-[var(--color-divider)] pt-3">
                  <h3 className="m-0 mb-2 text-[13px] font-medium text-[var(--color-secondary)]">
                    Change Password
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1">
                      <span>New password</span>
                      <input
                        type="password"
                        value={profile.nextPwd}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, nextPwd: e.target.value }))
                        }
                        className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span>New password again</span>
                      <input
                        type="password"
                        value={profile.confirmPwd}
                        onChange={(e) =>
                          setProfile((p) => ({ ...p, confirmPwd: e.target.value }))
                        }
                        className="h-8 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                      />
                    </label>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex h-8 items-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--color-primary)] px-3.5 text-[13px] text-[var(--color-on-primary)]"
                  >
                    <LintasCareIcon name="lucide:save" />
                    Simpan Profil
                  </button>
                </div>
              </form>
            </PanelFrame>
          ) : null}

          {tab === "notifications" ? (
            <PanelFrame
              title="Notifikasi (Event × Kanal)"
              icon="lucide:bell"
              iconPlacement="start"
              bodyPadding="0"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_68px_68px] items-center gap-2 border-b border-[var(--color-divider)] bg-[var(--color-surface-muted)] px-3 py-2 text-[12px] text-[var(--color-text-muted)]">
                <span>Event</span>
                <span className="text-center">Email</span>
                <span className="text-center">In-app</span>
              </div>
              <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1">
                {NOTIFICATION_EVENTS.map((ev) => {
                  const st = notifications[ev.id] ?? { email: false, inApp: false };
                  return (
                    <li
                      key={ev.id}
                      className="grid grid-cols-[minmax(0,1fr)_68px_68px] items-center gap-2 px-3 py-2.5"
                    >
                      <div>
                        <strong className="block text-[13px] font-medium">
                          {ev.label}
                        </strong>
                        <span className="block text-[12px] text-[var(--color-text-muted)]">
                          {ev.detail}
                        </span>
                      </div>
                      <div className="grid place-items-center">
                        <input
                          type="checkbox"
                          aria-label={`${ev.label} — Email`}
                          checked={st.email}
                          onChange={() =>
                            setNotifications((curr) => ({
                              ...curr,
                              [ev.id]: { ...st, email: !st.email },
                            }))
                          }
                        />
                      </div>
                      <div className="grid place-items-center">
                        <input
                          type="checkbox"
                          aria-label={`${ev.label} — In-app`}
                          checked={st.inApp}
                          onChange={() =>
                            setNotifications((curr) => ({
                              ...curr,
                              [ev.id]: { ...st, inApp: !st.inApp },
                            }))
                          }
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </PanelFrame>
          ) : null}

          {tab === "queues" ? (
            <PanelFrame
              title="My Queues"
              icon="lucide:star"
              iconPlacement="start"
              bodyPadding="0"
              tools={
                <span className="text-[12px] text-[var(--color-text-muted)]">
                  {queues.length} queue dibintangi
                </span>
              }
            >
              <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1">
                {ALL_QUEUES.map((q) => {
                  const active = queues.includes(q.id);
                  return (
                    <li
                      key={q.id}
                      className="flex items-center gap-2.5 px-3 py-2.5"
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setQueues((curr) =>
                            active
                              ? curr.filter((x) => x !== q.id)
                              : [...curr, q.id],
                          );
                          setToast(
                            active
                              ? `${q.label} dihapus dari My Queues.`
                              : `${q.label} ditambahkan ke My Queues.`,
                          );
                        }}
                        className={`grid h-7 w-7 place-items-center rounded border ${
                          active
                            ? "border-[var(--color-warning)] text-[var(--color-warning)]"
                            : "border-[var(--color-border)] text-[var(--color-text-muted)]"
                        }`}
                      >
                        <LintasCareIcon name="lucide:star" />
                      </button>
                      <div className="min-w-0 flex-1">
                        <strong className="block text-[13px] font-medium">
                          {q.label}
                        </strong>
                        <span className="text-[12px] text-[var(--color-text-muted)]">
                          ITMO TSEL · {q.tickets} tiket aktif
                        </span>
                      </div>
                      <Link
                        href={`/tickets?queue=${q.id}`}
                        className="inline-flex h-7 items-center rounded border border-[var(--color-border)] px-2.5 text-[12px] text-[var(--color-text)] no-underline"
                      >
                        Buka tiket
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </PanelFrame>
          ) : null}

          {tab === "ooo" ? (
            <div className="flex flex-col gap-4">
              <PanelFrame title="Out Of Office" icon="lucide:plane" iconPlacement="start">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setOooActive(true);
                    setOooList((curr) => [
                      { id: `ooo-${Date.now()}`, ...leave },
                      ...curr,
                    ]);
                    setToast("Out Of Office diaktifkan.");
                  }}
                  className="flex flex-col gap-3 text-[12px]"
                >
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={oooActive}
                      onChange={(e) => setOooActive(e.target.checked)}
                    />
                    <span>Status Out Of Office: {oooActive ? "On" : "Off"}</span>
                  </label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <label className="flex flex-col gap-1">
                      <span>Start Date</span>
                      <input
                        type="date"
                        value={leave.from}
                        onChange={(e) =>
                          setLeave((l) => ({ ...l, from: e.target.value }))
                        }
                        className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span>End Date</span>
                      <input
                        type="date"
                        value={leave.to}
                        onChange={(e) =>
                          setLeave((l) => ({ ...l, to: e.target.value }))
                        }
                        className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span>Keterangan</span>
                      <input
                        value={leave.reason}
                        onChange={(e) =>
                          setLeave((l) => ({ ...l, reason: e.target.value }))
                        }
                        className="h-8 rounded border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5"
                      />
                    </label>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="inline-flex h-8 items-center gap-1.5 rounded bg-[var(--color-primary)] px-3 text-[12px] text-[var(--color-on-primary)]"
                    >
                      <LintasCareIcon name="lucide:calendar-plus" />
                      Aktifkan OOO
                    </button>
                  </div>
                </form>
              </PanelFrame>

              <PanelFrame title="Rentang OOO" icon="lucide:calendar-range" bodyPadding="0">
                <ul className="m-0 list-none divide-y divide-[var(--color-divider)] p-1 text-[12px]">
                  {oooList.map((item) => (
                    <li
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5"
                    >
                      <div className="flex items-center gap-2">
                        <StatusBadge tone="warning" icon="lucide:plane">
                          {item.from} → {item.to}
                        </StatusBadge>
                        <span className="text-[var(--color-secondary)]">
                          {item.reason}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setOooList((curr) =>
                            curr.filter((x) => x.id !== item.id),
                          )
                        }
                        className="h-7 rounded border border-[var(--color-border)] px-2.5 text-[12px]"
                      >
                        Batalkan
                      </button>
                    </li>
                  ))}
                </ul>
              </PanelFrame>
            </div>
          ) : null}
        </div>
      </div>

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
