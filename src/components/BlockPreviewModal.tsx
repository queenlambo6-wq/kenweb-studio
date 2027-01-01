import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { BlockCatalogItem, BlockVariant, ViewportMode } from '../types/studio';
import { createBlockFromVariant } from '../data/catalog';
import { BlockRenderer } from './BlockRenderer';

interface BlockPreviewModalProps {
  item: BlockCatalogItem | null;
  onClose: () => void;
  onAdd: (variant: BlockVariant) => void;
}

export const BlockPreviewModal: React.FC<BlockPreviewModalProps> = ({
  item,
  onClose,
  onAdd,
}) => {
  const [vp, setVp] = useState<ViewportMode>('desktop');

  const previewBlock = useMemo(() => {
    if (!item) return null;
    return createBlockFromVariant(item.id);
  }, [item]);

  if (!item || !previewBlock) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/70 backdrop-blur-sm p-gutter-md md:p-gutter-xl"
      role="dialog"
      aria-modal="true"
      aria-labelledby="block-preview-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden flex flex-col animate-kw-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container font-mono text-[11px]">
              {item.category}
            </span>
            <h2 id="block-preview-title" className="font-headline text-title-md text-light-on-surface">
              {item.title} — Live Preview
            </h2>
          </div>

          <div className="flex items-center gap-gutter-sm">
            <div className="flex items-center gap-1 bg-light-surface-container-lowest p-1 rounded border border-light-outline-variant">
              <button
                type="button"
                onClick={() => setVp('desktop')}
                className={`px-2 py-0.5 rounded font-body text-label-sm ${
                  vp === 'desktop' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setVp('mobile')}
                className={`px-2 py-0.5 rounded font-body text-label-sm ${
                  vp === 'mobile' ? 'bg-light-primary text-white' : 'text-light-on-surface-variant'
                }`}
              >
                Mobile
              </button>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close block preview"
              className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto studio-canvas-bg p-gutter-lg flex justify-center items-start">
          <div
            className={`w-full ${
              vp === 'mobile' ? 'max-w-[390px] rounded-[24px] border-4 border-light-inverse-surface' : 'max-w-full rounded border border-light-outline-variant'
            } bg-light-surface-container-lowest overflow-hidden shadow-lg preview-mode`}
          >
            <BlockRenderer
              block={previewBlock}
              index={0}
              total={1}
              viewport={vp}
              previewMode={true}
              isSelected={false}
              onSelect={() => {}}
              onMove={() => {}}
              onRemove={() => {}}
              onSaveUserBlock={() => {}}
              onUpdateData={() => {}}
              onOpenMedia={() => {}}
            />
          </div>
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-light-on-surface-variant">{item.desc}</p>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md"
            >
              Close
            </button>
            <button
              type="button"
              onClick={() => {
                onAdd(item.id);
                onClose();
              }}
              className="inline-flex items-center gap-1 px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              Add to Page
            </button>
          </div>
        </footer>
      </div>
    </div>,
    document.body
  );
};
