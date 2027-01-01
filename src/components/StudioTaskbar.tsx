import React from 'react';
import { ViewportMode } from '../types/studio';

interface StudioTaskbarProps {
  projectName: string;
  activePageId: string;
  blocksCount: number;
  savedProjectsCount: number;
  lastSavedAt: string;
  saveToast: string | null;
  viewport: ViewportMode;
  canUndo: boolean;
  canRedo: boolean;
  canInstallApp: boolean;
  onSaveNow: () => void;
  onOpenProjects: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onInstallApp: () => void;
}

export const StudioTaskbar: React.FC<StudioTaskbarProps> = ({
  projectName,
  activePageId,
  blocksCount,
  savedProjectsCount,
  lastSavedAt,
  saveToast,
  viewport,
  canUndo,
  canRedo,
  canInstallApp,
  onSaveNow,
  onOpenProjects,
  onUndo,
  onRedo,
  onInstallApp,
}) => {
  const formattedTime = (() => {
    try {
      return new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return 'just now';
    }
  })();

  return (
    <footer className="h-10 shrink-0 bg-[#0F0F10] text-white border-t border-white/10 px-gutter-md md:px-gutter-lg flex items-center justify-between gap-2 z-30 select-none">
      {/* Left: Save & Open Projects Controls */}
      <div className="flex items-center gap-1.5 min-w-0">
        <button
          type="button"
          onClick={onSaveNow}
          title="Save Project (Ctrl+S)"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#EA580C] hover:bg-[#F97316] text-white font-body text-[12px] font-semibold transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[15px]">save</span>
          <span>Save</span>
        </button>

        <button
          type="button"
          onClick={onOpenProjects}
          title="Open or Manage Saved Projects"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/10 hover:bg-white/15 text-white font-body text-[12px] transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-[15px] text-[#FB923C]">folder_open</span>
          <span className="hidden sm:inline">My Projects</span>
          <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-white/15 text-[#FB923C]">
            {savedProjectsCount}
          </span>
        </button>

        <div className="hidden md:flex items-center gap-0.5 pl-1 border-l border-white/15">
          <button
            type="button"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
            className="w-7 h-7 rounded inline-flex items-center justify-center text-white/80 hover:bg-white/10 disabled:opacity-30"
          >
            <span className="material-symbols-outlined text-[16px]">undo</span>
          </button>
          <button
            type="button"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
            className="w-7 h-7 rounded inline-flex items-center justify-center text-white/80 hover:bg-white/10 disabled:opacity-30"
          >
            <span className="material-symbols-outlined text-[16px]">redo</span>
          </button>
        </div>

        <span className="hidden lg:inline-block font-body text-[12px] text-white/75 truncate pl-2 border-l border-white/15">
          {projectName}
        </span>
      </div>

      {/* Center: Live Save Status */}
      <div className="flex items-center gap-2 font-mono text-[11px]">
        {saveToast ? (
          <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold animate-pulse">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            {saveToast}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-white/65">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span className="hidden sm:inline">Auto-saved {formattedTime}</span>
            <span className="sm:hidden">Saved</span>
          </span>
        )}
      </div>

      {/* Right: Page Stats & Install App Button */}
      <div className="flex items-center gap-2 shrink-0 font-mono text-[11px] text-white/65">
        <span className="hidden md:inline">
          {activePageId} · {blocksCount} blocks · {viewport}
        </span>
        {canInstallApp && (
          <button
            type="button"
            onClick={onInstallApp}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#FB923C]/50 bg-[#EA580C]/20 text-[#FB923C] hover:bg-[#EA580C] hover:text-white font-body text-[11px] font-semibold transition-colors"
          >
            <span className="material-symbols-outlined text-[14px]">install_desktop</span>
            Install App
          </button>
        )}
      </div>
    </footer>
  );
};
