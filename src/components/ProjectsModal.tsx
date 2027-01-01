import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
import { SiteProject } from '../types/studio';
import { downloadBlob } from '../utils/exportSite';

interface ProjectsModalProps {
  isOpen: boolean;
  projects: SiteProject[];
  activeProjectId: string;
  onOpenProject: (project: SiteProject) => void;
  onSaveCurrentAsCopy: () => void;
  onDeleteProject: (projectId: string) => void;
  onImportProjectFile: (project: SiteProject) => void;
  onCreateNewBlank: () => void;
  onClose: () => void;
}

export const ProjectsModal: React.FC<ProjectsModalProps> = ({
  isOpen,
  projects,
  activeProjectId,
  onOpenProject,
  onSaveCurrentAsCopy,
  onDeleteProject,
  onImportProjectFile,
  onCreateNewBlank,
  onClose,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as SiteProject;
        if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
          onImportProjectFile({
            ...parsed,
            id: parsed.id || `proj-${Date.now().toString(36)}`,
            lastSavedAt: new Date().toISOString(),
          });
          onClose();
        }
      } catch {
        alert('Invalid project file. Please select a valid .beni.json or kenweb.project.json file.');
      }
    };
    reader.readAsText(file);
  };

  const handleDownloadBackup = (proj: SiteProject) => {
    const blob = new Blob([JSON.stringify(proj, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${proj.slug || 'beni-site'}.beni.json`);
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 backdrop-blur-sm p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-label="Saved Projects Manager"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-xl py-gutter-md bg-[#0F0F10] text-white flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-[#EA580C] text-white inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">folder_open</span>
            </span>
            <div>
              <h2 className="font-headline text-title-md leading-tight">
                My Saved Projects ({projects.length})
              </h2>
              <p className="font-body text-[12px] text-white/70">
                Open any saved website, save a backup file to your computer, or import a project
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close projects manager"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        {/* Action Strip */}
        <div className="px-gutter-xl py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onSaveCurrentAsCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-light-primary text-white font-body text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              Save Copy of Current
            </button>
            <button
              type="button"
              onClick={() => {
                onCreateNewBlank();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-md hover:border-light-primary"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              New Blank Project
            </button>
          </div>

          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-md hover:border-light-primary"
          >
            <span className="material-symbols-outlined text-[16px]">upload_file</span>
            Import .beni.json
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,.beni.json"
            className="hidden"
            onChange={handleImportFile}
          />
        </div>

        {/* Projects List */}
        <div className="flex-1 overflow-y-auto p-gutter-xl flex flex-col gap-gutter-sm">
          {projects.map((proj) => {
            const isActive = proj.id === activeProjectId;
            const totalBlocks = proj.pages.reduce((a, p) => a + p.blocks.length, 0);
            return (
              <article
                key={proj.id}
                className={`rounded-lg border p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md transition-colors ${
                  isActive
                    ? 'border-2 border-light-primary bg-light-secondary-container/30'
                    : 'border-light-outline-variant bg-white hover:border-light-primary'
                }`}
              >
                <div className="min-w-0 flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="font-headline text-title-md text-light-on-surface truncate">
                      {proj.name}
                    </h3>
                    {isActive && (
                      <span className="px-2 py-0.5 rounded bg-light-primary text-white font-mono text-[10px]">
                        Open Now
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-light-on-surface-variant">
                    <span>{proj.pages.length} pages</span>
                    <span>·</span>
                    <span>{totalBlocks} blocks</span>
                    <span>·</span>
                    <span>Saved {new Date(proj.lastSavedAt).toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {!isActive && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenProject(proj);
                        onClose();
                      }}
                      className="px-3 py-1.5 rounded bg-light-primary text-white font-body text-label-sm hover:bg-light-primary-container"
                    >
                      Open Project
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownloadBackup(proj)}
                    title="Download .beni.json backup file"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-sm hover:border-light-primary"
                  >
                    <span className="material-symbols-outlined text-[15px]">download</span>
                    Backup
                  </button>
                  {projects.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteProject(proj.id)}
                      title="Delete project"
                      aria-label={`Delete ${proj.name}`}
                      className="p-1.5 rounded text-light-on-surface-variant hover:text-light-error"
                    >
                      <span className="material-symbols-outlined text-[17px]">delete</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>,
    document.body
  );
};
