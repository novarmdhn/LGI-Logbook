"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LintasCareIcon } from "./lintascare-icon";

const NAVIGATION = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: "lucide:layout-dashboard",
    href: "/dashboard",
  },
  {
    id: "tickets",
    label: "Tiket",
    icon: "lucide:ticket",
    href: "/tickets",
    count: 70,
  },
  {
    id: "daily-report",
    label: "Daily Report",
    icon: "lucide:clipboard-pen-line",
    href: "/daily-report",
  },
  {
    id: "settings",
    label: "Settings",
    icon: "lucide:settings-2",
    href: "/settings",
  },
  {
    id: "master-data",
    label: "Master Data",
    icon: "lucide:database",
    href: "/master-data",
    adminOnly: true,
  },
];

const NOTIFICATIONS = [
  {
    id: "n1",
    icon: "lucide:message-square",
    title: "Balasan baru dari customer",
    detail: "CARE0004821 · Application & Container",
    time: "4 menit lalu",
  },
  {
    id: "n2",
    icon: "lucide:timer-off",
    title: "SLA at risk di queue Storage & SAN",
    detail: "5 tiket tersisa di bawah 25%",
    time: "22 menit lalu",
  },
  {
    id: "n3",
    icon: "lucide:clipboard-pen-line",
    title: "Daily report kemarin belum lengkap",
    detail: "4 engineer belum mengisi",
    time: "1 jam lalu",
  },
];

const PALETTE_PAGES = [
  {
    label: "Dashboard",
    hint: "Ringkasan, Aktivitas Tim, Analytics",
    href: "/dashboard",
  },
  {
    label: "Tiket",
    hint: "Daftar & pencarian tiket",
    href: "/tickets",
  },
  {
    label: "Buat tiket",
    hint: "Tiket baru inbound / phone",
    href: "/tickets?new=1",
  },
  {
    label: "Daily Report",
    hint: "Laporan saya & assignment",
    href: "/daily-report",
  },
  {
    label: "Isi daily report",
    hint: "Laporan hari ini",
    href: "/daily-report?new=1",
  },
  {
    label: "Settings",
    hint: "Profil, notifikasi, Out Of Office",
    href: "/settings",
  },
  {
    label: "Master Data",
    hint: "PM/Admin · queue, SLA, assignment",
    href: "/master-data",
  },
];

