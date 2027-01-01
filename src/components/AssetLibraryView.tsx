import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StoredAsset } from '../types/studio';

interface StockPhoto {
  id: string;
  title: string;
  author: string;
  thumb: string;
  url: string;
  width: number;
  height: number;
  source: string;
}

interface AssetLibraryViewProps {
  assets: StoredAsset[];
  onUploadAsset: (asset: StoredAsset) => void;
  onDeleteAsset: (assetId: string) => void;
  onInsertImageBlock: (asset: StoredAsset) => void;
}

const ASSET_CATS = ['All', 'Architecture', 'Lifestyle', 'Product', 'People', 'Uploaded'] as const;
const QUICK_TOPICS = ['Architecture', 'Coffee', 'Modern Office', 'Nature', 'Interior', 'Technology', 'Food', 'Minimalist'];

export const AssetLibraryView: React.FC<AssetLibraryViewProps> = ({
  assets,
  onUploadAsset,
  onDeleteAsset,
  onInsertImageBlock,
}) => {
  const [subTab, setSubTab] = useState<'vault' | 'online'>('online');
  const [filter, setFilter] = useState<string>('All');
  const [search, setSearch] = useState('');
  const [onlineQuery, setOnlineQuery] = useState('');
  const [stockPhotos, setStockPhotos] = useState<StockPhoto[]>([]);
  const [loadingStock, setLoadingStock] = useState(false);
  const [stockError, setStockError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const searchOnlinePhotos = useCallback(async (q: string) => {
    setLoadingStock(true);
    setStockError(null);
    try {
      const res = await fetch(`/api/stock/search?q=${encodeURIComponent(q)}&limit=16`);
      if (!res.ok) throw new Error('Search request failed');
      const data = await res.json();
      setStockPhotos(Array.isArray(data.photos) ? data.photos : []);
    } catch {
      setStockError('Could not reach the online photo database. Check that the Kenweb backend is running.');
    } finally {
      setLoadingStock(false);
    }
  }, []);

  useEffect(() => {
    if (subTab === 'online' && stockPhotos.length === 0) {
      void searchOnlinePhotos('');
    }
  }, [subTab, stockPhotos.length, searchOnlinePhotos]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assets.filter((a) => {
      const matchCat = filter === 'All' || a.category === filter;
      const matchQ = !q || a.name.toLowerCase().includes(q) || a.alt.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [assets, filter, search]);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          const item: StoredAsset = {
            id: `asset-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
            name: file.name.replace(/\.[^.]+$/, ''),
            category: 'Uploaded',
            src: reader.result,
            alt: file.name.replace(/\.[^.]+$/, ''),
            isDemo: false,
            addedAt: new Date().toISOString(),
          };
          onUploadAsset(item);
          setToast(`Saved "${item.name}" to your Asset Vault (included in ZIP exports).`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSaveOnlineToVault = (photo: StockPhoto) => {
    const item: StoredAsset = {
      id: `online-${photo.id}-${Date.now().toString(36)}`,
      name: photo.title.slice(0, 48),
      category: 'Uploaded',
      src: photo.url,
      alt: `${photo.title} — ${photo.author}`,
      isDemo: false,
      addedAt: new Date().toISOString(),
    };
    onUploadAsset(item);
    setToast(`Saved "${item.name}" to My Asset Vault!`);
  };

  const handleUseOnlineOnPage = (photo: StockPhoto) => {
    const item: StoredAsset = {
      id: `online-${photo.id}-${Date.now().toString(36)}`,
      name: photo.title.slice(0, 48),
      category: 'Uploaded',
      src: photo.url,
      alt: `${photo.title} — ${photo.author}`,
      isDemo: false,
      addedAt: new Date().toISOString(),
    };
    onUploadAsset(item);
    onInsertImageBlock(item);
    setToast(`Saved "${item.name}" and inserted it onto your active page!`);
  };

  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-gutter-lg md:px-gutter-xl py-section flex flex-col gap-gutter-xl overflow-y-auto animate-kw-enter pb-24 md:pb-section">
      {/* Header & Sub-Tab Switcher */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              Asset Vault &amp; Free Online Photos
            </h1>
            <span className="font-mono text-mono-sm px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
              {assets.length} saved
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Search and download royalty-free photos from our connected online database, or upload and manage your own local assets.
          </p>
        </div>

        <div className="flex items-center gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant self-start">
          <button
            type="button"
            onClick={() => setSubTab('online')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded font-body text-label-md transition-colors ${
              subTab === 'online'
                ? 'bg-light-primary text-white shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">travel_explore</span>
            Free Online Photos
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vault')}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded font-body text-label-md transition-colors ${
              subTab === 'vault'
                ? 'bg-light-primary text-white shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[16px]">photo_library</span>
            My Asset Vault ({assets.length})
          </button>
        </div>
      </section>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="rounded border border-success bg-light-surface-container-lowest px-gutter-lg py-gutter-sm flex items-center justify-between gap-gutter-md"
        >
          <span className="font-body text-body-md text-success">{toast}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="font-body text-label-md text-light-on-surface-variant"
          >
            Dismiss
          </button>
        </div>
      )}

      {subTab === 'online' ? (
        <div className="flex flex-col gap-gutter-lg">
          {/* Online Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void searchOnlinePhotos(onlineQuery);
            }}
            className="flex flex-col sm:flex-row gap-gutter-sm"
          >
            <label className="relative flex-1 flex items-center">
              <span className="material-symbols-outlined text-[20px] text-light-on-surface-variant absolute left-3 pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={onlineQuery}
                onChange={(e) => setOnlineQuery(e.target.value)}
                placeholder="Search millions of free online photos (e.g. architecture, coffee, workspace, nature)..."
                className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-gutter-md py-2.5 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary shadow-sm"
              />
            </label>
            <button
              type="submit"
              disabled={loadingStock}
              className="px-6 py-2.5 rounded-lg bg-light-primary text-white font-body text-label-lg hover:bg-light-primary-container transition-colors shadow-sm shrink-0 disabled:opacity-60"
            >
              {loadingStock ? 'Searching...' : 'Search Photos'}
            </button>
          </form>

          {/* Quick Topic Chips */}
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="font-mono text-[11px] text-light-on-surface-variant mr-1">Popular:</span>
            <button
              type="button"
              onClick={() => {
                setOnlineQuery('');
                void searchOnlinePhotos('');
              }}
              className={`px-2.5 py-1 rounded text-label-sm font-body border transition-colors ${
                onlineQuery === ''
                  ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                  : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
              }`}
            >
              Featured
            </button>
            {QUICK_TOPICS.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  setOnlineQuery(topic);
                  void searchOnlinePhotos(topic);
                }}
                className={`px-2.5 py-1 rounded text-label-sm font-body border transition-colors ${
                  onlineQuery.toLowerCase() === topic.toLowerCase()
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:border-light-primary'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          {stockError && (
            <div className="rounded border border-light-error bg-light-error-container px-gutter-lg py-gutter-sm font-body text-body-md text-light-on-error-container">
              {stockError}
            </div>
          )}

          {/* Online Photo Results Grid */}
          {loadingStock ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="h-56 rounded-lg border border-light-outline-variant bg-light-surface-container-low animate-pulse"
                />
              ))}
            </div>
          ) : (
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-lg">
              {stockPhotos.map((photo) => {
                const downloadHref = `/api/stock/download?url=${encodeURIComponent(photo.url)}&name=${encodeURIComponent(photo.title)}`;
                return (
                  <article
                    key={photo.id}
                    className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col justify-between shadow-sm hover:border-light-primary transition-colors group"
                  >
                    <div>
                      <div className="relative h-44 bg-light-surface-container-low border-b border-light-outline-variant overflow-hidden">
                        <img
                          src={photo.thumb}
                          alt={photo.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-light-inverse-surface/80 text-white font-mono text-[10px]">
                          {photo.source}
                        </span>
                      </div>
                      <div className="p-gutter-md flex flex-col gap-0.5">
                        <h3 className="font-headline text-label-lg text-light-on-surface truncate" title={photo.title}>
                          {photo.title}
                        </h3>
                        <span className="font-mono text-[11px] text-light-on-surface-variant truncate">
                          {photo.author} · {photo.width}×{photo.height}
                        </span>
                      </div>
                    </div>

                    <footer className="px-gutter-sm py-2 border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUseOnlineOnPage(photo)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2 py-1 rounded bg-light-primary text-white font-body text-[12px] font-semibold hover:bg-light-primary-container"
                      >
                        <span className="material-symbols-outlined text-[14px]">add</span>
                        Add to Page
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveOnlineToVault(photo)}
                        title="Save to Asset Vault"
                        className="p-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:text-light-primary"
                      >
                        <span className="material-symbols-outlined text-[16px]">bookmark_add</span>
                      </button>
                      <a
                        href={downloadHref}
                        download
                        title="Download image to your computer"
                        className="p-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:text-light-primary"
                      >
                        <span className="material-symbols-outlined text-[16px]">download</span>
                      </a>
                    </footer>
                  </article>
                );
              })}
            </section>
          )}
        </div>
      ) : (
        /* Local Asset Vault Tab */
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {ASSET_CATS.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFilter(cat)}
                    className={
                      active
                        ? 'px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md'
                        : 'px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary'
                    }
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-gutter-sm">
              <label className="relative flex items-center w-52">
                <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-2.5 pointer-events-none">
                  search
                </span>
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter vault..."
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest pl-8 pr-gutter-sm py-1.5 font-body text-body-sm"
                />
              </label>
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-1 px-gutter-md py-1.5 rounded bg-light-primary text-white font-body text-label-md hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                Upload
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>
          </div>

          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-lg">
            {filtered.map((asset) => (
              <article
                key={asset.id}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden flex flex-col justify-between shadow-sm hover:border-light-primary transition-colors"
              >
                <div>
                  <div className="relative h-40 bg-light-surface-container-low border-b border-light-outline-variant">
                    <img src={asset.src} alt={asset.alt} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-light-surface-container-lowest/90 border border-light-outline-variant font-mono text-[10px] text-light-on-surface">
                      {asset.category}
                    </span>
                  </div>
                  <div className="p-gutter-md flex flex-col gap-1">
                    <h2 className="font-headline text-title-md text-light-on-surface truncate">
                      {asset.name}
                    </h2>
                    <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                      {asset.alt}
                    </p>
                  </div>
                </div>
                <footer className="px-gutter-md py-gutter-sm border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onInsertImageBlock(asset);
                      setToast(`Added "${asset.name}" as an Image Frame block on your active page.`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-body text-label-sm hover:bg-light-primary-container"
                  >
                    <span className="material-symbols-outlined text-[14px]">add</span>
                    Add to Page
                  </button>
                  {!asset.isDemo && (
                    <button
                      type="button"
                      onClick={() => onDeleteAsset(asset.id)}
                      aria-label={`Delete ${asset.name}`}
                      className="p-1 rounded text-light-on-surface-variant hover:text-light-error"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  )}
                </footer>
              </article>
            ))}
          </section>
        </div>
      )}
    </main>
  );
};
