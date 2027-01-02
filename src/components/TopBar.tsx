import React, { useState } from 'react';
import { StudioView, UserAccount, ViewportMode } from '../types/studio';

interface TopBarProps {
  activeView: StudioView;
  onSelectView: (view: StudioView) => void;
  user: UserAccount;
  onSignOut: () => void;
  siteSlug: string;
  activePageName: string;
  activePageId: string;
  viewport: ViewportMode;
  onViewportChange: (vp: ViewportMode) => void;
  previewMode: boolean;
  onTogglePreview: () => void;
  onTogglePagesDrawer: () => void;
  onOpenFonts: () => void;
  onOpenWidgets: () => void;
  onOpenExport: () => void;
  onStartBlank: () => void;
  onQuickPublish: () => void;
  saveStatusText: string;
}

const VIEW_TABS: { id: StudioView; label: string; icon: string }[] = [
  { id: 'builder', label: 'Builder', icon: 'web' },
  { id: 'templates', label: 'Templates', icon: 'dashboard' },
  { id: 'assets', label: 'Assets', icon: 'photo_library' },
  { id: 'blocks', label: 'Blocks', icon: 'widgets' },
  { id: 'seo', label: 'SEO', icon: 'trending_up' },
  { id: 'publishing', label: 'Publish', icon: 'rocket_launch' },
  { id: 'about', label: 'About', icon: 'favorite' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeView,
  onSelectView,
  user,
  onSignOut,
  siteSlug,
  activePageName,
  activePageId,
  viewport,
  onViewportChange,
  previewMode,
  onTogglePreview,
  onTogglePagesDrawer,
  onOpenFonts,
  onOpenWidgets,
  onOpenExport,
  onStartBlank,
  onQuickPublish,
  saveStatusText,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const breadcrumbLabel =
    activeView === 'builder'
      ? activePageName
      : activeView === 'templates'
      ? 'Templates'
      : activeView === 'assets'
      ? 'Asset Vault'
      : activeView === 'blocks'
      ? 'Block Library'
      : activeView === 'seo'
      ? 'SEO & Plugins'
      : activeView === 'admin'
      ? 'Admin Panel'
      : activeView === 'about'
      ? 'About & Dedication'
      : 'Publishing';

  return (
    <>
      <header className="h-12 shrink-0 bg-light-surface-container-lowest/95 backdrop-blur-md border-b border-light-outline-variant px-gutter-md md:px-gutter-lg flex items-center justify-between gap-gutter-sm z-30 sticky top-0 shadow-sm">
        {/* Left: Drawer Toggle + Brand + Active Breadcrumb */}
        <div className="flex items-center gap-gutter-sm min-w-0">
          {activeView === 'builder' && (
            <button
              type="button"
              onClick={onTogglePagesDrawer}
              aria-label="Toggle site pages drawer"
              className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                menu
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onSelectView('builder')}
            className="flex items-center gap-gutter-sm min-w-0 text-left"
          >
            <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-light-primary text-light-on-primary font-headline text-label-sm shrink-0 shadow-sm">
              B
            </span>
            <span className="font-headline text-title-md text-light-on-surface whitespace-nowrap hidden sm:inline">
              Beni Web Builder
            </span>
          </button>

          <span className="text-light-outline-variant hidden sm:inline" aria-hidden="true">
            /
          </span>
          <span className="font-body text-label-lg text-light-on-surface whitespace-nowrap truncate max-w-[110px] sm:max-w-none">
            {breadcrumbLabel}
          </span>

          {activeView === 'builder' && (
            <span className="hidden 2xl:inline-block font-mono text-mono-sm text-light-on-surface-variant bg-light-surface-container-low px-gutter-sm py-gutter-xs rounded border border-light-outline-variant whitespace-nowrap">
              {siteSlug}.benisite.com/{activePageId}
            </span>
          )}
        </div>

        {/* Center: Studio Navigation + Viewport Switcher (in Builder) */}
        <div className="flex items-center gap-gutter-sm">
          <nav
            aria-label="Studio sections"
            className="hidden md:flex items-center gap-0.5 bg-light-surface-container-low p-1 rounded border border-light-outline-variant"
          >
            {VIEW_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectView(tab.id)}
                  className={
                    isActive
                      ? 'px-2.5 py-1 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-md shadow-sm transition-all'
                      : 'px-2.5 py-1 rounded text-light-on-surface-variant hover:text-light-on-surface font-body text-label-md transition-colors'
                  }
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {activeView === 'builder' && (
            <div
              className="hidden sm:flex items-center gap-0.5 bg-light-surface-container-low p-1 rounded border border-light-outline-variant"
              role="group"
              aria-label="Canvas viewport size"
            >
              {(
                [
                  { id: 'desktop', icon: 'desktop_windows', label: 'Desktop' },
                  { id: 'tablet', icon: 'tablet_mac', label: 'Tablet' },
                  { id: 'mobile', icon: 'smartphone', label: 'Mobile' },
                ] as const
              ).map((vp) => {
                const active = viewport === vp.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => onViewportChange(vp.id)}
                    aria-pressed={active}
                    title={vp.label}
                    className={
                      active
                        ? 'inline-flex items-center gap-1 px-2 py-1 rounded bg-light-surface-container-lowest text-light-primary border border-light-outline-variant font-body text-label-md shadow-sm'
                        : 'inline-flex items-center gap-1 px-2 py-1 rounded text-light-on-surface-variant hover:text-light-on-surface font-body text-label-md'
                    }
                  >
                    <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                      {vp.icon}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Contextual Actions + User Account */}
        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
          {activeView === 'builder' && (
            <>
              <span
                title={saveStatusText}
                className="hidden xl:inline-flex items-center gap-1 font-body text-body-sm text-success px-2 py-1 rounded bg-light-surface-container-low border border-light-outline-variant"
              >
                <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                  offline_pin
                </span>
                {saveStatusText}
              </span>

              <button
                type="button"
                onClick={onOpenFonts}
                title="Site Fonts & Global Theme"
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
                  font_download
                </span>
                <span className="hidden lg:inline">Fonts</span>
              </button>

              <button
                type="button"
                onClick={onOpenWidgets}
                title="WhatsApp & Floating Widgets"
                className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#25D366]" aria-hidden="true">
                  chat
                </span>
                <span className="hidden lg:inline">Widgets</span>
              </button>

              <button
                type="button"
                onClick={onTogglePreview}
                className={`inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded border font-body text-label-md transition-colors ${
                  previewMode
                    ? 'bg-light-secondary-container text-light-on-secondary-container border-light-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {previewMode ? 'edit' : 'visibility'}
                </span>
                <span className="hidden sm:inline">{previewMode ? 'Edit' : 'Preview'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenExport}
                className="inline-flex items-center justify-center gap-1 px-2.5 sm:px-3 py-1 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  folder_zip
                </span>
                <span className="hidden sm:inline">Export ZIP</span>
              </button>
            </>
          )}

          {activeView === 'templates' && (
            <button
              type="button"
              onClick={onStartBlank}
              className="inline-flex items-center gap-1 px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md hover:border-light-primary"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Start Blank</span>
            </button>
          )}

          {activeView === 'publishing' && (
            <button
              type="button"
              onClick={onQuickPublish}
              className="inline-flex items-center gap-1 px-3 py-1 rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[16px]">rocket_launch</span>
              <span>Publish</span>
            </button>
          )}

          {/* Signed-in User Pill + Admin Panel Button + Mobile 3-Line Hamburger */}
          <div className="flex items-center gap-1.5 pl-1 border-l border-light-outline-variant">
            <button
              type="button"
              onClick={() => onSelectView('admin')}
              title="Admin Control Panel"
              aria-label="Open Admin Control Panel"
              className={`w-7 h-7 rounded inline-flex items-center justify-center transition-colors ${
                activeView === 'admin'
                  ? 'bg-light-primary text-white'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">admin_panel_settings</span>
            </button>
            <span
              title={`${user.name} (${user.email})`}
              className="hidden sm:inline-flex w-7 h-7 rounded-full bg-light-secondary-container text-light-on-secondary-container font-headline text-label-sm items-center justify-center shrink-0"
            >
              {user.name.slice(0, 1).toUpperCase()}
            </span>
            <button
              type="button"
              onClick={onSignOut}
              title="Sign Out"
              aria-label="Sign Out"
              className="hidden sm:inline-flex w-7 h-7 rounded items-center justify-center text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-error transition-colors"
            >
              <span className="material-symbols-outlined text-[17px]">logout</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((o) => !o)}
              aria-label="Open studio navigation menu"
              className="md:hidden w-8 h-8 rounded bg-light-inverse-surface text-white inline-flex flex-col items-center justify-center gap-[3.5px]"
            >
              {mobileMenuOpen ? (
                <span className="material-symbols-outlined text-[18px]">close</span>
              ) : (
                <>
                  <span className="w-4 h-[2px] bg-white rounded-full" />
                  <span className="w-4 h-[2px] bg-[#FB923C] rounded-full" />
                  <span className="w-4 h-[2px] bg-white rounded-full" />
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Stylish Collapsible Mobile Studio Drawer (< md) */}
      {mobileMenuOpen && (
        <div
          className="md:hidden fixed inset-0 top-12 z-50 bg-black/55 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="mx-3 mt-3 rounded-xl bg-[#0F0F10] text-white border border-white/15 shadow-2xl p-4 flex flex-col gap-3 animate-kw-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#FB923C]">
                Beni Web Builder Menu
              </span>
              <span className="font-body text-body-sm text-white/70">{user.name}</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {VIEW_TABS.map((tab) => {
                const isActive = activeView === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      onSelectView(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-lg font-body text-label-md transition-colors ${
                      isActive
                        ? 'bg-[#EA580C] text-white shadow-sm'
                        : 'bg-white/5 text-white/85 hover:bg-white/10'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  onSelectView('admin');
                  setMobileMenuOpen(false);
                }}
                className="flex-1 py-2 rounded-lg bg-white/10 text-white font-body text-label-md hover:bg-white/15"
              >
                Admin Panel
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="px-4 py-2 rounded-lg bg-red-600/20 text-red-300 font-body text-label-md hover:bg-red-600/30"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
