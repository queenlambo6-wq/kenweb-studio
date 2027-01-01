import React, { useEffect, useMemo, useState } from 'react';
import { PageData, PageSeoMeta, PluginEntry, SeoReport, SiteProject } from '../types/studio';

export const DEFAULT_PLUGINS: PluginEntry[] = [
  {
    id: 'xml-sitemap',
    name: 'XML Sitemaps & Robots.txt',
    category: 'SEO',
    icon: 'account_tree',
    description: 'Automatically generates search-engine-ready sitemap.xml and robots.txt for your site.',
    installed: true,
    config: { includeLastmod: 'true', allowCrawling: 'true' },
  },
  {
    id: 'google-search-console',
    name: 'Google Search Console',
    category: 'Search Engine',
    icon: 'travel_explore',
    description: 'Verify domain ownership with Google Search Console via HTML meta tag.',
    installed: false,
    config: { verificationCode: '' },
  },
  {
    id: 'google-analytics',
    name: 'Google Analytics 4 (GA4)',
    category: 'Analytics',
    icon: 'monitoring',
    description: 'Track visitors, pageviews, and conversions with official GA4 gtag.js integration.',
    installed: false,
    config: { measurementId: '' },
  },
  {
    id: 'schema-jsonld',
    name: 'Schema.org JSON-LD Rich Snippets',
    category: 'SEO',
    icon: 'schema',
    description: 'Inject structured Organization & WebSite JSON-LD metadata for Google rich results.',
    installed: true,
    config: { schemaType: 'LocalBusiness', phone: '+1-503-555-0194' },
  },
  {
    id: 'meta-pixel',
    name: 'Meta / Facebook Pixel',
    category: 'Marketing',
    icon: 'ads_click',
    description: 'Measure ad conversions and retargeting audiences with Meta Pixel tracking.',
    installed: false,
    config: { pixelId: '' },
  },
  {
    id: 'cookie-consent',
    name: 'GDPR Cookie Consent Banner',
    category: 'Compliance',
    icon: 'cookie',
    description: 'Display a clean, lightweight cookie notice banner on exported pages.',
    installed: false,
    config: { message: 'We use essential cookies to improve your browsing experience.' },
  },
];

function extractPageSignals(page: PageData) {
  const texts: string[] = [];
  const headings: string[] = [];
  let imagesCount = 0;
  let imagesWithAlt = 0;

  const walk = (node: any, key?: string) => {
    if (!node) return;
    if (typeof node === 'string') {
      if (key === 'headline' || key === 'heading' || key === 'title') {
        headings.push(node);
      }
      if (!node.startsWith('http') && !node.startsWith('data:') && !node.startsWith('#')) {
        texts.push(node);
      }
      return;
    }
    if (Array.isArray(node)) {
      node.forEach((n) => walk(n));
      return;
    }
    if (typeof node === 'object') {
      if (typeof node.src === 'string' && node.src.length > 0) {
        imagesCount += 1;
        if (typeof node.alt === 'string' && node.alt.trim().length > 2) {
          imagesWithAlt += 1;
        }
      }
      for (const k of Object.keys(node)) {
        walk(node[k], k);
      }
    }
  };

  page.blocks.forEach((b) => walk(b.data));
  return {
    textContent: texts.join(' '),
    headings,
    imagesCount,
    imagesWithAlt,
  };
}

