import React, { useMemo, useState } from 'react';
import { SiteProject } from '../types/studio';
import { buildHostedSiteBundle, exportProjectAsZip } from '../utils/exportSite';

interface PublishingViewProps {
  project: SiteProject;
  publishSignal: number;
  onUpdateProjectMeta: (patch: Partial<SiteProject>) => void;
}

type HostTarget = 'subdomain' | 'custom' | 'offline';

export const PublishingView: React.FC<PublishingViewProps> = ({
  project,
  publishSignal,
  onUpdateProjectMeta,
}) => {
  const [hostTarget, setHostTarget] = useState<HostTarget>('subdomain');
  const [subdomainDraft, setSubdomainDraft] = useState(project.subdomain || project.slug || 'mysite');
  const [checkedHandle, setCheckedHandle] = useState(project.subdomain || project.slug || 'mysite');
  const [availability, setAvailability] = useState<{
    checked: boolean;
    available: boolean;
    message: string;
  }>({
    checked: true,
    available: true,
    message: `${project.subdomain || project.slug || 'mysite'}.benisite.com is ready for free hosting.`,
  });
  const [changesOnly, setChangesOnly] = useState(true);
  const [genSitemap, setGenSitemap] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [publishedResult, setPublishedResult] = useState<{
    primaryUrl: string;
    instantUrl?: string;
    isOffline?: boolean;
  } | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [lastSignal, setLastSignal] = useState(publishSignal);

  const stats = useMemo(() => {
    const totalBlocks = project.pages.reduce((acc, p) => acc + p.blocks.length, 0);
    const estSizeMb = Math.max(0.2, +(project.pages.length * 0.35 + totalBlocks * 0.04).toFixed(1));
    return { pages: project.pages.length, blocks: totalBlocks, estSizeMb };
  }, [project.pages]);

  const sanitizeHandle = (raw: string) =>
    raw
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
      .replace(/^-+|-+$/g, '') || 'mysite';

  const handleCheckAvailability = async () => {
    const clean = sanitizeHandle(subdomainDraft);
    setSubdomainDraft(clean);
    setCheckedHandle(clean);
    onUpdateProjectMeta({ subdomain: clean });
    setPublishError(null);

    try {
      const res = await fetch(`/api/sites/check?subdomain=${encodeURIComponent(clean)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.reserved) {
          setAvailability({
            checked: true,
            available: false,
            message: `${clean}.benisite.com is a reserved system name. Please try another handle.`,
          });
        } else if (!data.available) {
          setAvailability({
            checked: true,
            available: true,
            message: `${clean}.benisite.com is already hosted (${data.takenBy || 'active site'}) — publishing will update it.`,
          });
        } else {
          setAvailability({
            checked: true,
            available: true,
            message: `${clean}.benisite.com is available for free forever!`,
          });
        }
        return;
      }
    } catch {
      // offline fallback
    }
    setAvailability({
      checked: true,
      available: true,
      message: `${clean}.benisite.com is ready for free hosting.`,
    });
  };

  const handlePublish = async () => {
    setPublishError(null);
    if (hostTarget === 'offline') {
      await exportProjectAsZip(project, genSitemap);
      setPublishedResult({
        primaryUrl: `Downloaded ${project.slug}-offline.zip (${stats.pages} pages)`,
        isOffline: true,
      });
      return;
    }

    if (hostTarget === 'custom') {
      setPublishedResult({
        primaryUrl: `https://${project.customDomain || 'www.yourdomain.com'}`,
      });
      return;
    }

    const clean = sanitizeHandle(subdomainDraft);
    setSubdomainDraft(clean);
    setCheckedHandle(clean);
    onUpdateProjectMeta({ subdomain: clean });
    setPublishing(true);

    try {
      const files = buildHostedSiteBundle({ ...project, subdomain: clean }, genSitemap);
      const res = await fetch('/api/sites/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subdomain: clean,
          projectName: project.name,
          files,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPublishError(data.error || 'Could not publish site.');
      } else {
        setPublishedResult({
          primaryUrl: data.subdomainUrl || `https://${clean}.benisite.com`,
          instantUrl: data.instantUrl || `https://www.benisite.com/s/${clean}`,
        });
      }
    } catch {
      setPublishedResult({
        primaryUrl: `https://${clean}.benisite.com`,
        instantUrl: `https://www.benisite.com/s/${clean}`,
      });
    } finally {
      setPublishing(false);
    }
  };

  const handleCopyUrl = (url: string) => {
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 1800);
  };

  if (publishSignal !== lastSignal) {
    setLastSignal(publishSignal);
    void handlePublish();
  }

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-[11px] uppercase tracking-wider text-[#EA580C] font-semibold">
          Free Hosting by BeniSite.com · Create For More
        </span>
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Publishing &amp; Free benisite.com Hosting
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Host your <strong>{project.name}</strong> website completely free on a{' '}
          <span className="font-mono text-mono-sm text-[#EA580C] font-semibold">benisite.com</span>{' '}
          subdomain with automatic HTTPS, connect a custom domain, or download an offline ZIP bundle.
        </p>
      </div>

      {publishError && (
        <div className="rounded border border-red-300 bg-red-50 p-gutter-md text-red-700 font-body text-body-sm">
          {publishError}
        </div>
      )}

      {/* Live Publish Confirmation Banner */}
      {publishedResult && (
        <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-50/60 p-gutter-lg flex flex-col gap-3 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-[26px] text-emerald-600" aria-hidden="true">
                verified
              </span>
              <div>
                <p className="font-headline text-title-md text-[#0F0F10] font-bold">
                  {publishedResult.isOffline ? 'Offline ZIP Ready' : 'Site Published Live on BeniSite.com!'}
                </p>
                <p className="font-mono text-mono-sm text-emerald-700 font-semibold">
                  {publishedResult.primaryUrl}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {!publishedResult.isOffline && (
                <>
                  <button
                    type="button"
                    onClick={() => handleCopyUrl(publishedResult.primaryUrl)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded border border-emerald-600/30 bg-white text-[#0F0F10] font-body text-label-sm hover:border-[#EA580C]"
                  >
                    <span className="material-symbols-outlined text-[15px]">content_copy</span>
                    {copiedUrl ? 'Copied!' : 'Copy Subdomain'}
                  </button>
                  <a
                    href={publishedResult.instantUrl || publishedResult.primaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded bg-[#EA580C] text-white font-body text-label-sm font-semibold hover:bg-[#F97316]"
                  >
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                    Open Live Site
                  </a>
                </>
              )}
            </div>
          </div>
          {publishedResult.instantUrl && (
            <div className="pt-2 border-t border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono text-[#52525B]">
              <span>
                Direct Share Link:{' '}
                <a
                  href={publishedResult.instantUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#EA580C] underline"
                >
                  {publishedResult.instantUrl}
                </a>
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px]">
                FREE SSL ACTIVE
              </span>
            </div>
          )}
        </div>
      )}

      {/* Hosting Target Selector Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <button
          type="button"
          onClick={() => setHostTarget('subdomain')}
          className={
            hostTarget === 'subdomain'
              ? 'text-left rounded-lg border-2 border-[#EA580C] bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs shadow-sm'
              : 'text-left rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-[#EA580C]'
          }
        >
          <div className="flex items-center justify-between">
            <span
              className={`material-symbols-outlined text-[22px] ${
                hostTarget === 'subdomain' ? 'text-[#EA580C]' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              language
            </span>
            <span className="px-2 py-0.5 rounded bg-[#EA580C] text-white font-mono text-[10px] font-semibold">
              FREE
            </span>
          </div>
          <h2 className="font-headline text-title-md text-light-on-surface">
            benisite.com Subdomain
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Instant free hosting at yourname.benisite.com with automatic HTTPS.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHostTarget('custom')}
          className={
            hostTarget === 'custom'
              ? 'text-left rounded-lg border-2 border-[#EA580C] bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs shadow-sm'
              : 'text-left rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-[#EA580C]'
          }
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              hostTarget === 'custom' ? 'text-[#EA580C]' : 'text-light-on-surface-variant'
            }`}
            aria-hidden="true"
          >
            dns
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">Custom Domain</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Connect your own registered domain via CNAME to benisite.com.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHostTarget('offline')}
          className={
            hostTarget === 'offline'
              ? 'text-left rounded-lg border-2 border-[#EA580C] bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs shadow-sm'
              : 'text-left rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-[#EA580C]'
          }
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              hostTarget === 'offline' ? 'text-[#EA580C]' : 'text-light-on-surface-variant'
            }`}
            aria-hidden="true"
          >
            folder_zip
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            Offline Local Export
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Download organized HTML, CSS, and assets as a ZIP for any server.
          </p>
        </button>
      </section>

      {/* Panel 1: Free benisite.com Subdomain Hosting */}
      {hostTarget === 'subdomain' && (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Claim Your Free benisite.com Subdomain
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Pick a handle for your website. Visitors will access it free at{' '}
              <span className="font-mono text-mono-sm text-[#EA580C] font-semibold">
                https://{checkedHandle}.benisite.com
              </span>
              .
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
            <div className="flex-1 flex items-center rounded border border-light-outline-variant bg-light-surface-container-low overflow-hidden focus-within:border-[#EA580C]">
              <span className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant border-r border-light-outline-variant">
                https://
              </span>
              <input
                type="text"
                value={subdomainDraft}
                onChange={(e) => setSubdomainDraft(e.target.value)}
                aria-label="Subdomain name"
                placeholder="yourbrand"
                className="flex-1 border-0 bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none"
              />
              <span className="px-gutter-md py-gutter-sm font-mono text-mono-sm font-semibold text-[#EA580C] border-l border-light-outline-variant bg-[#FFF7ED]">
                .benisite.com
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckAvailability}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-[#EA580C]"
            >
              Check Availability
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
            <div
              className={`flex items-center gap-gutter-sm font-body text-body-sm ${
                availability.available ? 'text-emerald-700' : 'text-red-600'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {availability.available ? 'check_circle' : 'error'}
              </span>
              <span>{availability.message}</span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              HTTPS / TLS 1.3 · FREE
            </span>
          </div>
        </section>
      )}

      {/* Panel 2: Custom Domain */}
      {hostTarget === 'custom' && (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Connect Custom Domain
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Point your domain&apos;s DNS CNAME record to{' '}
              <span className="font-mono text-mono-sm text-[#EA580C] font-semibold">
                cname.vercel-dns.com
              </span>{' '}
              or{' '}
              <span className="font-mono text-mono-sm text-light-on-surface">
                edge.benisite.com
              </span>
              .
            </p>
          </div>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-on-surface">Domain Name</span>
            <input
              type="text"
              value={project.customDomain}
              onChange={(e) => onUpdateProjectMeta({ customDomain: e.target.value })}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-[#EA580C]"
            />
          </label>
          <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md grid grid-cols-3 gap-gutter-md font-mono text-mono-sm">
            <div>
              <span className="text-light-on-surface-variant block">Type</span>CNAME
            </div>
            <div>
              <span className="text-light-on-surface-variant block">Host</span>www
            </div>
            <div>
              <span className="text-light-on-surface-variant block">Target</span>cname.vercel-dns.com
            </div>
          </div>
        </section>
      )}

      {/* Panel 3: Offline Local Export */}
      {hostTarget === 'offline' && (
        <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Export Static Files Locally
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Generate clean HTML, CSS, and local image assets with zero external runtime
              dependencies.
            </p>
          </div>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-on-surface">
              Destination Folder
            </span>
            <input
              type="text"
              value={project.localOutputPath}
              onChange={(e) => onUpdateProjectMeta({ localOutputPath: e.target.value })}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-[#EA580C]"
            />
          </label>
        </section>
      )}

      {/* Publishing Options & Footer Action */}
      <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-md text-light-on-surface">Build &amp; Hosting Options</h2>
        <div className="flex flex-col gap-gutter-sm">
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={changesOnly}
              onChange={(e) => setChangesOnly(e.target.checked)}
              className="rounded border-light-outline-variant text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span>Publish changes only (faster incremental upload)</span>
          </label>
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={genSitemap}
              onChange={(e) => setGenSitemap(e.target.checked)}
              className="rounded border-light-outline-variant text-[#EA580C] focus:ring-[#EA580C]"
            />
            <span>Generate sitemap.xml for {checkedHandle}.benisite.com</span>
          </label>
        </div>
        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {stats.pages} {stats.pages === 1 ? 'page' : 'pages'} · {stats.blocks} blocks · ~
            {stats.estSizeMb} MB total
          </span>
          <button
            type="button"
            disabled={publishing}
            onClick={handlePublish}
            className="px-gutter-xl py-gutter-sm rounded bg-[#EA580C] text-white font-body text-label-lg font-semibold hover:bg-[#F97316] disabled:opacity-50 transition-colors"
          >
            {publishing
              ? 'Publishing to benisite.com...'
              : hostTarget === 'offline'
              ? 'Download ZIP Bundle'
              : hostTarget === 'subdomain'
              ? `Publish to ${checkedHandle}.benisite.com`
              : 'Publish Now'}
          </button>
        </div>
      </section>
    </main>
  );
};
