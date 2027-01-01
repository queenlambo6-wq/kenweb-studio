import React from 'react';
import { SiteWidgetsConfig } from '../types/studio';

interface WidgetsModalProps {
  isOpen: boolean;
  widgets: SiteWidgetsConfig;
  onChange: (next: SiteWidgetsConfig) => void;
  onClose: () => void;
}

export const DEFAULT_WIDGETS: SiteWidgetsConfig = {
  whatsapp: {
    enabled: true,
    phone: '+15035550194',
    message: "Hi! I'd like to discuss a project.",
    label: 'Chat on WhatsApp',
    position: 'bottom-right',
    color: '#25D366',
  },
  scrollToTop: {
    enabled: true,
  },
  announcementBar: {
    enabled: false,
    text: 'Now booking Q2 2027 commissions — schedule a free 20-min consultation.',
    ctaLabel: 'Book Now',
    ctaHref: '#contact',
    bgColor: '#006575',
  },
};

export const WidgetsModal: React.FC<WidgetsModalProps> = ({
  isOpen,
  widgets,
  onChange,
  onClose,
}) => {
  if (!isOpen) return null;

  const updateWhatsApp = (patch: Partial<SiteWidgetsConfig['whatsapp']>) => {
    onChange({ ...widgets, whatsapp: { ...widgets.whatsapp, ...patch } });
  };

  const updateBar = (patch: Partial<SiteWidgetsConfig['announcementBar']>) => {
    onChange({ ...widgets, announcementBar: { ...widgets.announcementBar, ...patch } });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 backdrop-blur-sm p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="widgets-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden animate-kw-enter max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-xl py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">widgets</span>
            </span>
            <div>
              <h2 id="widgets-modal-title" className="font-headline text-headline-md text-light-on-surface">
                Site Widgets &amp; Floating Buttons
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Live on your canvas &amp; exported automatically in your ZIP site
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close widgets settings"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <div className="p-gutter-xl overflow-y-auto flex flex-col gap-gutter-xl">
          {/* 1. WhatsApp Floating Button */}
          <section className="rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="w-8 h-8 rounded-full text-white inline-flex items-center justify-center"
                  style={{ backgroundColor: widgets.whatsapp.color }}
                >
                  <span className="material-symbols-outlined text-[18px]">chat</span>
                </span>
                <div>
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    WhatsApp Chat Button
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Floating chat pill linking directly to your WhatsApp
                  </p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer font-body text-label-md">
                <input
                  type="checkbox"
                  checked={widgets.whatsapp.enabled}
                  onChange={(e) => updateWhatsApp({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>{widgets.whatsapp.enabled ? 'On' : 'Off'}</span>
              </label>
            </div>

            {widgets.whatsapp.enabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-2 border-t border-light-outline-variant">
                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    WhatsApp Phone (with country code)
                  </span>
                  <input
                    type="text"
                    value={widgets.whatsapp.phone}
                    onChange={(e) => updateWhatsApp({ phone: e.target.value })}
                    placeholder="+15035550194"
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Button Label
                  </span>
                  <input
                    type="text"
                    value={widgets.whatsapp.label}
                    onChange={(e) => updateWhatsApp({ label: e.target.value })}
                    placeholder="Chat on WhatsApp"
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    Pre-filled Welcome Message
                  </span>
                  <input
                    type="text"
                    value={widgets.whatsapp.message}
                    onChange={(e) => updateWhatsApp({ message: e.target.value })}
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">Position</span>
                  <select
                    value={widgets.whatsapp.position}
                    onChange={(e) =>
                      updateWhatsApp({ position: e.target.value as 'bottom-right' | 'bottom-left' })
                    }
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface"
                  >
                    <option value="bottom-right">Bottom Right</option>
                    <option value="bottom-left">Bottom Left</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">Button Color</span>
                  <div className="flex items-center gap-2 rounded border border-light-outline-variant px-2 py-1">
                    <input
                      type="color"
                      value={widgets.whatsapp.color}
                      onChange={(e) => updateWhatsApp({ color: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface">
                      {widgets.whatsapp.color.toUpperCase()}
                    </span>
                  </div>
                </label>
              </div>
            )}
          </section>

          {/* 2. Top Announcement Bar */}
          <section className="rounded-lg border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="w-8 h-8 rounded bg-light-tertiary-container text-light-on-tertiary-container inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">campaign</span>
                </span>
                <div>
                  <h3 className="font-headline text-title-md text-light-on-surface">
                    Top Announcement Banner
                  </h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    Highlight promotions, hours, or booking availability
                  </p>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 cursor-pointer font-body text-label-md">
                <input
                  type="checkbox"
                  checked={widgets.announcementBar.enabled}
                  onChange={(e) => updateBar({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
                />
                <span>{widgets.announcementBar.enabled ? 'On' : 'Off'}</span>
              </label>
            </div>

            {widgets.announcementBar.enabled && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm pt-2 border-t border-light-outline-variant">
                <label className="sm:col-span-2 flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">Banner Copy</span>
                  <input
                    type="text"
                    value={widgets.announcementBar.text}
                    onChange={(e) => updateBar({ text: e.target.value })}
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">CTA Text</span>
                  <input
                    type="text"
                    value={widgets.announcementBar.ctaLabel}
                    onChange={(e) => updateBar({ ctaLabel: e.target.value })}
                    className="rounded border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-body text-body-sm text-light-on-surface-variant">Bar Color</span>
                  <div className="flex items-center gap-2 rounded border border-light-outline-variant px-2 py-1">
                    <input
                      type="color"
                      value={widgets.announcementBar.bgColor}
                      onChange={(e) => updateBar({ bgColor: e.target.value })}
                      className="w-6 h-6 border-0 bg-transparent p-0 cursor-pointer"
                    />
                    <span className="font-mono text-mono-sm text-light-on-surface">
                      {widgets.announcementBar.bgColor.toUpperCase()}
                    </span>
                  </div>
                </label>
              </div>
            )}
          </section>

          {/* 3. Scroll-to-Top Widget */}
          <section className="rounded-lg border border-light-outline-variant p-gutter-lg flex items-center justify-between">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-8 h-8 rounded bg-light-surface-container text-light-on-surface inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">vertical_align_top</span>
              </span>
              <div>
                <h3 className="font-headline text-title-md text-light-on-surface">
                  Scroll-to-Top Button
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Include a clean back-to-top anchor in exported pages
                </p>
              </div>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer font-body text-label-md">
              <input
                type="checkbox"
                checked={widgets.scrollToTop.enabled}
                onChange={(e) =>
                  onChange({ ...widgets, scrollToTop: { enabled: e.target.checked } })
                }
                className="w-4 h-4 rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
              />
              <span>{widgets.scrollToTop.enabled ? 'On' : 'Off'}</span>
            </label>
          </section>
        </div>

        <footer className="px-gutter-xl py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-xl py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
};