function localAnalyzeSeo(
  seo: PageSeoMeta,
  signals: ReturnType<typeof extractPageSignals>
): SeoReport {
  const checks: SeoReport['checks'] = [];
  let score = 0;
  const kw = seo.focusKeyphrase.trim().toLowerCase();
  const titleLen = seo.seoTitle.trim().length;
  const descLen = seo.metaDescription.trim().length;
  const wordCount = signals.textContent.trim().split(/\s+/).filter(Boolean).length;

  if (kw.length >= 2) {
    score += 10;
    checks.push({ id: 'kw-set', status: 'good', label: 'Focus keyphrase set', detail: `Targeting "${seo.focusKeyphrase.trim()}".` });
  } else {
    checks.push({ id: 'kw-set', status: 'poor', label: 'Focus keyphrase missing', detail: 'Set a target keyphrase to unlock full SEO scoring.' });
  }

  if (titleLen >= 40 && titleLen <= 62) {
    score += 15;
    checks.push({ id: 'title-len', status: 'good', label: 'SEO title length is optimal', detail: `${titleLen} characters (ideal: 40–62).` });
  } else if (titleLen > 0) {
    score += 7;
    checks.push({ id: 'title-len', status: 'ok', label: 'SEO title length needs tuning', detail: `${titleLen} characters — aim for 40–62 characters.` });
  } else {
    checks.push({ id: 'title-len', status: 'poor', label: 'SEO title is empty', detail: 'Write a compelling title tag for Google results.' });
  }

  if (kw && seo.seoTitle.toLowerCase().includes(kw)) {
    score += 15;
    checks.push({ id: 'kw-title', status: 'good', label: 'Keyphrase in SEO title', detail: 'Your focus keyphrase appears in the SEO title.' });
  } else if (kw) {
    checks.push({ id: 'kw-title', status: 'poor', label: 'Keyphrase missing from SEO title', detail: `Include "${seo.focusKeyphrase.trim()}" in your SEO title.` });
  }

  if (descLen >= 115 && descLen <= 165) {
    score += 15;
    checks.push({ id: 'desc-len', status: 'good', label: 'Meta description length is ideal', detail: `${descLen} characters (ideal: 115–165).` });
  } else if (descLen > 0) {
    score += 8;
    checks.push({ id: 'desc-len', status: 'ok', label: 'Meta description length needs tuning', detail: `${descLen} characters — target 115–165 characters.` });
  } else {
    checks.push({ id: 'desc-len', status: 'poor', label: 'Meta description is missing', detail: 'Add a summary so Google shows your custom snippet.' });
  }

  if (kw && seo.metaDescription.toLowerCase().includes(kw)) {
    score += 10;
    checks.push({ id: 'kw-desc', status: 'good', label: 'Keyphrase in meta description', detail: 'Matching terms get bolded in search results.' });
  } else if (kw) {
    checks.push({ id: 'kw-desc', status: 'ok', label: 'Keyphrase not in meta description', detail: `Mention "${seo.focusKeyphrase.trim()}" in your description.` });
  }

  if (wordCount >= 180) {
    score += 15;
    checks.push({ id: 'word-count', status: 'good', label: 'Strong content length', detail: `${wordCount} words detected on this page.` });
  } else if (wordCount >= 60) {
    score += 8;
    checks.push({ id: 'word-count', status: 'ok', label: 'Moderate content length', detail: `${wordCount} words — 180+ words ranks stronger.` });
  } else {
    checks.push({ id: 'word-count', status: 'poor', label: 'Thin page content', detail: `Only ${wordCount} words. Add descriptive copy.` });
  }

  if (signals.headings.length >= 2) {
    score += 10;
    checks.push({ id: 'headings', status: 'good', label: 'Clear heading hierarchy', detail: `${signals.headings.length} headings found.` });
  } else {
    score += 4;
    checks.push({ id: 'headings', status: 'ok', label: 'Add more section headings', detail: 'Use H1/H2 headings to structure your content.' });
  }

  if (signals.imagesCount === 0 || signals.imagesWithAlt === signals.imagesCount) {
    score += 10;
    checks.push({ id: 'img-alt', status: 'good', label: 'Image alt attributes complete', detail: signals.imagesCount ? `All ${signals.imagesCount} images have alt text.` : 'No missing alt attributes.' });
  } else {
    score += 4;
    checks.push({ id: 'img-alt', status: 'ok', label: 'Images missing alt text', detail: `${signals.imagesWithAlt}/${signals.imagesCount} images have alt attributes.` });
  }

  const clamped = Math.min(100, score);
  return {
    score: clamped,
    level: clamped >= 75 ? 'good' : clamped >= 45 ? 'ok' : 'poor',
    readability: wordCount >= 80 && signals.headings.length >= 2 ? 'Good' : 'Needs Improvement',
    wordCount,
    checks,
  };
}

interface SeoPluginsViewProps {
  project: SiteProject;
  onUpdatePageSeo: (pageId: string, seo: PageSeoMeta) => void;
  onUpdatePlugins: (plugins: PluginEntry[]) => void;
}

