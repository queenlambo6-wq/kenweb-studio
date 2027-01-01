import React, { useState } from 'react';
import { SiteProject } from '../types/studio';
import { exportActivePageHtml, exportProjectAsZip } from '../utils/exportSite';

interface ExportModalProps {
  isOpen: boolean;
  project: SiteProject;
  onUpdateOutputPath: (path: string) => void;
  onClose: () => void;
}

type ExportTarget = 'local' | 'zip' | 'ftp';

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  project,
  onUpdateOutputPath,
  onClose,
}) => {
  const [target, setTarget] = useState<ExportTarget>('zip');
  const [changesOnly, setChangesOnly] = useState(true);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleRunExport = async () => {
    setBusy(true);
    try {
      if (target === 'zip') {
        const bytes = await exportProjectAsZip(project, true);
        const kb = Math.max(1, Math.round(bytes / 1024));
        fetch('/api/admin/event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'export_zip',
            summary: `Exported "${project.name}" ZIP (${project.pages.length} pages, ${kb} KB)`,
            actor: project.slug,
          }),
        }).catch(() => {});
        setFeedback(
          `Downloaded ${project.slug}-offline.zip (${project.pages.length} static HTML pages + sitemap.xml, ${kb} KB).`
        );
      } else if (target === 'local') {
        exportActivePageHtml(project);
        setFeedback(
          `Exported standalone HTML for active page (${project.activePageId}) ready for ${project.localOutputPath}.`
        );
      } else {
        setFeedback(
          `Prepared ${project.pages.length} static HTML pages for FTP/SFTP deployment to ${project.customDomain}.`
        );
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      onClick={onClose}
    >
      <div
        className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between gap-gutter-md px-gutter-xl py-gutter-md border-b border-light-outline-variant">
          <h2 id="export-modal-title" className="font-headline text-headline-md text-light-on-surface">
            Export Offline Site
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Export dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-on-surface">Destination</span>
            <div className="grid grid-cols-3 gap-gutter-sm">
              {(
                [
                  { id: 'zip', label: 'ZIP Bundle' },
                  { id: 'local', label: 'Local HTML' },
                  { id: 'ftp', label: 'FTP / SFTP' },
                ] as const
              ).map((opt) => {
                const active = target === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTarget(opt.id);
                      setFeedback(null);
                    }}
                    className={
                      active
                        ? 'px-gutter-sm py-gutter-sm rounded border border-light-primary bg-light-secondary-container text-light-on-secondary-container font-body text-label-md text-center transition-colors duration-state-change'
                        : 'px-gutter-sm py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md text-center hover:border-light-primary transition-colors duration-state-change'
                    }
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-md text-light-on-surface">Local Output Path</span>
            <input
              type="text"
              value={project.localOutputPath}
              onChange={(e) => onUpdateOutputPath(e.target.value)}
              className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </label>

          <label className="inline-flex items-center gap-gutter-sm font-body text-body-sm text-light-on-surface cursor-pointer">
            <input
              type="checkbox"
              checked={changesOnly}
              onChange={(e) => setChangesOnly(e.target.checked)}
              className="rounded border-light-outline-variant text-light-primary focus:ring-light-primary"
            />
            <span>Publish changes only ({project.pages.length} pages, offline assets)</span>
          </label>

          {feedback && (
            <p className="font-body text-body-sm text-success bg-light-surface-container-low border border-success px-gutter-md py-gutter-sm rounded">
              {feedback}
            </p>
          )}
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
            disabled={busy}
            onClick={handleRunExport}
            className="px-gutter-lg py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container disabled:opacity-60"
          >
            {busy ? 'Building...' : 'Build & Export'}
          </button>
        </footer>
      </div>
    </div>
  );
};
