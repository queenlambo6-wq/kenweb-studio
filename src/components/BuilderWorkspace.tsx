import React, { useMemo, useState } from 'react';
import {
  BlockCatalogItem,
  BlockCategory,
  BlockInstance,
  BlockStyle,
  BlockVariant,
  MediaItem,
  PageData,
  SavedUserBlock,
  SiteProject,
  ViewportMode,
} from '../types/studio';
import { BLOCK_CATALOG, BLOCK_CATEGORIES } from '../data/catalog';
import { BlockRenderer } from './BlockRenderer';
import { BlockInspector } from './BlockInspector';
import { DEFAULT_WIDGETS } from './WidgetsModal';
import { BlockPreviewModal } from './BlockPreviewModal';

interface BuilderWorkspaceProps {
  project: SiteProject;
  activePage: PageData;
  viewport: ViewportMode;
  previewMode: boolean;
  pagesDrawerOpen: boolean;
  blockDrawerOpen: boolean;
  selectedBlockId: string | null;
  userBlocks: SavedUserBlock[];
  onClosePagesDrawer: () => void;
  onToggleBlockDrawer: (force?: boolean) => void;
  onSelectBlock: (blockId: string | null) => void;
  onSelectPage: (pageId: string) => void;
  onCreatePage: (name: string) => void;
  onDeletePage: (pageId: string) => void;
  onInsertBlock: (variant: BlockVariant) => void;
  onInsertUserBlock: (saved: SavedUserBlock) => void;
  onMoveBlock: (blockId: string, dir: -1 | 1) => void;
  onRemoveBlock: (blockId: string) => void;
  onSaveUserBlock: (block: BlockInstance) => void;
  onUpdateBlockStyle: (blockId: string, patch: Partial<BlockStyle>) => void;
  onUpdateBlockData: (blockId: string, patch: (prev: Record<string, any>) => Record<string, any>) => void;
  onOpenMedia: (blockId: string, fieldPath: string, media: MediaItem) => void;
  onOpenWidgets: () => void;
}