export const SeoPluginsView: React.FC<SeoPluginsViewProps> = ({
  project,
  onUpdatePageSeo,
  onUpdatePlugins,
}) => {
  const [subTab, setSubTab] = useState<'seo' | 'plugins'>('seo');
  const [selectedPageId, setSelectedPageId] = useState(project.activePageId);
  const [serpMode, setSerpMode] = useState<'desktop' | 'mobile'>('desktop');
  const [backendSynced, setBackendSynced] = useState(false);

  const plugins = project.plugins && project.plugins.length > 0 ? project.plugins : DEFAULT_PLUGINS;
  const page = project.pages.find((p) => p.id === selectedPageId) || project.pages[0];

  const seo: PageSeoMeta = useMemo(
    () =>
      page.seo || {
        focusKeyphrase: project.name.toLowerCase(),
        seoTitle: `${page.name} — ${project.name} | Modern Studio`,
        metaDescription: `Explore ${project.name} (${page.name}). Crafted for performance, clean design, and direct project inquiries.`,
        canonicalUrl: `https://${project.subdomain || 'kestrel'}.mywebsite.com/${page.id}`,
        noIndex: false,
      },
    [page, project.name, project.subdomain]
  );

  const signals = useMemo(() => extractPageSignals(page), [page]);
  const [report, setReport] = useState<SeoReport>(() => localAnalyzeSeo(seo, signals));

  useEffect(() => {
    // Immediate local score + real backend SEO audit sync
    setReport(localAnalyzeSeo(seo, signals));
    let cancelled = false;
    fetch('/api/seo/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: seo.seoTitle,
        description: seo.metaDescription,
        keyphrase: seo.focusKeyphrase,
        slug: page.id,
        ...signals,
      }),
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.score === 'number') {
          setReport(data);
          setBackendSynced(true);
        }
      })
      .catch(() => {
        if (!cancelled) setBackendSynced(false);
      });
    return () => {
      cancelled = true;
    };
  }, [seo, signals, page.id]);

  const updateSeoField = (patch: Partial<PageSeoMeta>) => {
    onUpdatePageSeo(page.id, { ...seo, ...patch });
  };

  const togglePlugin = (pluginId: string) => {
    const next = plugins.map((p) => (p.id === pluginId ? { ...p, installed: !p.installed } : p));
    onUpdatePlugins(next);
  };

  const updatePluginConfig = (pluginId: string, key: string, value: string) => {
    const next = plugins.map((p) =>
      p.id === pluginId ? { ...p, config: { ...p.config, [key]: value } } : p
    );
    onUpdatePlugins(next);
  };

  const scoreColor =
    report.level === 'good'
      ? 'text-success border-success'
      : report.level === 'ok'
      ? 'text-warning border-warning'
      : 'text-light-error border-light-error';

  const statusDot = (status: 'good' | 'ok' | 'poor') =>
    status === 'good'
      ? 'bg-emerald-500'
      : status === 'ok'
      ? 'bg-amber-500'
      : 'bg-red-500';

  const installedCount = plugins.filter((p) => p.installed).length;

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg md:px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto animate-kw-enter pb-24 md:pb-section">
      {/* Header & Sub-Tabs */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Kenweb SEO Pro &amp; Plugins
            </h1>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
              {backendSynced ? 'Backend Connected' : 'Local Engine'}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Real-time Yoast-style SEO scoring per page plus installable Google Analytics, Search Console, Sitemaps &amp; Schema plugins.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant self-start">
          <button
            type="button"
            onClick={() => setSubTab('seo')}
            className={`px-4 py-1.5 rounded font-body text-label-md transition-colors ${
              subTab === 'seo'
                ? 'bg-light-primary text-white shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            SEO Analyzer ({report.score}/100)
          </button>
          <button
            type="button"
            onClick={() => setSubTab('plugins')}
            className={`px-4 py-1.5 rounded font-body text-label-md transition-colors ${
              subTab === 'plugins'
                ? 'bg-light-primary text-white shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Plugins ({installedCount} Active)
          </button>
        </div>
      </section>

      {subTab === 'seo' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          {/* Left 7 cols: SEO Inputs + Live Google SERP Preview */}
          <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
            {/* Page Selector */}
            <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-[20px] text-light-primary">description</span>
                <span className="font-headline text-title-md text-light-on-surface">Analyzing Page:</span>
              </div>
              <select
                value={page.id}
                onChange={(e) => setSelectedPageId(e.target.value)}
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-1.5 font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              >
                {project.pages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.id})
                  </option>
                ))}
              </select>
            </div>

            {/* Live Google SERP Preview */}
            <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
              <div className="flex items-center justify-between">
                <span className="font-headline text-title-md text-light-on-surface">
                  Google Search Result Preview
                </span>
                <div className="flex items-center gap-1 bg-light-surface-container-low p-0.5 rounded border border-light-outline-variant text-[12px]">
                  <button
                    type="button"
                    onClick={() => setSerpMode('desktop')}
                    className={`px-2 py-0.5 rounded ${serpMode === 'desktop' ? 'bg-white text-light-primary font-semibold' : 'text-light-on-surface-variant'}`}
                  >
                    Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setSerpMode('mobile')}
                    className={`px-2 py-0.5 rounded ${serpMode === 'mobile' ? 'bg-white text-light-primary font-semibold' : 'text-light-on-surface-variant'}`}
                  >
                    Mobile
                  </button>
                </div>
              </div>

              <div
                className={`rounded border border-light-outline-variant bg-white p-gutter-lg flex flex-col gap-1 ${
                  serpMode === 'mobile' ? 'max-w-[360px]' : 'w-full'
                }`}
              >
                <span className="font-body text-[12px] text-emerald-700 truncate">
                  https://{project.subdomain || 'kestrel'}.mywebsite.com/{page.id}
                </span>
                <span className="font-body text-[18px] leading-snug text-[#1a0dab] font-normal hover:underline cursor-pointer">
                  {seo.seoTitle || `${page.name} — ${project.name}`}
                </span>
                <p className="font-body text-[13px] text-[#4d5156] leading-relaxed">
                  {seo.metaDescription || 'Add a meta description below to control how your site appears on Google.'}
                </p>
              </div>
            </section>

            {/* SEO Fields */}
            <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-md shadow-sm">
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md text-light-on-surface">
                  Focus Keyphrase
                </span>
                <input
                  type="text"
                  value={seo.focusKeyphrase}
                  onChange={(e) => updateSeoField({ focusKeyphrase: e.target.value })}
                  placeholder="e.g. portland timber architect"
                  className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-light-on-surface">SEO Title</span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    {seo.seoTitle.length} / 60 chars
                  </span>
                </div>
                <input
                  type="text"
                  value={seo.seoTitle}
                  onChange={(e) => updateSeoField({ seoTitle: e.target.value })}
                  className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
                <div className="h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      seo.seoTitle.length >= 40 && seo.seoTitle.length <= 62
                        ? 'bg-emerald-500'
                        : seo.seoTitle.length > 0
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (seo.seoTitle.length / 65) * 100)}%` }}
                  />
                </div>
              </label>

              <label className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-light-on-surface">
                    Meta Description
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    {seo.metaDescription.length} / 160 chars
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={seo.metaDescription}
                  onChange={(e) => updateSeoField({ metaDescription: e.target.value })}
                  className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                />
                <div className="h-1.5 rounded-full bg-light-surface-container overflow-hidden">
                  <div
                    className={`h-full transition-all ${
                      seo.metaDescription.length >= 115 && seo.metaDescription.length <= 165
                        ? 'bg-emerald-500'
                        : seo.metaDescription.length > 0
                        ? 'bg-amber-500'
                        : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, (seo.metaDescription.length / 165) * 100)}%` }}
                  />
                </div>
              </label>

              <label className="inline-flex items-center gap-2 pt-1 cursor-pointer font-body text-body-sm text-light-on-surface">
                <input
                  type="checkbox"
                  checked={Boolean(seo.noIndex)}
                  onChange={(e) => updateSeoField({ noIndex: e.target.checked })}
                  className="rounded border-light-outline-variant text-light-primary"
                />
                <span>Discourage search engines from indexing this page (noindex)</span>
              </label>
            </section>
          </div>

          {/* Right 5 cols: Yoast-Style Live Score & Traffic-Light Metrics */}
          <div className="lg:col-span-5 flex flex-col gap-gutter-lg">
            <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-lg shadow-sm">
              <div className="flex items-center gap-gutter-lg">
                <div
                  className={`w-20 h-20 rounded-full border-4 flex flex-col items-center justify-center shrink-0 ${scoreColor}`}
                >
                  <span className="font-headline text-headline-lg leading-none tabular-nums">
                    {report.score}
                  </span>
                  <span className="font-mono text-[10px] uppercase">/ 100</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-light-on-surface-variant">
                    SEO Health Level
                  </span>
                  <h2 className="font-headline text-headline-md text-light-on-surface">
                    {report.level === 'good'
                      ? 'Great SEO Score'
                      : report.level === 'ok'
                      ? 'Needs Optimization'
                      : 'Action Required'}
                  </h2>
                  <div className="flex flex-wrap gap-2 font-mono text-[11px] text-light-on-surface-variant">
                    <span>Readability: {report.readability}</span>
                    <span>·</span>
                    <span>{report.wordCount} words</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-headline text-label-md uppercase tracking-wider text-light-on-surface-variant">
                  Live Audit Checklist
                </span>
                <ul className="flex flex-col gap-gutter-sm">
                  {report.checks.map((c) => (
                    <li key={c.id} className="flex items-start gap-2.5">
                      <span className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${statusDot(c.status)}`} />
                      <div className="flex flex-col">
                        <span className="font-body text-label-md text-light-on-surface">{c.label}</span>
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {c.detail}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        </div>
      ) : (
        /* Plugin Marketplace */
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
          {plugins.map((plugin) => (
            <article
              key={plugin.id}
              className={`rounded-lg border ${
                plugin.installed ? 'border-light-primary' : 'border-light-outline-variant'
              } bg-light-surface-container-lowest p-gutter-xl flex flex-col justify-between gap-gutter-md shadow-sm`}
            >
              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm">
                    <span className="w-10 h-10 rounded-lg bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-[22px]">{plugin.icon}</span>
                    </span>
                    <div>
                      <span className="font-mono text-[10px] uppercase text-light-primary">
                        {plugin.category}
                      </span>
                      <h2 className="font-headline text-title-md text-light-on-surface">
                        {plugin.name}
                      </h2>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePlugin(plugin.id)}
                    className={
                      plugin.installed
                        ? 'px-3 py-1 rounded border border-success text-success bg-light-surface-container-low font-body text-label-sm hover:bg-light-error-container hover:text-light-error hover:border-light-error transition-colors'
                        : 'px-3 py-1 rounded bg-light-primary text-white font-body text-label-sm hover:bg-light-primary-container transition-colors'
                    }
                  >
                    {plugin.installed ? 'Installed' : 'Install'}
                  </button>
                </div>

                <p className="font-body text-body-md text-light-on-surface-variant">
                  {plugin.description}
                </p>

                {/* Plugin Configuration Fields when Installed */}
                {plugin.installed && (
                  <div className="rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                    {plugin.id === 'google-analytics' && (
                      <label className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface">
                          GA4 Measurement ID
                        </span>
                        <input
                          type="text"
                          value={plugin.config.measurementId || ''}
                          onChange={(e) => updatePluginConfig(plugin.id, 'measurementId', e.target.value)}
                          placeholder="G-XXXXXXXXXX"
                          className="rounded border border-light-outline-variant bg-white px-gutter-sm py-1.5 font-mono text-mono-sm"
                        />
                      </label>
                    )}
                    {plugin.id === 'google-search-console' && (
                      <label className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface">
                          Google Verification Meta Content
                        </span>
                        <input
                          type="text"
                          value={plugin.config.verificationCode || ''}
                          onChange={(e) => updatePluginConfig(plugin.id, 'verificationCode', e.target.value)}
                          placeholder="Paste verification code..."
                          className="rounded border border-light-outline-variant bg-white px-gutter-sm py-1.5 font-mono text-mono-sm"
                        />
                      </label>
                    )}
                    {plugin.id === 'xml-sitemap' && (
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                        <span className="text-success">Auto-included in ZIP export</span>
                        <div className="flex gap-3">
                          <a href="/api/seo/sitemap.xml" target="_blank" rel="noreferrer" className="text-light-primary hover:underline">
                            sitemap.xml ↗
                          </a>
                          <a href="/api/seo/robots.txt" target="_blank" rel="noreferrer" className="text-light-primary hover:underline">
                            robots.txt ↗
                          </a>
                        </div>
                      </div>
                    )}
                    {plugin.id === 'schema-jsonld' && (
                      <label className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface">Schema Type</span>
                        <select
                          value={plugin.config.schemaType || 'LocalBusiness'}
                          onChange={(e) => updatePluginConfig(plugin.id, 'schemaType', e.target.value)}
                          className="rounded border border-light-outline-variant bg-white px-gutter-sm py-1.5 font-body text-body-sm"
                        >
                          <option value="LocalBusiness">LocalBusiness</option>
                          <option value="Organization">Organization</option>
                          <option value="ProfessionalService">ProfessionalService</option>
                          <option value="SoftwareApplication">SoftwareApplication</option>
                        </select>
                      </label>
                    )}
                    {plugin.id === 'meta-pixel' && (
                      <label className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface">Meta Pixel ID</span>
                        <input
                          type="text"
                          value={plugin.config.pixelId || ''}
                          onChange={(e) => updatePluginConfig(plugin.id, 'pixelId', e.target.value)}
                          placeholder="123456789012345"
                          className="rounded border border-light-outline-variant bg-white px-gutter-sm py-1.5 font-mono text-mono-sm"
                        />
                      </label>
                    )}
                    {plugin.id === 'cookie-consent' && (
                      <label className="flex flex-col gap-1">
                        <span className="font-body text-body-sm text-light-on-surface">Banner Message</span>
                        <input
                          type="text"
                          value={plugin.config.message || ''}
                          onChange={(e) => updatePluginConfig(plugin.id, 'message', e.target.value)}
                          className="rounded border border-light-outline-variant bg-white px-gutter-sm py-1.5 font-body text-body-sm"
                        />
                      </label>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};
