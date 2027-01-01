import React, { useCallback, useEffect, useState } from 'react';
import { SiteProject, StoredAsset, UserAccount } from '../types/studio';

interface AdminOverviewData {
  stats: {
    totalUsers: number;
    activeSessions: number;
    totalProjects: number;
    totalPages: number;
    totalBlocks: number;
    totalAssets: number;
    totalSubmissions: number;
    totalExports: number;
    serverUptimeSec: number;
    memoryMb: number;
    dbSizeKb: number;
  };
  pluginUsage: Record<string, number>;
  users: { id: string; name: string; email: string; studioName: string; createdAt: string }[];
  projects: {
    ownerId: string;
    id: string;
    name: string;
    subdomain: string;
    pagesCount: number;
    blocksCount: number;
    activePlugins: string[];
    lastSavedAt: string | null;
  }[];
  submissions: {
    id: string;
    name?: string;
    email?: string;
    message?: string;
    receivedAt: string;
  }[];
  events: {
    id: string;
    type: string;
    summary: string;
    actor: string;
    timestamp: string;
  }[];
}

interface AdminPanelViewProps {
  currentUser: UserAccount;
  currentProject: SiteProject;
  localAssets: StoredAsset[];
}

function formatUptime(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const mins = Math.floor(sec / 60);
  if (mins < 60) return `${mins}m ${sec % 60}s`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ${mins % 60}m`;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  currentUser,
  currentProject,
  localAssets,
}) => {
  const [tab, setTab] = useState<'overview' | 'users' | 'projects' | 'inbox'>('overview');
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(false);

  const buildLocalFallback = useCallback((): AdminOverviewData => {
    const blocksCount = currentProject.pages.reduce((a, p) => a + p.blocks.length, 0);
    const activePlugins = (currentProject.plugins || []).filter((p) => p.installed).map((p) => p.name);
    const pluginUsage: Record<string, number> = {};
    activePlugins.forEach((n) => {
      pluginUsage[n] = 1;
    });
    return {
      stats: {
        totalUsers: 1,
        activeSessions: 1,
        totalProjects: 1,
        totalPages: currentProject.pages.length,
        totalBlocks: blocksCount,
        totalAssets: localAssets.length,
        totalSubmissions: 0,
        totalExports: 0,
        serverUptimeSec: 0,
        memoryMb: 0,
        dbSizeKb: 4,
      },
      pluginUsage,
      users: [
        {
          id: currentUser.id,
          name: currentUser.name,
          email: currentUser.email,
          studioName: currentUser.studioName,
          createdAt: currentUser.createdAt,
        },
      ],
      projects: [
        {
          ownerId: currentUser.id,
          id: currentProject.id,
          name: currentProject.name,
          subdomain: currentProject.subdomain,
          pagesCount: currentProject.pages.length,
          blocksCount,
          activePlugins,
          lastSavedAt: currentProject.lastSavedAt,
        },
      ],
      submissions: [],
      events: [],
    };
  }, [currentProject, currentUser, localAssets.length]);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/overview');
      if (res.ok) {
        const json = (await res.json()) as AdminOverviewData;
        setData(json);
        setOnline(true);
      } else {
        setData(buildLocalFallback());
        setOnline(false);
      }
    } catch {
      setData(buildLocalFallback());
      setOnline(false);
    } finally {
      setLoading(false);
    }
  }, [buildLocalFallback]);

  useEffect(() => {
    void fetchOverview();
  }, [fetchOverview]);

  const handleDeleteUser = async (id: string) => {
    await fetch(`/api/admin/users/${id}`, { method: 'DELETE' }).catch(() => {});
    void fetchOverview();
  };

  const handleDeleteSubmission = async (id: string) => {
    await fetch(`/api/admin/submissions/${id}`, { method: 'DELETE' }).catch(() => {});
    void fetchOverview();
  };

  const handleSendTestSubmission = async () => {
    await fetch('/api/contact/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Jordan Rivera (Test)',
        email: 'jordan@clientstudio.com',
        message: 'Testing Kenweb Studio contact form delivery & Admin Inbox monitoring.',
      }),
    }).catch(() => {});
    void fetchOverview();
  };

  const handleClearEvents = async () => {
    await fetch('/api/admin/clear-events', { method: 'POST' }).catch(() => {});
    void fetchOverview();
  };

  const overview = data || buildLocalFallback();
  const s = overview.stats;
  const pluginEntries = Object.entries(overview.pluginUsage);

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg md:px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto animate-kw-enter pb-24 md:pb-section">
      {/* Header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded bg-light-inverse-surface text-light-inverse-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
            </span>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Admin Control Panel
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-0.5 rounded-full ${
                online
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${online ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}
              />
              {online ? 'Backend Live' : 'Local Fallback'}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Monitor active users, studio usage, installed plugins, server health, and contact form submissions in real time.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchOverview()}
          disabled={loading}
          className="self-start inline-flex items-center gap-1.5 px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors"
        >
          <span className="material-symbols-outlined text-[16px]">refresh</span>
          {loading ? 'Refreshing...' : 'Refresh Metrics'}
        </button>
      </section>

      {/* Top 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
        <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-body text-label-md">Registered Users</span>
            <span className="material-symbols-outlined text-[20px] text-light-primary">group</span>
          </div>
          <span className="font-headline text-[30px] leading-tight text-light-on-surface tabular-nums">
            {s.totalUsers}
          </span>
          <span className="font-mono text-[11px] text-success">
            {s.activeSessions} active session{s.activeSessions === 1 ? '' : 's'}
          </span>
        </article>

        <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-body text-label-md">Sites &amp; Pages</span>
            <span className="material-symbols-outlined text-[20px] text-brand-cyan">web</span>
          </div>
          <span className="font-headline text-[30px] leading-tight text-light-on-surface tabular-nums">
            {s.totalProjects} <span className="text-title-md text-light-on-surface-variant">/ {s.totalPages}p</span>
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            {s.totalBlocks} total blocks placed
          </span>
        </article>

        <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-body text-label-md">Exports &amp; Inbox</span>
            <span className="material-symbols-outlined text-[20px] text-brand-amber">folder_zip</span>
          </div>
          <span className="font-headline text-[30px] leading-tight text-light-on-surface tabular-nums">
            {s.totalExports} <span className="text-title-md text-light-on-surface-variant">ZIPs</span>
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            {s.totalSubmissions} form inquiries · {Math.max(s.totalAssets, localAssets.length)} assets
          </span>
        </article>

        <article className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-1">
          <div className="flex items-center justify-between text-light-on-surface-variant">
            <span className="font-body text-label-md">Server Health</span>
            <span className="material-symbols-outlined text-[20px] text-success">dns</span>
          </div>
          <span className="font-headline text-[30px] leading-tight text-light-on-surface tabular-nums">
            {online ? formatUptime(s.serverUptimeSec) : 'Local'}
          </span>
          <span className="font-mono text-[11px] text-light-on-surface-variant">
            RAM: {s.memoryMb} MB · DB: {s.dbSizeKb} KB
          </span>
        </article>
      </section>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant self-start">
        {(
          [
            { id: 'overview', label: 'Usage & Activity' },
            { id: 'users', label: `Users (${overview.users.length})` },
            { id: 'projects', label: `Sites (${overview.projects.length})` },
            { id: 'inbox', label: `Form Inbox (${overview.submissions.length})` },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded font-body text-label-md transition-colors ${
              tab === t.id
                ? 'bg-light-primary text-white shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview & Activity */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Activity Feed */}
          <section className="lg:col-span-7 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Live Application Activity
              </h2>
              {overview.events.length > 0 && (
                <button
                  type="button"
                  onClick={handleClearEvents}
                  className="font-body text-body-sm text-light-on-surface-variant hover:text-light-error"
                >
                  Clear Log
                </button>
              )}
            </div>

            {overview.events.length === 0 ? (
              <p className="font-body text-body-md text-light-on-surface-variant py-6 text-center">
                No telemetry events recorded yet. Edit a page, export a ZIP, or sign up a user to see live logs here.
              </p>
            ) : (
              <ul className="divide-y divide-light-outline-variant">
                {overview.events.map((ev) => (
                  <li key={ev.id} className="py-2.5 flex items-start justify-between gap-gutter-md">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="px-2 py-0.5 rounded bg-light-surface-container-low border border-light-outline-variant font-mono text-[10px] uppercase text-light-primary shrink-0">
                        {ev.type}
                      </span>
                      <div className="min-w-0">
                        <p className="font-body text-body-md text-light-on-surface truncate">
                          {ev.summary}
                        </p>
                        <span className="font-mono text-[11px] text-light-on-surface-variant">
                          by {ev.actor}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-variant shrink-0">
                      {new Date(ev.timestamp).toLocaleTimeString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Plugin Usage & Diagnostics */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Plugin Adoption
              </h2>
              {pluginEntries.length === 0 ? (
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  No plugins installed across projects yet.
                </p>
              ) : (
                <div className="flex flex-col gap-gutter-sm">
                  {pluginEntries.map(([name, count]) => (
                    <div key={name} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between font-body text-body-sm">
                        <span className="text-light-on-surface">{name}</span>
                        <span className="font-mono text-light-primary">{count} active</span>
                      </div>
                      <div className="h-2 rounded-full bg-light-surface-container overflow-hidden">
                        <div
                          className="h-full bg-light-primary rounded-full"
                          style={{ width: `${Math.min(100, (count / Math.max(1, s.totalProjects)) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-sm shadow-sm">
              <h2 className="font-headline text-title-md text-light-on-surface">
                Backend Endpoints &amp; Diagnostics
              </h2>
              <div className="font-mono text-[11px] flex flex-col gap-1.5 text-light-on-surface-variant">
                <a href="/api/health" target="_blank" rel="noreferrer" className="text-light-primary hover:underline">
                  GET /api/health ↗
                </a>
                <a href="/api/seo/sitemap.xml" target="_blank" rel="noreferrer" className="text-light-primary hover:underline">
                  GET /api/seo/sitemap.xml ↗
                </a>
                <a href="/api/seo/robots.txt" target="_blank" rel="noreferrer" className="text-light-primary hover:underline">
                  GET /api/seo/robots.txt ↗
                </a>
                <span>Storage: server/data/db.json ({s.dbSizeKb} KB)</span>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Tab 2: Users */}
      {tab === 'users' && (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant bg-light-surface-container-low font-mono text-[11px] uppercase text-light-on-surface-variant">
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Studio</th>
                <th className="py-3 px-4">Joined</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant font-body text-body-md">
              {overview.users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 px-4 font-semibold text-light-on-surface">{u.name}</td>
                  <td className="py-3 px-4 font-mono text-mono-sm text-light-on-surface-variant">{u.email}</td>
                  <td className="py-3 px-4 text-light-on-surface">{u.studioName}</td>
                  <td className="py-3 px-4 font-mono text-[11px] text-light-on-surface-variant">
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {u.id !== currentUser.id ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteUser(u.id)}
                        className="text-light-error hover:underline font-body text-label-sm"
                      >
                        Remove
                      </button>
                    ) : (
                      <span className="font-mono text-[11px] text-success">Current</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Tab 3: Projects */}
      {tab === 'projects' && (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {overview.projects.map((p) => (
            <article
              key={p.ownerId}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-headline text-title-md text-light-on-surface">{p.name}</h3>
                <span className="font-mono text-[11px] text-light-primary">
                  {p.subdomain}.mywebsite.com
                </span>
              </div>
              <div className="flex flex-wrap gap-3 font-mono text-[11px] text-light-on-surface-variant">
                <span>{p.pagesCount} pages</span>
                <span>·</span>
                <span>{p.blocksCount} blocks</span>
                <span>·</span>
                <span>{p.activePlugins.length} plugins</span>
              </div>
              {p.activePlugins.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1">
                  {p.activePlugins.map((pl) => (
                    <span
                      key={pl}
                      className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-body text-[11px]"
                    >
                      {pl}
                    </span>
                  ))}
                </div>
              )}
            </article>
          ))}
        </section>
      )}

      {/* Tab 4: Contact Form Inbox */}
      {tab === 'inbox' && (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-headline text-title-md text-light-on-surface">
                Contact Form Submissions
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Inquiries captured by your backend <code className="font-mono">/api/contact/submit</code> endpoint.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void handleSendTestSubmission()}
              className="px-3 py-1.5 rounded bg-light-primary text-white font-body text-label-sm hover:bg-light-primary-container"
            >
              + Send Test Inquiry
            </button>
          </div>

          {overview.submissions.length === 0 ? (
            <p className="font-body text-body-md text-light-on-surface-variant py-8 text-center">
              No form submissions yet. Click &ldquo;+ Send Test Inquiry&rdquo; to test the backend inbox.
            </p>
          ) : (
            <div className="divide-y divide-light-outline-variant">
              {overview.submissions.map((sub) => (
                <div key={sub.id} className="py-3 flex items-start justify-between gap-gutter-md">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-headline text-title-md text-light-on-surface">
                        {sub.name || 'Anonymous Visitor'}
                      </span>
                      <span className="font-mono text-[11px] text-light-primary">
                        {sub.email || 'no-email'}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {sub.message || '(No message body)'}
                    </p>
                    <span className="font-mono text-[10px] text-light-outline">
                      {new Date(sub.receivedAt).toLocaleString()}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteSubmission(sub.id)}
                    className="text-light-on-surface-variant hover:text-light-error p-1"
                    aria-label="Delete submission"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
};
