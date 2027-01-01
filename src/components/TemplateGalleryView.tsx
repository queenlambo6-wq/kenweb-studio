import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { TEMPLATES } from '../data/templates';
import { TemplateDefinition, ViewportMode } from '../types/studio';
import { BlockRenderer } from './BlockRenderer';
import { generatePageHtml } from '../utils/exportSite';

interface TemplateGalleryViewProps {
  onSelectTemplate: (template: TemplateDefinition) => void;
  onStartBlank: () => void;
  onOpenBuilder: () => void;
}

const FILTERS = [
  { id: 'All', label: 'All Templates' },
  { id: 'SaaS', label: 'SaaS & AI' },
  { id: 'Business', label: 'Business' },
  { id: 'Agency', label: 'Agency' },
  { id: 'eCommerce', label: 'eCommerce' },
  { id: 'Hospitality', label: 'Hospitality' },
  { id: 'Portfolio', label: 'Portfolio' },
  { id: 'Health & Edu', label: 'Health & Edu' },
  { id: 'Events', label: 'Events' },
] as const;

export const TemplateGalleryView: React.FC<TemplateGalleryViewProps> = ({
  onSelectTemplate,
  onStartBlank,
  onOpenBuilder,
}) => {
  const [currentFilter, setCurrentFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [toastText, setToastText] = useState<string | null>(null);
  const [previewTpl, setPreviewTpl] = useState<TemplateDefinition | null>(null);
  const [previewVp, setPreviewVp] = useState<ViewportMode>('desktop');
  const [previewPageId, setPreviewPageId] = useState<string>('index.html');

  const previewProject = useMemo(() => {
    if (!previewTpl) return null;
    return previewTpl.buildProject();
  }, [previewTpl]);

  useEffect(() => {
    if (previewProject) {
      setPreviewPageId(previewProject.pages[0]?.id || 'index.html');
    }
  }, [previewProject]);

  useEffect(() => {
    if (!previewTpl) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreviewTpl(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewTpl]);

  const activePreviewPage = useMemo(() => {
    if (!previewProject) return null;
    return (
      previewProject.pages.find((p) => p.id === previewPageId) ||
      previewProject.pages[0] ||
      null
    );
  }, [previewProject, previewPageId]);

  const handleOpenInNewTab = () => {
    if (!previewProject || !activePreviewPage) return;
    const html = generatePageHtml(previewProject, activePreviewPage);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TEMPLATES.filter((t) => {
      const matchCat = currentFilter === 'All' || t.category === currentFilter;
      const matchSearch =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.desc.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.headingFont.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [currentFilter, search]);

  const handleUseTemplate = (tpl: TemplateDefinition) => {
    setPreviewTpl(null);
    onSelectTemplate(tpl);
    setToastText(`Loaded "${tpl.name}" (${tpl.headingFont} + ${tpl.bodyFont}) into Kenweb Builder.`);
    onOpenBuilder();
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg md:px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto animate-kw-enter pb-24 md:pb-section">
      {/* Page Header & Search */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              ThemeForest-Grade Template Marketplace
            </h1>
            <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
              {TEMPLATES.length} templates
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Every template comes with curated Google Font pairings, responsive layouts, customizable colors, logos, forms, and one-click ZIP export.
          </p>
        </div>

        <label className="relative flex items-center w-full md:w-72">
          <span
            className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by niche, name, or font..."
            className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
          />
        </label>
      </section>

      {/* Category Filter Chips */}
      <div className="flex flex-wrap items-center gap-gutter-xs" role="tablist" aria-label="Template categories">
        {FILTERS.map((f) => {
          const active = currentFilter === f.id;
          const count =
            f.id === 'All'
              ? TEMPLATES.length
              : TEMPLATES.filter((t) => t.category === f.id).length;
          return (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setCurrentFilter(f.id)}
              className={
                active
                  ? 'px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md transition-colors duration-state-change'
                  : 'px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors duration-state-change'
              }
            >
              {f.label} <span className="opacity-70 ml-0.5 text-[11px]">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Selection Toast */}
      {toastText && (
        <div
          role="status"
          aria-live="polite"
          className="rounded border border-success bg-light-surface-container-lowest px-gutter-lg py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md"
        >
          <div className="flex items-center gap-gutter-sm text-success font-body text-body-md">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              check_circle
            </span>
            <span>{toastText}</span>
          </div>
          <div className="flex items-center gap-gutter-md">
            <button
              type="button"
              onClick={onOpenBuilder}
              className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container"
            >
              Open in Builder
            </button>
            <button
              type="button"
              onClick={() => setToastText(null)}
              className="font-body text-label-md text-light-on-surface-variant hover:text-light-on-surface"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Template Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-xl items-stretch">
        {/* Blank Canvas Starter Card */}
        <article className="rounded-lg border-2 border-dashed border-light-outline-variant bg-light-surface-container-low overflow-hidden flex flex-col justify-between h-full hover:border-light-primary transition-colors">
          <div className="p-gutter-xl flex-1 flex flex-col items-center justify-center text-center gap-gutter-sm">
            <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">add</span>
            </span>
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Blank Canvas
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-xs">
              Start with a clean empty page and compose your site block by block with custom fonts, colors, logos, and buttons.
            </p>
          </div>
          <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-lowest flex items-center justify-between gap-gutter-sm">
            <span className="font-mono text-mono-sm text-light-on-surface-variant">Empty · 1 page</span>
            <button
              type="button"
              onClick={onStartBlank}
              className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors"
            >
              Create Blank
            </button>
          </footer>
        </article>

        {filteredTemplates.map((t) => (
          <article
            key={t.id}
            className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col justify-between h-full shadow-sm hover:border-light-primary transition-all group"
          >
            <div>
              <div className="relative border-b border-light-outline-variant bg-light-surface-container-low overflow-hidden">
                <img
                  src={t.img}
                  alt={`${t.name} template preview`}
                  loading="lazy"
                  className="w-full h-44 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-light-surface-container-lowest/95 border border-light-outline-variant font-mono text-[11px] text-light-on-surface">
                  {t.category}
                </span>
                {t.badge && (
                  <span
                    className="absolute top-3 right-3 px-2 py-0.5 rounded text-white font-mono text-[10px] font-semibold shadow-sm"
                    style={{ backgroundColor: t.accentColor }}
                  >
                    {t.badge}
                  </span>
                )}
              </div>
              <div className="p-gutter-lg flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2
                    className="text-[17px] font-bold text-light-on-surface truncate"
                    style={{ fontFamily: `"${t.headingFont}", sans-serif` }}
                  >
                    {t.name}
                  </h2>
                  <span
                    title={`Brand Accent: ${t.accentColor}`}
                    className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: t.accentColor }}
                  />
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px] text-light-primary">
                  <span>{t.headingFont} + {t.bodyFont}</span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                  {t.desc}
                </p>
              </div>
            </div>
            <footer className="px-gutter-lg py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-xs">
              <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                {t.blocksCount} blocks · {t.pagesCount}p
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setPreviewVp('desktop');
                    setPreviewTpl(t);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-sm hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[14px]">visibility</span>
                  Live Demo
                </button>
                <button
                  type="button"
                  onClick={() => handleUseTemplate(t)}
                  className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-body text-label-sm hover:bg-light-primary-container transition-colors"
                >
                  Use Template
                </button>
              </div>
            </footer>
          </article>
        ))}
      </section>

      {/* ThemeForest-Style Full Live Template Preview Modal (Portaled to document.body) */}
      {previewTpl &&
        previewProject &&
        activePreviewPage &&
        createPortal(
          <div
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 backdrop-blur-sm p-2 sm:p-gutter-md md:p-gutter-xl"
            role="dialog"
            aria-modal="true"
            aria-label={`${previewTpl.name} Live Demo`}
            onClick={() => setPreviewTpl(null)}
          >
            <div
              className="w-full max-w-6xl h-[92vh] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <header className="px-gutter-lg py-gutter-sm border-b border-white/10 bg-[#0F0F10] text-white flex flex-wrap items-center justify-between gap-gutter-sm shrink-0">
                <div className="flex items-center gap-gutter-sm min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: previewTpl.accentColor }}
                  />
                  <h2 className="font-headline text-title-md truncate">{previewTpl.name} — Live Demo</h2>
                  <span className="font-mono text-[11px] text-[#FB923C] hidden lg:inline">
                    {previewTpl.headingFont} + {previewTpl.bodyFont}
                  </span>
                </div>

                {/* Multi-page switcher inside Live Demo */}
                {previewProject.pages.length > 1 && (
                  <div className="flex items-center gap-1 bg-white/10 p-0.5 rounded">
                    {previewProject.pages.map((pg) => (
                      <button
                        key={pg.id}
                        type="button"
                        onClick={() => setPreviewPageId(pg.id)}
                        className={`px-2.5 py-1 rounded font-body text-[12px] transition-colors ${
                          pg.id === activePreviewPage.id
                            ? 'bg-[#EA580C] text-white font-semibold'
                            : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {pg.name}
                      </button>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm">
                  <div className="flex items-center gap-0.5 bg-white/10 p-0.5 rounded">
                    {(
                      [
                        { id: 'desktop', label: 'Desktop' },
                        { id: 'tablet', label: 'Tablet' },
                        { id: 'mobile', label: 'Mobile' },
                      ] as const
                    ).map((vp) => (
                      <button
                        key={vp.id}
                        type="button"
                        onClick={() => setPreviewVp(vp.id)}
                        className={`px-2 py-1 rounded font-body text-[12px] ${
                          previewVp === vp.id ? 'bg-[#EA580C] text-white font-semibold' : 'text-white/75 hover:text-white'
                        }`}
                      >
                        {vp.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenInNewTab}
                    title="Open standalone preview in a new browser tab"
                    className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-white/20 text-white font-body text-[12px] hover:border-[#FB923C]"
                  >
                    <span className="material-symbols-outlined text-[15px]">open_in_new</span>
                    New Tab
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUseTemplate(previewTpl)}
                    className="px-4 py-1.5 rounded bg-[#EA580C] text-white font-body text-label-md hover:bg-[#F97316] shadow-sm"
                  >
                    Use This Template
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(null)}
                    aria-label="Close live demo"
                    className="w-8 h-8 rounded inline-flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white"
                  >
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  </button>
                </div>
              </header>

              <div className="flex-1 overflow-y-auto studio-canvas-bg p-3 sm:p-gutter-lg flex justify-center items-start">
                <div
                  style={
                    {
                      '--kw-heading-font': `"${previewTpl.headingFont}", sans-serif`,
                      '--kw-body-font': `"${previewTpl.bodyFont}", sans-serif`,
                    } as React.CSSProperties
                  }
                  className={`kw-canvas-typography w-full ${
                    previewVp === 'mobile'
                      ? 'max-w-[390px] rounded-[28px] border-[6px] border-[#0F0F10] shadow-2xl'
                      : previewVp === 'tablet'
                      ? 'max-w-[768px] rounded-xl border-2 border-light-outline-variant shadow-xl'
                      : 'max-w-full rounded border border-light-outline-variant shadow-lg'
                  } bg-white overflow-hidden preview-mode transition-all`}
                >
                  {activePreviewPage.blocks.map((block, idx) => (
                    <BlockRenderer
                      key={block.id}
                      block={block}
                      index={idx}
                      total={activePreviewPage.blocks.length}
                      viewport={previewVp}
                      previewMode={true}
                      isSelected={false}
                      onSelect={() => {}}
                      onMove={() => {}}
                      onRemove={() => {}}
                      onSaveUserBlock={() => {}}
                      onUpdateData={() => {}}
                      onOpenMedia={() => {}}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </main>
  );
};
