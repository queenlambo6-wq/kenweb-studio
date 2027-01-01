import React, { useMemo, useState } from 'react';
import { BLOCK_CATALOG, BLOCK_CATEGORIES } from '../data/catalog';
import { BlockCatalogItem, BlockCategory, BlockVariant } from '../types/studio';
import { BlockPreviewModal } from './BlockPreviewModal';

interface BlockLibraryViewProps {
  activePageId: string;
  userBlockCount: number;
  onAddBlock: (variant: BlockVariant, title: string) => void;
  onOpenBuilder: () => void;
}

export const BlockLibraryView: React.FC<BlockLibraryViewProps> = ({
  activePageId,
  userBlockCount,
  onAddBlock,
  onOpenBuilder,
}) => {
  const [activeCat, setActiveCat] = useState<'All' | BlockCategory>('All');
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<BlockCatalogItem | null>(null);

  const categories: ('All' | BlockCategory)[] = ['All', ...BLOCK_CATEGORIES];

  const filteredBlocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLOCK_CATALOG.filter((b) => {
      const matchCat = activeCat === 'All' || b.category === activeCat;
      const matchQ =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.desc.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [activeCat, search]);

  const handleInsert = (variant: BlockVariant, title: string) => {
    onAddBlock(variant, title);
    setToastMsg(`Inserted "${title}" at the bottom of ${activePageId}.`);
  };

  const renderWireframe = (layout: string) => {
    if (layout === 'cols3') {
      return (
        <div className="grid grid-cols-3 gap-gutter-xs h-16">
          <span className="rounded bg-light-surface-container-lowest border border-light-outline-variant" />
          <span className="rounded bg-light-surface-container-lowest border border-light-outline-variant" />
          <span className="rounded bg-light-surface-container-lowest border border-light-outline-variant" />
        </div>
      );
    }
    if (layout === 'cols2' || layout === 'split') {
      return (
        <div className="grid grid-cols-2 gap-gutter-xs h-16">
          <span className="rounded bg-light-surface-container-lowest border border-light-outline-variant" />
          <span className="rounded bg-light-secondary-container border border-light-outline-variant" />
        </div>
      );
    }
    return (
      <div className="h-16 rounded bg-light-surface-container-lowest border border-light-outline-variant flex flex-col justify-center items-center gap-gutter-xs px-gutter-md">
        <span className="w-24 h-2 rounded bg-light-outline-variant" />
        <span className="w-16 h-2 rounded bg-light-primary" />
      </div>
    );
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Left Category Sidebar */}
      <aside className="w-56 shrink-0 bg-light-surface-container-lowest border-r border-light-outline-variant p-gutter-md flex flex-col justify-between overflow-y-auto">
        <div className="flex flex-col gap-gutter-xs">
          <span className="px-gutter-sm py-gutter-xs font-body text-label-sm text-light-on-surface-variant uppercase tracking-wider">
            Categories
          </span>
          <ul className="flex flex-col gap-gutter-xs">
            {categories.map((cat) => {
              const isActive = cat === activeCat;
              return (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className={
                      isActive
                        ? 'w-full text-left px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md transition-colors duration-state-change'
                        : 'w-full text-left px-gutter-md py-gutter-xs rounded text-light-on-surface hover:bg-light-surface-container-low font-body text-body-md transition-colors duration-state-change'
                    }
                  >
                    {cat}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-gutter-md border-t border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-body text-body-sm text-light-on-surface-variant">
            Saved User Blocks
          </span>
          <span className="font-mono text-mono-sm text-light-primary">
            {userBlockCount} custom {userBlockCount === 1 ? 'block' : 'blocks'}
          </span>
        </div>
      </aside>

      {/* Right Block Catalog */}
      <main className="flex-1 bg-light-surface-container-low p-gutter-xl flex flex-col gap-gutter-lg overflow-y-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              {activeCat === 'All' ? 'All Website Blocks' : `${activeCat} Blocks`}
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Select any pre-designed section to insert into your active Kenweb page.
            </p>
          </div>
          <label className="relative flex items-center w-full sm:w-72">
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
              placeholder="Filter 16 block categories..."
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-9 pr-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:border-light-primary"
            />
          </label>
        </div>

        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="rounded border border-success bg-light-surface-container-lowest px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md"
          >
            <span className="font-body text-body-md text-success">{toastMsg}</span>
            <div className="flex items-center gap-gutter-md">
              <button
                type="button"
                onClick={onOpenBuilder}
                className="font-body text-label-md text-light-primary hover:underline"
              >
                View in Builder
              </button>
              <button
                type="button"
                onClick={() => setToastMsg(null)}
                className="font-body text-label-md text-light-on-surface-variant hover:text-light-on-surface"
              >
                Close
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {filteredBlocks.map((item) => (
            <article
              key={item.id}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col justify-between gap-gutter-md h-full"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="p-gutter-sm rounded bg-light-surface-container-low border border-light-outline-variant">
                  {renderWireframe(item.wireframe)}
                </div>
                <div className="flex items-center justify-between gap-gutter-sm">
                  <h2 className="font-headline text-title-md text-light-on-surface">
                    {item.title}
                  </h2>
                  <span className="px-gutter-sm py-gutter-xs rounded bg-light-secondary-container text-light-on-secondary-container font-body text-label-sm shrink-0">
                    {item.category}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
              </div>
              <footer className="pt-gutter-sm border-t border-light-outline-variant flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    visibility
                  </span>
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleInsert(item.id, item.title)}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    add
                  </span>
                  Add to Page
                </button>
              </footer>
            </article>
          ))}
        </div>
      </main>
      <BlockPreviewModal
        item={previewItem}
        onClose={() => setPreviewItem(null)}
        onAdd={(variant) => {
          const found = BLOCK_CATALOG.find((b) => b.id === variant);
          handleInsert(variant, found?.title || 'Block');
        }}
      />
    </div>
  );
};