export const BuilderWorkspace: React.FC<BuilderWorkspaceProps> = ({
  project,
  activePage,
  viewport,
  previewMode,
  pagesDrawerOpen,
  blockDrawerOpen,
  selectedBlockId,
  userBlocks,
  onClosePagesDrawer,
  onToggleBlockDrawer,
  onSelectBlock,
  onSelectPage,
  onCreatePage,
  onDeletePage,
  onInsertBlock,
  onInsertUserBlock,
  onMoveBlock,
  onRemoveBlock,
  onSaveUserBlock,
  onUpdateBlockStyle,
  onUpdateBlockData,
  onOpenMedia,
  onOpenWidgets,
}) => {
  const [activeCategory, setActiveCategory] = useState<BlockCategory | 'User Blocks' | 'Extensions'>('Header');
  const [searchQuery, setSearchQuery] = useState('');
  const [addingPage, setAddingPage] = useState(false);
  const [newPageName, setNewPageName] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewCatalogItem, setPreviewCatalogItem] = useState<BlockCatalogItem | null>(null);
  const widgets = project.widgets || DEFAULT_WIDGETS;

  const selectedBlock = useMemo(
    () => activePage.blocks.find((b) => b.id === selectedBlockId) || null,
    [activePage.blocks, selectedBlockId]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      return BLOCK_CATALOG.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q) ||
          b.desc.toLowerCase().includes(q)
      );
    }
    return BLOCK_CATALOG.filter((b) => b.category === activeCategory);
  }, [activeCategory, searchQuery]);

  const frameWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
      ? 'max-w-[768px]'
      : 'max-w-full';

  const handleCreatePageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPageName.trim();
    if (!trimmed) return;
    onCreatePage(trimmed);
    setNewPageName('');
    setAddingPage(false);
  };

  return (
    <div className={`flex-1 flex relative overflow-hidden ${previewMode ? 'preview-mode' : ''}`}>
      {/* Left Slide-Out: Site Pages & Project Manager Drawer (responsive overlay on mobile) */}
      {pagesDrawerOpen && !previewMode && (
        <aside className="fixed md:static inset-y-12 left-0 w-64 shrink-0 bg-light-surface-container-low border-r border-light-outline-variant flex flex-col justify-between p-gutter-lg z-30 shadow-xl md:shadow-none overflow-y-auto pb-20 md:pb-gutter-lg">
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-md text-light-on-surface">Site Pages</h2>
              <button
                type="button"
                onClick={onClosePagesDrawer}
                aria-label="Close pages drawer"
                className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
                {project.name}
              </span>
              <ul className="flex flex-col gap-gutter-xs">
                {project.pages.map((page) => {
                  const isActive = page.id === activePage.id;
                  return (
                    <li key={page.id} className="flex items-center gap-gutter-xs group">
                      <button
                        type="button"
                        onClick={() => onSelectPage(page.id)}
                        className={
                          isActive
                            ? 'flex-1 flex items-center justify-between px-gutter-md py-gutter-sm rounded bg-light-surface-container-lowest border border-light-primary text-light-primary font-body text-label-md'
                            : 'flex-1 flex items-center justify-between px-gutter-md py-gutter-sm rounded hover:bg-light-surface-container text-light-on-surface font-body text-label-md'
                        }
                      >
                        <span className="truncate">{page.name}</span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant ml-2">
                          {page.id}
                        </span>
                      </button>
                      {page.id !== 'index.html' && (
                        <button
                          type="button"
                          onClick={() => onDeletePage(page.id)}
                          aria-label={`Delete ${page.name}`}
                          className="opacity-0 group-hover:opacity-100 p-1 rounded text-light-on-surface-variant hover:text-light-error transition-opacity"
                        >
                          <span className="material-symbols-outlined text-[16px]">delete</span>
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {addingPage ? (
              <form onSubmit={handleCreatePageSubmit} className="flex flex-col gap-gutter-xs">
                <input
                  type="text"
                  autoFocus
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  placeholder="Page name (e.g. Pricing)"
                  className="rounded border border-light-primary bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface focus:outline-none"
                />
                <div className="flex items-center gap-gutter-xs">
                  <button
                    type="submit"
                    className="flex-1 px-gutter-sm py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-sm"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAddingPage(false);
                      setNewPageName('');
                    }}
                    className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-sm"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingPage(true)}
                className="w-full inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  note_add
                </span>
                <span>Create New Page</span>
              </button>
            )}
          </div>

          <div className="pt-gutter-lg border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
              <span>Theme</span>
              <span className="font-mono text-mono-sm text-light-on-surface">{project.theme}</span>
            </div>
            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
              <span>Storage</span>
              <span className="font-mono text-mono-sm text-light-on-surface">Offline Local</span>
            </div>
          </div>
        </aside>
      )}

      {/* Center: Live Editable Website Canvas */}
      <main
        className="flex-1 studio-canvas-bg p-3 sm:p-gutter-lg md:p-gutter-xl overflow-y-auto flex justify-center items-start pb-24 md:pb-gutter-xl"
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragOver(false);
          const variant = e.dataTransfer.getData('text/kenweb-variant') as BlockVariant;
          if (variant) onInsertBlock(variant);
        }}
      >
        <div
          style={
            {
              '--kw-heading-font': `"${project.headingFont || 'Outfit'}", sans-serif`,
              '--kw-body-font': `"${project.bodyFont || 'Source Sans 3'}", sans-serif`,
            } as React.CSSProperties
          }
          className={`kw-canvas-typography w-full ${frameWidthClass} relative bg-light-surface-container-lowest border ${
            viewport === 'mobile'
              ? 'rounded-[28px] border-[6px] border-light-inverse-surface shadow-2xl'
              : viewport === 'tablet'
              ? 'rounded-xl border-2 border-light-outline-variant shadow-xl'
              : 'rounded shadow-md'
          } ${
            isDragOver ? 'border-light-primary ring-2 ring-light-primary/30' : 'border-light-outline-variant'
          } overflow-hidden transition-all duration-surface-enter`}
        >
          {/* Realistic Mobile Status Bar inside Phone Bezel */}
          {viewport === 'mobile' && (
            <div className="h-7 bg-light-inverse-surface text-white px-5 flex items-center justify-between text-[11px] font-mono">
              <span>9:41</span>
              <span className="w-16 h-3.5 rounded-full bg-black/50" />
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">wifi</span>
                <span className="material-symbols-outlined text-[13px]">battery_full</span>
              </span>
            </div>
          )}

          {/* Live Top Announcement Bar Widget */}
          {widgets.announcementBar.enabled && (
            <div
              style={{ backgroundColor: widgets.announcementBar.bgColor }}
              className="px-gutter-lg py-2 text-white flex flex-wrap items-center justify-center gap-gutter-sm text-center font-body text-body-sm"
            >
              <span>{widgets.announcementBar.text}</span>
              {widgets.announcementBar.ctaLabel && (
                <a
                  href={widgets.announcementBar.ctaHref || '#contact'}
                  onClick={(e) => {
                    if (!previewMode) {
                      e.preventDefault();
                      onOpenWidgets();
                    }
                  }}
                  className="px-2.5 py-0.5 rounded bg-white/20 hover:bg-white/30 font-semibold text-[12px]"
                >
                  {widgets.announcementBar.ctaLabel}
                </a>
              )}
            </div>
          )}

          <div className="flex flex-col">
            {activePage.blocks.length === 0 ? (
              <div className="p-12 md:p-16 text-center flex flex-col items-center gap-gutter-md bg-light-surface-container-lowest">
                <span className="material-symbols-outlined text-[40px] text-light-primary">
                  dashboard_customize
                </span>
                <h2 className="font-headline text-headline-lg text-light-on-surface">
                  Blank Canvas — Ready to Build
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                  Start from scratch by adding a menu, hero header, or content section below — or drag any block from the right drawer.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-gutter-sm pt-gutter-sm">
                  {(
                    [
                      { variant: 'menu-clean', label: '+ Navigation Menu', icon: 'menu' },
                      { variant: 'hdr-split', label: '+ Split Hero', icon: 'view_quilt' },
                      { variant: 'hdr-cover', label: '+ Cover Hero', icon: 'image' },
                      { variant: 'feat-3col', label: '+ Features Grid', icon: 'grid_view' },
                      { variant: 'ftr-columns', label: '+ 4-Col Footer', icon: 'call_to_action' },
                    ] as const
                  ).map((q) => (
                    <button
                      key={q.variant}
                      type="button"
                      onClick={() => onInsertBlock(q.variant)}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-label-md hover:border-light-primary hover:bg-light-surface-container-lowest transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px] text-light-primary">{q.icon}</span>
                      {q.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activePage.blocks.map((block, idx) => (
                <BlockRenderer
                  key={block.id}
                  block={block}
                  index={idx}
                  total={activePage.blocks.length}
                  viewport={viewport}
                  previewMode={previewMode}
                  isSelected={block.id === selectedBlockId}
                  onSelect={(id) => onSelectBlock(id)}
                  onMove={onMoveBlock}
                  onRemove={onRemoveBlock}
                  onSaveUserBlock={onSaveUserBlock}
                  onUpdateData={onUpdateBlockData}
                  onOpenMedia={onOpenMedia}
                />
              ))
            )}
          </div>

          {/* Live Floating WhatsApp Widget Preview inside Canvas */}
          {widgets.whatsapp.enabled && (
            <div
              className={`sticky bottom-4 z-20 px-4 pb-3 flex pointer-events-none ${
                widgets.whatsapp.position === 'bottom-left' ? 'justify-start' : 'justify-end'
              }`}
            >
              <a
                href={`https://wa.me/${widgets.whatsapp.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                  widgets.whatsapp.message
                )}`}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  if (!previewMode) {
                    e.preventDefault();
                    onOpenWidgets();
                  }
                }}
                style={{ backgroundColor: widgets.whatsapp.color }}
                className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-white font-body text-label-md shadow-lg hover:scale-105 transition-transform"
              >
                <span className="material-symbols-outlined text-[18px]">chat</span>
                <span>{widgets.whatsapp.label}</span>
              </a>
            </div>
          )}
        </div>
      </main>

      {/* Right Side: Block Style Inspector OR Drag Block to Page Drawer */}
      {!previewMode && selectedBlock ? (
        <div className="fixed md:static inset-y-12 right-0 z-30 flex shadow-2xl md:shadow-none">
          <BlockInspector
            block={selectedBlock}
            onUpdateStyle={onUpdateBlockStyle}
            onUpdateData={onUpdateBlockData}
            onClose={() => onSelectBlock(null)}
          />
        </div>
      ) : (
        blockDrawerOpen && !previewMode && (
          <aside className="fixed md:static inset-y-12 right-0 w-[330px] xl:w-[440px] max-w-[92vw] shrink-0 bg-light-surface-container-low border-l border-light-outline-variant flex z-30 shadow-2xl md:shadow-none overflow-hidden pb-14 md:pb-0">
          {/* Middle: Search + Block Thumbnails Grid */}
          <div className="flex-1 flex flex-col min-w-0 border-r border-light-outline-variant">
            <div className="p-gutter-md bg-light-surface-container-lowest border-b border-light-outline-variant flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <h2 className="font-headline text-title-md text-light-on-surface">
                  Drag Block to Page
                </h2>
                <button
                  type="button"
                  onClick={() => onToggleBlockDrawer(false)}
                  aria-label="Close block drawer"
                  className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-surface-container"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <label className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-2.5 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search blocks..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-8 pr-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
                />
              </label>
            </div>

            <div className="p-gutter-md overflow-y-auto flex-1">
              <div className="flex items-center justify-between mb-gutter-md">
                <span className="font-headline text-title-md text-light-on-surface">
                  {searchQuery.trim() ? 'Search Results' : activeCategory}
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Click or drag to add
                </span>
              </div>

              {activeCategory === 'User Blocks' && !searchQuery.trim() ? (
                <div className="grid grid-cols-1 gap-gutter-md">
                  {userBlocks.length === 0 ? (
                    <div className="rounded border border-dashed border-light-outline-variant p-gutter-lg text-center font-body text-body-sm text-light-on-surface-variant">
                      No saved user blocks yet. Hover any canvas block and click the bookmark icon to save it here.
                    </div>
                  ) : (
                    userBlocks.map((ub) => (
                      <div
                        key={ub.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => onInsertUserBlock(ub)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onInsertUserBlock(ub);
                          }
                        }}
                        className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-gutter-xs cursor-pointer hover:border-light-primary transition-colors duration-state-change"
                      >
                        <div className="flex items-center justify-between">
                          <h3 className="font-headline text-title-md text-light-on-surface">{ub.name}</h3>
                          <span className="font-mono text-mono-sm text-light-primary">{ub.category}</span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          Saved custom block · Click to insert
                        </p>
                      </div>
                    ))
                  )}
                </div>
              ) : activeCategory === 'Extensions' && !searchQuery.trim() ? (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-primary">OFFLINE PACKS</span>
                  <h3 className="font-headline text-title-md text-light-on-surface">Kenweb 5 Core Pack</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    All 16 block categories, local media uploader, and static ZIP exporter are installed and active offline.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-gutter-md">
                  {filteredCatalog.map((item) => (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/kenweb-variant', item.id);
                      }}
                      onClick={() => onInsertBlock(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onInsertBlock(item.id);
                        }
                      }}
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-md flex flex-col gap-gutter-sm cursor-pointer hover:border-light-primary transition-colors duration-state-change"
                    >
                      <div className="h-16 rounded bg-light-surface-container-low border border-light-outline-variant p-gutter-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                          <span className="w-16 h-2 rounded bg-light-outline-variant" />
                          <span className="font-mono text-mono-sm text-light-primary">{item.badge}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-gutter-xs">
                          <span className="h-5 rounded bg-light-surface-container-lowest border border-light-outline-variant" />
                          <span className="h-5 rounded bg-light-surface-container-lowest border border-light-outline-variant" />
                          <span className="h-5 rounded bg-light-surface-container-lowest border border-light-outline-variant" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <h3 className="font-headline text-title-md text-light-on-surface truncate">{item.title}</h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewCatalogItem(item);
                            }}
                            title="Preview block before adding"
                            className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-[11px] hover:border-light-primary hover:text-light-primary"
                          >
                            <span className="material-symbols-outlined text-[13px]">visibility</span>
                            Preview
                          </button>
                          <span className="material-symbols-outlined text-[18px] text-light-primary" aria-hidden="true">
                            add_circle
                          </span>
                        </div>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Far Right: Block Categories Rail */}
          <nav
            aria-label="Block categories"
            className="w-36 shrink-0 bg-light-surface-container-lowest flex flex-col justify-between overflow-y-auto"
          >
            <ul className="flex flex-col py-gutter-sm">
              {BLOCK_CATEGORIES.map((cat) => {
                const isActive = cat === activeCategory && !searchQuery.trim();
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        setActiveCategory(cat);
                      }}
                      className={
                        isActive
                          ? 'w-full text-left px-gutter-md py-gutter-xs bg-light-primary text-light-on-primary font-body text-label-md transition-colors duration-state-change'
                          : 'w-full text-left px-gutter-md py-gutter-xs text-light-on-surface hover:bg-light-surface-container font-body text-body-md transition-colors duration-state-change'
                      }
                    >
                      {cat}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="p-gutter-sm pb-20 border-t border-light-outline-variant flex flex-col gap-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('Extensions');
                }}
                className={`text-left px-gutter-sm py-gutter-xs rounded font-body text-label-md ${
                  activeCategory === 'Extensions'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                Extensions
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('User Blocks');
                }}
                className={`text-left px-gutter-sm py-gutter-xs rounded font-body text-label-md flex items-center justify-between ${
                  activeCategory === 'User Blocks'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container'
                }`}
              >
                <span>User Blocks</span>
                {userBlocks.length > 0 && (
                  <span className="font-mono text-[11px]">{userBlocks.length}</span>
                )}
              </button>
            </div>
          </nav>
        </aside>
        )
      )}

      {/* Bottom-Right Floating Action Button (Toggle Block Drawer) */}
      {!previewMode && (
        <button
          type="button"
          onClick={() => {
            if (selectedBlock) {
              onSelectBlock(null);
              onToggleBlockDrawer(true);
            } else {
              onToggleBlockDrawer();
            }
          }}
          aria-label="Toggle block library drawer"
          className="fixed bottom-16 md:bottom-5 right-4 md:right-5 z-30 w-12 h-12 rounded-full bg-brand-cyan text-light-on-primary border border-light-primary shadow-lg flex items-center justify-center hover:bg-light-primary transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
            {blockDrawerOpen && !selectedBlock ? 'close' : 'add'}
          </span>
        </button>
      )}
      <BlockPreviewModal
        item={previewCatalogItem}
        onClose={() => setPreviewCatalogItem(null)}
        onAdd={(variant) => onInsertBlock(variant)}
      />
    </div>
  );
};
