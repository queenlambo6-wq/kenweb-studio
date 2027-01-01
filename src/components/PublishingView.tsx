import React, { useMemo, useState } from 'react';
import { SiteProject } from '../types/studio';
import { exportProjectAsZip } from '../utils/exportSite';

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
  const [subdomainDraft, setSubdomainDraft] = useState(project.subdomain || 'kestrel');
  const [checkedHandle, setCheckedHandle] = useState(project.subdomain || 'kestrel');
  const [changesOnly, setChangesOnly] = useState(true);
  const [genSitemap, setGenSitemap] = useState(true);
  const [publishedUrl, setPublishedUrl] = useState<string | null>(null);
  const [lastSignal, setLastSignal] = useState(publishSignal);

  const stats = useMemo(() => {
    const totalBlocks = project.pages.reduce((acc, p) => acc + p.blocks.length, 0);
    const estSizeMb = Math.max(0.2, +(project.pages.length * 0.35 + totalBlocks * 0.04).toFixed(1));
    return { pages: project.pages.length, blocks: totalBlocks, estSizeMb };
  }, [project.pages]);

  const handleCheckAvailability = () => {
    const clean =
      subdomainDraft
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '') || 'mysite';
    setSubdomainDraft(clean);
    setCheckedHandle(clean);
    onUpdateProjectMeta({ subdomain: clean });
  };

  const handlePublish = async () => {
    if (hostTarget === 'offline') {
      await exportProjectAsZip(project, genSitemap);
      setPublishedUrl(`Downloaded ${project.slug}-offline.zip (${stats.pages} pages)`);
    } else if (hostTarget === 'custom') {
      setPublishedUrl(`https://${project.customDomain || 'www.example.com'}`);
    } else {
      const clean =
        subdomainDraft
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '') || 'kestrel';
      setSubdomainDraft(clean);
      setCheckedHandle(clean);
      onUpdateProjectMeta({ subdomain: clean });
      setPublishedUrl(`https://${clean}.mywebsite.com`);
    }
  };

  if (publishSignal !== lastSignal) {
    setLastSignal(publishSignal);
    void handlePublish();
  }

  return (
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto">
      <div className="flex flex-col gap-gutter-xs">
        <h1 className="font-headline text-headline-lg text-light-on-surface">
          Publishing &amp; Domain Hosting
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Host your {project.name} site on a free{' '}
          <span className="font-mono text-mono-sm text-light-on-surface">mywebsite.com</span>{' '}
          subdomain, connect a custom domain, or export static files offline.
        </p>
      </div>

      {/* Live Publish Confirmation Banner */}
      {publishedUrl && (
        <div className="rounded border border-success bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-[22px] text-success" aria-hidden="true">
              verified
            </span>
            <div>
              <p className="font-headline text-title-md text-light-on-surface">
                Site Published Successfully
              </p>
              <p className="font-mono text-mono-sm text-success">{publishedUrl}</p>
            </div>
          </div>
          <span className="px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm">
            {hostTarget === 'offline' ? 'Offline Bundle Ready' : 'SSL Active'}
          </span>
        </div>
      )}

      {/* Hosting Target Selector Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
        <button
          type="button"
          onClick={() => setHostTarget('subdomain')}
          className={
            hostTarget === 'subdomain'
              ? 'text-left rounded border-2 border-light-primary bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs'
              : 'text-left rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary'
          }
        >
          <div className="flex items-center justify-between">
            <span
              className={`material-symbols-outlined text-[22px] ${
                hostTarget === 'subdomain' ? 'text-light-primary' : 'text-light-on-surface-variant'
              }`}
              aria-hidden="true"
            >
              language
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm">
              Recommended
            </span>
          </div>
          <h2 className="font-headline text-title-md text-light-on-surface">
            mywebsite.com Subdomain
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Instant free hosting with automatic HTTPS.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHostTarget('custom')}
          className={
            hostTarget === 'custom'
              ? 'text-left rounded border-2 border-light-primary bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs'
              : 'text-left rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary'
          }
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              hostTarget === 'custom' ? 'text-light-primary' : 'text-light-on-surface-variant'
            }`}
            aria-hidden="true"
          >
            dns
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">Custom Domain</h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Connect your own registered domain via CNAME.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setHostTarget('offline')}
          className={
            hostTarget === 'offline'
              ? 'text-left rounded border-2 border-light-primary bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs'
              : 'text-left rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs hover:border-light-primary'
          }
        >
          <span
            className={`material-symbols-outlined text-[22px] ${
              hostTarget === 'offline' ? 'text-light-primary' : 'text-light-on-surface-variant'
            }`}
            aria-hidden="true"
          >
            folder_zip
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface">
            Offline Local Export
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Save HTML, CSS, and assets to your computer.
          </p>
        </button>
      </section>

      {/* Panel 1: Subdomain Hosting */}
      {hostTarget === 'subdomain' && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Your Free Subdomain
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Claim your site handle. Visitors will reach your website at{' '}
              <span className="font-mono text-mono-sm text-light-on-surface">
                https://yourname.mywebsite.com
              </span>
              .
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-sm">
            <div className="flex-1 flex items-center rounded border border-light-outline-variant bg-light-surface-container-low overflow-hidden focus-within:border-light-primary">
              <span className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant border-r border-light-outline-variant">
                https://
              </span>
              <input
                type="text"
                value={subdomainDraft}
                onChange={(e) => setSubdomainDraft(e.target.value)}
                aria-label="Subdomain name"
                className="flex-1 border-0 bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none"
              />
              <span className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant border-l border-light-outline-variant">
                .mywebsite.com
              </span>
            </div>
            <button
              type="button"
              onClick={handleCheckAvailability}
              className="px-gutter-lg py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary"
            >
              Check Availability
            </button>
          </div>

          <div className="flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
            <div className="flex items-center gap-gutter-sm font-body text-body-sm text-success">
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                check_circle
              </span>
              <span>
                <strong className="font-mono">{checkedHandle}.mywebsite.com</strong> is available
                for your site.
              </span>
            </div>
            <span className="font-mono text-mono-sm text-light-on-surface-variant">
              HTTPS / TLS 1.3
            </span>
          </div>
        </section>
      )}

      {/* Panel 2: Custom Domain */}
      {hostTarget === 'custom' && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Connect Custom Domain
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Point your domain&apos;s DNS CNAME record to{' '}
              <span className="font-mono text-mono-sm text-light-on-surface">
                edge.mywebsite.com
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
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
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
              <span className="text-light-on-surface-variant block">Target</span>edge.mywebsite.com
            </div>
          </div>
        </section>
      )}

      {/* Panel 3: Offline Local Export */}
      {hostTarget === 'offline' && (
        <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg">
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
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </label>
        </section>
      )}

      {/* Publishing Options & Footer Action */}
      <section className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md">
        <h2 className="font-headline text-title-md text-light-on-surface">Build Options</h2>
        <div className="flex flex-col gap-gutter-sm">
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={changesOnly}
              onChange={(e) => setChangesOnly(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span>Publish changes only (faster incremental upload)</span>
          </label>
          <label className="inline-flex items-center gap-gutter-sm font-body text-body-md text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={genSitemap}
              onChange={(e) => setGenSitemap(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span>Generate sitemap.xml and clean offline asset paths</span>
          </label>
        </div>
        <div className="pt-gutter-md border-t border-light-outline-variant flex items-center justify-between gap-gutter-md">
          <span className="font-mono text-mono-sm text-light-on-surface-variant">
            {stats.pages} {stats.pages === 1 ? 'page' : 'pages'} · {stats.blocks} blocks · ~
            {stats.estSizeMb} MB total
          </span>
          <button
            type="button"
            onClick={handlePublish}
            className="px-gutter-xl py-gutter-sm rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            {hostTarget === 'offline' ? 'Download ZIP Bundle' : 'Publish Now'}
          </button>
        </div>
      </section>
    </main>
  );
};
