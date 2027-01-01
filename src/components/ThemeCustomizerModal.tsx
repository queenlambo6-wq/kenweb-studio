import React from 'react';
import { AVAILABLE_FONTS, BRAND_COLOR_SWATCHES, FONT_PAIRINGS } from '../data/fonts';

interface ThemeCustomizerModalProps {
  isOpen: boolean;
  headingFont: string;
  bodyFont: string;
  primaryColor: string;
  onChange: (patch: { headingFont?: string; bodyFont?: string; primaryColor?: string }) => void;
  onApplyPrimaryToBlocks: (color: string) => void;
  onClose: () => void;
}

export const ThemeCustomizerModal: React.FC<ThemeCustomizerModalProps> = ({
  isOpen,
  headingFont,
  bodyFont,
  primaryColor,
  onChange,
  onApplyPrimaryToBlocks,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/55 backdrop-blur-sm p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden flex flex-col animate-kw-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-xl py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">font_download</span>
            </span>
            <div>
              <h2 id="theme-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Site Fonts &amp; Global Theme
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Apply ThemeForest-grade typography pairings &amp; brand colors across your entire website
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close font customizer"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <div className="p-gutter-xl overflow-y-auto flex flex-col gap-gutter-xl">
          {/* Curated Font Pairings */}
          <section className="flex flex-col gap-gutter-sm">
            <span className="font-headline text-label-md uppercase tracking-wider text-light-on-surface">
              Curated Font Pairings
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
              {FONT_PAIRINGS.map((pair) => {
                const active = pair.headingFont === headingFont && pair.bodyFont === bodyFont;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() =>
                      onChange({ headingFont: pair.headingFont, bodyFont: pair.bodyFont })
                    }
                    className={`text-left rounded-lg border p-gutter-md transition-colors ${
                      active
                        ? 'border-2 border-light-primary bg-light-secondary-container/25'
                        : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-light-primary'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-[10px] uppercase text-light-primary">
                        {pair.styleTag}
                      </span>
                      {active && (
                        <span className="font-mono text-[10px] text-success font-semibold">Active</span>
                      )}
                    </div>
                    <div
                      className="text-[18px] font-bold text-light-on-surface leading-tight"
                      style={{ fontFamily: `"${pair.headingFont}", sans-serif` }}
                    >
                      {pair.name}
                    </div>
                    <div
                      className="text-[13px] text-light-on-surface-variant mt-0.5"
                      style={{ fontFamily: `"${pair.bodyFont}", sans-serif` }}
                    >
                      {pair.headingFont} + {pair.bodyFont}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Custom Font Overrides */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface">Heading Font</span>
              <select
                value={headingFont}
                onChange={(e) => onChange({ headingFont: e.target.value })}
                className="rounded border border-light-outline-variant bg-white px-gutter-md py-2 font-body text-body-md"
              >
                {AVAILABLE_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-body text-label-md text-light-on-surface">Body Font</span>
              <select
                value={bodyFont}
                onChange={(e) => onChange({ bodyFont: e.target.value })}
                className="rounded border border-light-outline-variant bg-white px-gutter-md py-2 font-body text-body-md"
              >
                {AVAILABLE_FONTS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </label>
          </section>

          {/* Global Brand Accent Color */}
          <section className="flex flex-col gap-gutter-sm pt-gutter-md border-t border-light-outline-variant">
            <div className="flex items-center justify-between">
              <span className="font-headline text-label-md uppercase tracking-wider text-light-on-surface">
                Global Brand Accent Color
              </span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                {primaryColor.toUpperCase()}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLOR_SWATCHES.map((sw) => (
                <button
                  key={sw.hex}
                  type="button"
                  title={sw.name}
                  onClick={() => {
                    onChange({ primaryColor: sw.hex });
                    onApplyPrimaryToBlocks(sw.hex);
                  }}
                  className={`w-9 h-9 rounded-full border-2 transition-transform hover:scale-110 ${
                    primaryColor.toLowerCase() === sw.hex.toLowerCase()
                      ? 'border-light-on-surface ring-2 ring-offset-2 ring-light-primary'
                      : 'border-white shadow'
                  }`}
                  style={{ backgroundColor: sw.hex }}
                />
              ))}
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low cursor-pointer font-mono text-[11px]">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => {
                    onChange({ primaryColor: e.target.value });
                    onApplyPrimaryToBlocks(e.target.value);
                  }}
                  className="w-5 h-5 border-0 bg-transparent p-0 cursor-pointer"
                />
                Custom
              </label>
            </div>
          </section>
        </div>

        <footer className="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded bg-light-primary text-white font-body text-label-lg hover:bg-light-primary-container"
          >
            Apply to Website
          </button>
        </footer>
      </div>
    </div>
  );
};
