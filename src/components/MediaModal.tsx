import React, { useEffect, useRef, useState } from 'react';
import { MediaItem, PageData, StoredAsset } from '../types/studio';
import { WORKSPACE_IMAGES } from '../data/catalog';

interface MediaModalProps {
  isOpen: boolean;
  media: MediaItem | null;
  pages: PageData[];
  assets: StoredAsset[];
  onUploadAsset?: (asset: StoredAsset) => void;
  onClose: () => void;
  onSave: (updated: MediaItem) => void;
}

export const MediaModal: React.FC<MediaModalProps> = ({
  isOpen,
  media,
  pages,
  assets,
  onUploadAsset,
  onClose,
  onSave,
}) => {
  const [src, setSrc] = useState(() => media?.src || WORKSPACE_IMAGES[0].src);
  const [alt, setAlt] = useState(() => media?.alt || '');
  const [title, setTitle] = useState(() => media?.title || '');
  const [link, setLink] = useState(() => media?.link || '');
  const [newWindow, setNewWindow] = useState(() => Boolean(media?.newWindow));
  const [stockQuery, setStockQuery] = useState('');
  const [stockResults, setStockResults] = useState<{ id: string; title: string; thumb: string; url: string }[]>([]);
  const [searchingStock, setSearchingStock] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSearchStock = async () => {
    setSearchingStock(true);
    try {
      const res = await fetch(`/api/stock/search?q=${encodeURIComponent(stockQuery)}&limit=8`);
      if (res.ok) {
        const data = await res.json();
        setStockResults(data.photos || []);
      }
    } finally {
      setSearchingStock(false);
    }
  };

  useEffect(() => {
    if (media) {
      setSrc(media.src || WORKSPACE_IMAGES[0].src);
      setAlt(media.alt || '');
      setTitle(media.title || '');
      setLink(media.link || '');
      setNewWindow(Boolean(media.newWindow));
    }
  }, [media]);

  if (!isOpen || !media) return null;

  const handleCycleImage = () => {
    const idx = WORKSPACE_IMAGES.findIndex((i) => i.src === src);
    const next = WORKSPACE_IMAGES[(idx + 1) % WORKSPACE_IMAGES.length];
    setSrc(next.src);
    if (!alt) setAlt(next.alt);
    if (!title) setTitle(next.title);
  };

  const handleLocalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        setSrc(reader.result);
        setTitle(cleanName);
        if (onUploadAsset) {
          onUploadAsset({
            id: `asset-${Date.now().toString(36)}`,
            name: cleanName,
            category: 'Uploaded',
            src: reader.result,
            alt: cleanName,
            isDemo: false,
            addedAt: new Date().toISOString(),
          });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    onSave({
      ...media,
      src,
      alt,
      title,
      link,
      newWindow,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="media-modal-title"
      onClick={onClose}
    >
      <div
        className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface w-full max-w-lg overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-md px-gutter-xl py-gutter-md border-b border-light-outline-variant">
          <h2 id="media-modal-title" className="font-headline text-headline-md text-light-on-surface">
            Media Image
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Media Image dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-gutter-xl flex flex-col gap-gutter-lg">
          {/* Image Row */}
          <div className="grid grid-cols-12 items-start gap-gutter-md">
            <span className="col-span-3 font-body text-label-md text-light-on-surface pt-gutter-xs">
              Image
            </span>
            <div className="col-span-9 flex items-start gap-gutter-md">
              <img
                src={src || WORKSPACE_IMAGES[0].src}
                alt={alt || 'Selected media preview'}
                className="w-36 h-24 object-cover rounded border border-light-outline-variant bg-light-surface-container-low shrink-0"
              />
              <div className="flex flex-col gap-gutter-xs">
                <button
                  type="button"
                  onClick={handleCycleImage}
                  className="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors duration-state-change"
                >
                  Change Image
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-sm hover:bg-light-surface-container-low transition-colors duration-state-change"
                >
                  Upload Local File
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLocalFileUpload}
                />
              </div>
            </div>
          </div>

          {/* Free Online Photo Search right inside Media Modal */}
          <div className="flex flex-col gap-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-sm">
            <span className="font-body text-label-sm text-light-on-surface">
              Search Free Online Photo Database
            </span>
            <div className="flex items-center gap-gutter-xs">
              <input
                type="text"
                value={stockQuery}
                onChange={(e) => setStockQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    void handleSearchStock();
                  }
                }}
                placeholder="Search coffee, architecture, studio..."
                className="flex-1 rounded border border-light-outline-variant bg-white px-2.5 py-1 font-body text-body-sm focus:outline-none focus:border-light-primary"
              />
              <button
                type="button"
                disabled={searchingStock}
                onClick={() => void handleSearchStock()}
                className="px-3 py-1 rounded bg-light-primary text-white font-body text-label-sm hover:bg-light-primary-container"
              >
                {searchingStock ? '...' : 'Search'}
              </button>
            </div>
            {stockResults.length > 0 && (
              <div className="flex items-center gap-gutter-xs overflow-x-auto pt-1">
                {stockResults.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    title={p.title}
                    onClick={() => {
                      setSrc(p.url);
                      setAlt(p.title);
                      setTitle(p.title);
                      if (onUploadAsset) {
                        onUploadAsset({
                          id: `stock-${p.id}`,
                          name: p.title.slice(0, 42),
                          category: 'Uploaded',
                          src: p.url,
                          alt: p.title,
                          isDemo: false,
                          addedAt: new Date().toISOString(),
                        });
                      }
                    }}
                    className={`shrink-0 w-16 h-12 rounded overflow-hidden border-2 ${
                      src === p.url ? 'border-light-primary' : 'border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <img src={p.thumb} alt={p.title} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Asset Vault Quick Picker */}
          {assets.length > 0 && (
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-light-on-surface">
                Choose from Asset Vault ({assets.length})
              </span>
              <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
                {assets.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => {
                      setSrc(a.src);
                      setAlt(a.alt);
                      setTitle(a.name);
                    }}
                    title={a.name}
                    className={`shrink-0 w-16 h-12 rounded overflow-hidden border-2 transition-colors ${
                      src === a.src ? 'border-light-primary' : 'border-light-outline-variant hover:border-light-primary'
                    }`}
                  >
                    <img src={a.src} alt={a.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Link Row */}
          <div className="grid grid-cols-12 items-start gap-gutter-md">
            <span className="col-span-3 font-body text-label-md text-light-on-surface pt-gutter-sm">
              Link
            </span>
            <div className="col-span-9 flex flex-col gap-gutter-sm">
              <input
                type="text"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="https:// or #anchor"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              />
              <div className="grid grid-cols-2 gap-gutter-sm">
                <select
                  aria-label="Select Page"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setLink(e.target.value);
                  }}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  <option value="">Select Page</option>
                  {pages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select Anchor"
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setLink(e.target.value);
                  }}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                >
                  <option value="">Select Anchor</option>
                  <option value="#services">#services</option>
                  <option value="#gallery">#gallery</option>
                  <option value="#team">#team</option>
                  <option value="#pricing">#pricing</option>
                  <option value="#contact">#contact</option>
                </select>
              </div>
              <label className="inline-flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={newWindow}
                  onChange={(e) => setNewWindow(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>Open in new window</span>
              </label>
            </div>
          </div>

          {/* Alt Row */}
          <div className="grid grid-cols-12 items-center gap-gutter-md">
            <label htmlFor="modal-alt-input" className="col-span-3 font-body text-label-md text-light-on-surface">
              Alt
            </label>
            <input
              id="modal-alt-input"
              type="text"
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              className="col-span-9 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>

          {/* Title Row */}
          <div className="grid grid-cols-12 items-center gap-gutter-md">
            <label htmlFor="modal-title-input" className="col-span-3 font-body text-label-md text-light-on-surface">
              Title
            </label>
            <input
              id="modal-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="col-span-9 rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </div>
        </div>

        <footer className="flex items-center justify-end gap-gutter-sm px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-lg py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:bg-light-surface-container"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container"
          >
            Save Changes
          </button>
        </footer>
      </div>
    </div>
  );
};
