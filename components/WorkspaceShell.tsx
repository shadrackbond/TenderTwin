"use client";

import {
  Activity,
  Bell,
  Bot,
  ChevronDown,
  ClipboardCheck,
  FileSearch,
  FolderLock,
  LayoutDashboard,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FormEvent, useMemo, useState } from "react";

const navigation = [
  {
    label: "Workspace",
    items: [
      { label: "Command center", href: "/", icon: LayoutDashboard },
      { label: "Analyze tender", href: "/analyze", icon: FileSearch },
      { label: "Opportunities", href: "/opportunities", icon: Target },
    ],
  },
  {
    label: "Operations",
    items: [
      { label: "Compliance", href: "/compliance", icon: ClipboardCheck },
      { label: "Evidence vault", href: "/evidence", icon: FolderLock },
      { label: "Agent activity", href: "/agents", icon: Activity },
    ],
  },
  {
    label: "System",
    items: [{ label: "Settings", href: "/settings", icon: Settings }],
  },
];

const pageTitles: Record<string, { kicker: string; title: string }> = {
  "/": { kicker: "Tender operations", title: "Command center" },
  "/analyze": { kicker: "Agent workflow", title: "Analyze a tender" },
  "/opportunities": { kicker: "Opportunity pipeline", title: "Opportunities" },
  "/compliance": { kicker: "Bid readiness", title: "Compliance workspace" },
  "/evidence": { kicker: "Organization memory", title: "Evidence vault" },
  "/agents": { kicker: "Workflow observability", title: "Agent activity" },
  "/settings": { kicker: "Workspace administration", title: "Settings" },
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}

export default function WorkspaceShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const page = useMemo(() => {
    if (pathname.startsWith("/opportunities/")) {
      return { kicker: "Opportunity intelligence", title: "Opportunity brief" };
    }
    return pageTitles[pathname] ?? {
      kicker: "TenderTwin workspace",
      title: "Procurement intelligence",
    };
  }, [pathname]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const query = String(data.get("query") || "").trim();
    router.push(query ? "/opportunities?query=" + encodeURIComponent(query) : "/opportunities");
  }

  return (
    <div className="workspace-shell">
      <button
        className="mobile-nav-trigger"
        onClick={() => setMobileOpen(true)}
        aria-label="Open workspace navigation"
      >
        <Menu size={20} />
      </button>

      {mobileOpen && (
        <button
          className="workspace-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside className={"workspace-sidebar " + (mobileOpen ? "is-open" : "")}>
        <div className="workspace-brand">
          <Link href="/" onClick={() => setMobileOpen(false)}>
            <span className="brand-symbol" aria-hidden="true">
              <span />
              <span />
            </span>
            <span>
              <strong>TenderTwin</strong>
              <small>Autonomous bid intelligence</small>
            </span>
          </Link>
          <button
            className="mobile-nav-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            <X size={18} />
          </button>
        </div>

        <Link
          className="new-analysis-link"
          href="/analyze"
          onClick={() => setMobileOpen(false)}
        >
          <Plus size={16} />
          New analysis
        </Link>

        <nav aria-label="Workspace navigation">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <p>{group.label}</p>
              {group.items.map(({ label, href, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className={isActive(pathname, href) ? "active" : ""}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={17} strokeWidth={1.8} />
                  <span>{label}</span>
                  {label === "Compliance" && <small>3</small>}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="guardrail-status">
            <span>
              <Bot size={17} />
            </span>
            <div>
              <strong>Guardrails active</strong>
              <small>Human approval required</small>
            </div>
          </div>
          <button className="account-switcher">
            <span className="avatar">SM</span>
            <span>
              <strong>ShamakX</strong>
              <small>Demo workspace</small>
            </span>
            <ChevronDown size={15} />
          </button>
        </div>
      </aside>

      <div className="workspace-main">
        <header className="workspace-topbar">
          <div className="page-identity">
            <p>{page.kicker}</p>
            <h1>{page.title}</h1>
          </div>

          <div className="topbar-actions">
            <form className="global-search" onSubmit={submitSearch}>
              <Search size={15} />
              <input
                name="query"
                placeholder="Search opportunities"
                aria-label="Search opportunities"
              />
              <kbd>/</kbd>
            </form>

            <div className="notification-wrap">
              <button
                className="icon-button"
                aria-label="Open notifications"
                onClick={() => setNotificationsOpen((open) => !open)}
              >
                <Bell size={18} />
                <span className="notification-dot" />
              </button>
              {notificationsOpen && (
                <div className="notification-panel">
                  <div>
                    <strong>Notifications</strong>
                    <button onClick={() => setNotificationsOpen(false)}>
                      <X size={15} />
                    </button>
                  </div>
                  <article>
                    <span className="notification-icon amber">
                      <Sparkles size={15} />
                    </span>
                    <p>
                      <strong>3 evidence gaps need attention</strong>
                      <small>Digital Services Framework</small>
                    </p>
                  </article>
                  <article>
                    <span className="notification-icon green">
                      <ClipboardCheck size={15} />
                    </span>
                    <p>
                      <strong>Compliance matrix is ready</strong>
                      <small>Generated from the latest analysis</small>
                    </p>
                  </article>
                </div>
              )}
            </div>

            <Link className="topbar-primary" href="/analyze">
              <Plus size={15} />
              <span>Analyze tender</span>
            </Link>
          </div>
        </header>

        <main className="workspace-page">{children}</main>
      </div>
    </div>
  );
}