const PALETTE_TICKETS = [
  {
    label: "CARE0004821",
    hint: "Storage & SAN · perlu tindakan",
    href: "/tickets?q=CARE0004821",
  },
  {
    label: "CRQ0001479",
    hint: "Implementasi patching hypervisor",
    href: "/tickets?q=CRQ0001479",
  },
  {
    label: "RRM0004265",
    hint: "Pending reminder lewat 94 hari",
    href: "/tickets?q=RRM0004265",
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/tickets": "Tiket",
  "/daily-report": "Daily Report",
  "/settings": "Settings",
  "/master-data": "Master Data",
};

export function LintasCareShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [popover, setPopover] = useState<"" | "profile" | "bell">("");
  const searchId = useId();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === "k"
      ) {
        event.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if (event.key === "Escape") {
        setPopover("");
        setPaletteOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleSidebar = () => {
    if (window.matchMedia("(max-width: 760px)").matches) {
      setDrawerOpen((v) => !v);
    } else {
      setSidebarOpen((v) => !v);
    }
  };

  const applyTheme = (mode: "light" | "dark" | "system") => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.classList.add("dark");
    } else if (mode === "light") {
      root.classList.remove("dark");
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      root.classList.toggle("dark", prefersDark);
    }
    setPopover("");
  };

  const needle = query.trim().toLowerCase();
  const results = needle
    ? [...PALETTE_PAGES, ...PALETTE_TICKETS].filter((entry) =>
        `${entry.label} ${entry.hint}`.toLowerCase().includes(needle),
      )
    : PALETTE_PAGES;

  const go = (href: string) => {
    setPaletteOpen(false);
    setQuery("");
    setDrawerOpen(false);
    router.push(href);
  };

  const currentTitle = PAGE_TITLES[pathname] ?? "Dashboard";

  return (
    <div
      className="min-h-screen bg-[var(--color-canvas)] text-[var(--color-text)]"
      style={{
        display: "grid",
        gridTemplateColumns: sidebarOpen
          ? "var(--size-sidebar) minmax(0, 1fr)"
          : "0 minmax(0, 1fr)",
        columnGap: "var(--space-4)",
        paddingRight: "var(--space-4)",
        paddingBottom: "var(--space-4)",
        fontFamily: "var(--font-body)",
        fontSize: "var(--text-body-sm)",
        lineHeight: "var(--leading-normal)",
        transition:
          "grid-template-columns var(--duration-panel) var(--ease-standard)",
      }}
    >
      <aside
        aria-label="Navigasi utama"
        className={`fixed inset-y-0 left-0 z-30 flex flex-col overflow-y-auto border-r border-[var(--color-border)] bg-[var(--color-surface-muted)] px-3 pb-4 text-[var(--color-secondary)] transition-all max-md:z-50 ${
          drawerOpen
            ? "max-md:translate-x-0 max-md:opacity-100"
            : "max-md:-translate-x-full max-md:opacity-0 max-md:pointer-events-none"
        } ${
          sidebarOpen
            ? "md:translate-x-0 md:opacity-100"
            : "md:-translate-x-full md:opacity-0 md:pointer-events-none"
        }`}
        style={{
          width: "var(--size-sidebar)",
          fontSize: "var(--text-label-md)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "var(--space-3)",
            flexShrink: 0,
            height: "54px",
            marginBottom: "14px",
            borderBottom: "1px dashed var(--color-border)",
          }}
        >
          <span
            aria-hidden="true"
            style={{
              display: "grid",
              placeItems: "center",
              width: "24px",
              height: "24px",
              borderRadius: "5px",
              background: "var(--surface-ink)",
              color: "var(--color-on-primary)",
              fontSize: "14px",
              fontWeight: "var(--weight-semibold)",
            }}
          >
            L
          </span>
          <strong
            style={{
              fontSize: "var(--text-heading-sm)",
              fontWeight: "var(--weight-semibold)",
              color: "var(--color-text)",
            }}
          >
            LintasCare
          </strong>
          <button
            type="button"
            aria-label="Ringkas sidebar"
            onClick={toggleSidebar}
            className="ml-auto grid place-items-center rounded-[var(--radius-control)] p-1 text-[var(--color-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            <LintasCareIcon name="lucide:panel-left" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => setPaletteOpen(true)}
          className="flex h-8 w-full items-center gap-2 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 text-left text-[var(--text-label-md)] shadow-[var(--shadow-raised)] hover:border-[var(--color-text-muted)]"
        >
          <LintasCareIcon name="lucide:search" />
          <span className="text-[var(--color-text-muted)]">
            Cari tiket atau perintah
          </span>
          <kbd className="ml-auto whitespace-nowrap text-[11px] text-[var(--color-text-muted)]">
            ⌘ K
          </kbd>
        </button>

        <nav aria-label="Menu utama" className="flex flex-1 flex-col">
          <p className="mt-4 mb-2.5 text-[12px] uppercase text-[var(--color-text-muted)]">
            Operasional
          </p>
          {NAVIGATION.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.id}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex h-[34px] items-center gap-2.5 rounded-[var(--radius-control)] border px-2.5 text-left text-[13px] no-underline transition-colors ${
                  active
                    ? "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-raised)]"
                    : "border-transparent text-[var(--color-secondary)] hover:bg-[var(--color-surface)]"
                }`}
              >
                <LintasCareIcon name={item.icon} />
                <span>{item.label}</span>
                {item.count ? (
                  <span className="ml-auto text-[12px] tabular-nums text-[var(--color-text-muted)]">
                    {item.count}
                  </span>
                ) : null}
                {item.adminOnly ? (
                  <span
                    className={`${item.count ? "" : "ml-auto"} rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-1.5 py-px text-[10px] text-[var(--color-text-muted)]`}
                  >
                    PM
                  </span>
                ) : null}
              </Link>
            );
          })}

          <div className="mt-4 rounded-[var(--radius-card)] border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-[12px] text-[var(--color-text-muted)]">
            <p className="mb-1.5 font-medium text-[var(--color-text)]">
              Daily report hari ini
            </p>
            <p className="m-0">Belum diisi · batas edit H+7</p>
            <Link
              href="/daily-report?new=1"
              onClick={() => setDrawerOpen(false)}
              className="mt-2 inline-flex items-center gap-1 text-[var(--color-text)] underline underline-offset-3"
            >
              Isi laporan
            </Link>
          </div>

          <p className="mt-4 mb-2.5 text-[12px] uppercase text-[var(--color-text-muted)]">
            Akun
          </p>
          <span className="flex h-[34px] items-center gap-2.5 px-2.5 text-[13px] text-[var(--color-secondary)]">
            <LintasCareIcon name="lucide:user-round" />
            <span>Project Manager</span>
          </span>
        </nav>

        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={popover === "profile"}
          onClick={() =>
            setPopover((v) => (v === "profile" ? "" : "profile"))
          }
          className="mt-6 flex min-h-[50px] shrink-0 items-center gap-2 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-2 text-left shadow-[var(--shadow-raised)] hover:bg-[var(--color-surface)]"
        >
          <span
            aria-hidden="true"
            className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface-muted)] text-[12px]"
          >
            RA
            <span className="absolute -right-px -bottom-px h-2.5 w-2.5 rounded-full border border-[var(--color-surface)] bg-[var(--color-positive)]" />
          </span>
          <span className="min-w-0">
            <strong className="block text-[13px] font-medium text-[var(--color-text)]">
              Rani Anggraini
            </strong>
            <small className="block truncate text-[12px] text-[var(--color-text-muted)]">
              rani.a@lintascare.id
            </small>
          </span>
          <LintasCareIcon
            name="lucide:chevrons-up-down"
            className="ml-auto"
          />
        </button>

        {popover === "profile" ? (
          <div
            role="menu"
            aria-label="Menu akun"
            className="mt-2 rounded-[var(--radius-control)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-float)]"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => applyTheme("light")}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[13px] text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Tema: Terang
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => applyTheme("dark")}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[13px] text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Tema: Gelap
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => applyTheme("system")}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[13px] text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Tema: Sistem
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setPopover("");
                router.push("/settings");
              }}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[13px] text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Settings
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setPopover("");
                router.push("/sign-in");
              }}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[13px] text-[var(--color-danger-text)] hover:bg-[var(--color-surface-muted)]"
            >
              Logout
            </button>
          </div>
        ) : null}
      </aside>

      {drawerOpen ? (
        <button
          type="button"
          aria-label="Tutup navigasi"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-40 bg-[var(--color-overlay)] md:hidden"
        />
      ) : null}

      <div aria-hidden="true" className="hidden md:block" />

      <div className="min-w-0 max-md:col-span-2 max-md:pl-4">
        <header className="flex min-h-[52px] items-center gap-3 text-[14px] text-[var(--color-secondary)]">
          <button
            type="button"
            aria-label="Buka/tutup sidebar"
            onClick={toggleSidebar}
            className="grid place-items-center rounded-[var(--radius-control)] p-1 hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            <LintasCareIcon name="lucide:panel-left" />
          </button>
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 flex-1 items-center gap-2"
          >
            <Link
              href="/dashboard"
              className="text-[13px] text-[var(--color-text-muted)] no-underline hover:text-[var(--color-text)]"
            >
              LintasCare
            </Link>
            <span aria-hidden="true" className="text-[var(--color-text-muted)]">
              /
            </span>
            <strong className="truncate font-normal text-[var(--color-text)]">
              {currentTitle}
            </strong>
          </nav>

          <div className="relative">
            <button
              type="button"
              aria-label="Notifikasi, 3 baru"
              aria-haspopup="menu"
              aria-expanded={popover === "bell"}
              onClick={() => setPopover((v) => (v === "bell" ? "" : "bell"))}
              className="relative grid h-8 w-8 place-items-center rounded-[var(--radius-control)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
            >
              <LintasCareIcon name="lucide:bell" />
              <span
                aria-hidden="true"
                className="absolute top-1 right-1.5 h-1.5 w-1.5 rounded-full bg-[var(--color-danger)]"
              />
            </button>
            {popover === "bell" ? (
              <div
                role="menu"
                aria-label="Notifikasi terbaru"
                className="absolute top-9 right-0 z-40 w-80 max-w-[calc(100vw-32px)] rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-1.5 shadow-[var(--shadow-float)]"
              >
                <p className="m-0 px-2 py-1.5 text-[12px] uppercase text-[var(--color-text-muted)]">
                  Notifikasi
                </p>
                {NOTIFICATIONS.map((note) => (
                  <button
                    key={note.id}
                    type="button"
                    role="menuitem"
                    onClick={() => setPopover("")}
                    className="flex w-full gap-2 rounded-md p-2 text-left text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
                  >
                    <LintasCareIcon
                      name={note.icon}
                      className="mt-0.5 text-[var(--color-secondary)]"
                    />
                    <span className="min-w-0">
                      <strong className="block text-[13px] font-medium">
                        {note.title}
                      </strong>
                      <small className="block text-[12px] text-[var(--color-text-muted)]">
                        {note.detail}
                      </small>
                      <small className="mt-0.5 block text-[11px] text-[var(--color-text-muted)]">
                        {note.time}
                      </small>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <Link
            href="/settings"
            aria-label="Pengaturan"
            className="grid h-8 w-8 place-items-center rounded-[var(--radius-control)] text-[var(--color-secondary)] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            <LintasCareIcon name="lucide:settings-2" />
          </Link>
        </header>

        <div id="main-content">{children}</div>
      </div>

      {paletteOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          onClick={() => setPaletteOpen(false)}
          className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--color-overlay)] pt-[14vh]"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-[calc(100%-32px)] max-w-[520px] overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-float)]"
          >
            <div className="flex h-[46px] items-center gap-2 border-b border-[var(--color-border)] px-4">
              <LintasCareIcon name="lucide:search" />
              <label htmlFor={searchId} className="sr-only">
                Cari perintah atau nomor tiket
              </label>
              <input
                id={searchId}
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari tiket CARE/CRQ atau perintah"
                className="min-w-0 flex-1 border-0 bg-transparent text-[14px] text-[var(--color-text)] outline-none"
              />
              <button
                type="button"
                aria-label="Tutup pencarian"
                onClick={() => setPaletteOpen(false)}
                className="text-[12px] text-[var(--color-text-muted)]"
              >
                Esc
              </button>
            </div>
            <ul
              role="listbox"
              aria-label="Hasil perintah"
              className="m-0 max-h-80 list-none overflow-y-auto p-1.5"
            >
              {results.map((entry, index) => (
                <li
                  key={`${entry.label}-${entry.href}`}
                  role="option"
                  aria-selected={index === 0}
                  className={
                    index === 0
                      ? "rounded-md bg-[var(--color-surface-muted)]"
                      : ""
                  }
                >
                  <button
                    type="button"
                    onClick={() => go(entry.href)}
                    className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[var(--color-text)] hover:bg-[var(--color-surface-muted)]"
                  >
                    <LintasCareIcon
                      name="lucide:corner-down-right"
                      className="text-[var(--color-text-muted)]"
                    />
                    <span className="text-[13px]">{entry.label}</span>
                    <small className="ml-auto text-[12px] text-[var(--color-text-muted)]">
                      {entry.hint}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
            {results.length === 0 ? (
              <p className="m-0 p-6 text-center text-[var(--color-text-muted)]">
                Tidak ada hasil untuk “{query}”.
              </p>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
