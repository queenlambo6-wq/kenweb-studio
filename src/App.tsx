import React, { useEffect, useMemo, useState } from 'react';
import {
  BlockInstance,
  BlockStyle,
  BlockVariant,
  MediaItem,
  PageSeoMeta,
  PluginEntry,
  SavedUserBlock,
  SiteProject,
  SiteWidgetsConfig,
  StoredAsset,
  StudioView,
  TemplateDefinition,
  UserAccount,
  ViewportMode,
} from './types/studio';
import { buildBlankProject, buildKestrelProject } from './data/templates';
import { createBlockFromVariant, nextBlockId, WORKSPACE_IMAGES } from './data/catalog';
import { TopBar } from './components/TopBar';
import { BuilderWorkspace } from './components/BuilderWorkspace';
import { TemplateGalleryView } from './components/TemplateGalleryView';
import { BlockLibraryView } from './components/BlockLibraryView';
import { PublishingView } from './components/PublishingView';
import { AssetLibraryView } from './components/AssetLibraryView';
import { DEFAULT_PLUGINS, SeoPluginsView } from './components/SeoPluginsView';
import { AdminPanelView } from './components/AdminPanelView';
import { ThemeCustomizerModal } from './components/ThemeCustomizerModal';
import { MediaModal } from './components/MediaModal';
import { ExportModal } from './components/ExportModal';
import { DEFAULT_WIDGETS, WidgetsModal } from './components/WidgetsModal';
import { LandingPage } from './components/LandingPage';
import { AuthModal, AuthMode } from './components/AuthModal';
import { PageTransitionLoader } from './components/PageTransitionLoader';
import { StudioTaskbar } from './components/StudioTaskbar';
import { ProjectsModal } from './components/ProjectsModal';
import { AboutView } from './components/AboutView';

const STORAGE_PROJECT_KEY = 'kenweb_studio_project_v2';
const STORAGE_SAVED_PROJECTS_KEY = 'beni_saved_projects_v1';
const STORAGE_USER_BLOCKS_KEY = 'kenweb_studio_user_blocks_v1';
const STORAGE_SESSION_KEY = 'kenweb_studio_session_v1';
const STORAGE_ASSETS_KEY = 'kenweb_studio_assets_v1';

const DEMO_ASSETS: StoredAsset[] = [
  { id: 'demo-1', name: 'Kestrel Pavilion', category: 'Architecture', src: WORKSPACE_IMAGES[0].src, alt: WORKSPACE_IMAGES[0].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-2', name: 'Alder Courtyard House', category: 'Architecture', src: WORKSPACE_IMAGES[1].src, alt: WORKSPACE_IMAGES[1].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-3', name: 'Cedar Ridge Interior', category: 'Architecture', src: WORKSPACE_IMAGES[2].src, alt: WORKSPACE_IMAGES[2].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-4', name: 'Elena Vance Portrait', category: 'People', src: WORKSPACE_IMAGES[3].src, alt: WORKSPACE_IMAGES[3].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-5', name: 'Alder & Bean Roasters', category: 'Lifestyle', src: WORKSPACE_IMAGES[4].src, alt: WORKSPACE_IMAGES[4].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-6', name: 'Pulse Analytics UI', category: 'Product', src: WORKSPACE_IMAGES[5].src, alt: WORKSPACE_IMAGES[5].alt, isDemo: true, addedAt: '2027-01-01' },
  { id: 'demo-7', name: 'Northwind Studio Desk', category: 'Lifestyle', src: WORKSPACE_IMAGES[6].src, alt: WORKSPACE_IMAGES[6].alt, isDemo: true, addedAt: '2027-01-01' },
];

function loadInitialSession(): UserAccount | null {
  try {
    const raw = localStorage.getItem(STORAGE_SESSION_KEY);
    return raw ? (JSON.parse(raw) as UserAccount) : null;
  } catch {
    return null;
  }
}

function loadInitialProject(): SiteProject {
  try {
    const raw = localStorage.getItem(STORAGE_PROJECT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SiteProject;
      if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0) {
        return { ...parsed, widgets: parsed.widgets || DEFAULT_WIDGETS };
      }
    }
  } catch {
    // ignore corrupt storage
  }
  return { ...buildKestrelProject(), widgets: DEFAULT_WIDGETS };
}

function loadInitialSavedProjects(activeProject: SiteProject): SiteProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_SAVED_PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SiteProject[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const exists = parsed.some((p) => p.id === activeProject.id);
        return exists ? parsed : [activeProject, ...parsed];
      }
    }
  } catch {
    // ignore
  }
  return [activeProject];
}

function loadInitialUserBlocks(): SavedUserBlock[] {
  try {
    const raw = localStorage.getItem(STORAGE_USER_BLOCKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedUserBlock[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

function loadInitialAssets(): StoredAsset[] {
  try {
    const raw = localStorage.getItem(STORAGE_ASSETS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StoredAsset[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  return DEMO_ASSETS;
}

function setNestedMedia(obj: Record<string, any>, path: string, nextMedia: MediaItem): Record<string, any> {
  const parts = path.split('.');
  const clone = structuredClone(obj);
  let cursor: any = clone;
  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    cursor = cursor[key];
    if (!cursor) return clone;
  }
  cursor[parts[parts.length - 1]] = nextMedia;
  return clone;
}

export default function App() {
  const [user, setUser] = useState<UserAccount | null>(loadInitialSession);
  const [authModal, setAuthModal] = useState<{ open: boolean; mode: AuthMode }>({
    open: false,
    mode: 'login',
  });
  const [transitionState, setTransitionState] = useState<{ visible: boolean; label: string }>({
    visible: false,
    label: '',
  });

  const [project, setProject] = useState<SiteProject>(loadInitialProject);
  const [savedProjects, setSavedProjects] = useState<SiteProject[]>(() =>
    loadInitialSavedProjects(loadInitialProject())
  );
  const [historyPast, setHistoryPast] = useState<SiteProject[]>([]);
  const [historyFuture, setHistoryFuture] = useState<SiteProject[]>([]);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null);
  const [userBlocks, setUserBlocks] = useState<SavedUserBlock[]>(loadInitialUserBlocks);
  const [assets, setAssets] = useState<StoredAsset[]>(loadInitialAssets);
  const [activeView, setActiveView] = useState<StudioView>('builder');
  const [viewport, setViewport] = useState<ViewportMode>('desktop');
  const [previewMode, setPreviewMode] = useState(false);
  const [pagesDrawerOpen, setPagesDrawerOpen] = useState(false);
  const [blockDrawerOpen, setBlockDrawerOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [widgetsOpen, setWidgetsOpen] = useState(false);
  const [fontsOpen, setFontsOpen] = useState(false);
  const [publishSignal, setPublishSignal] = useState(0);
  const [saveStatusText, setSaveStatusText] = useState('Saved locally');
  const [mediaModalState, setMediaModalState] = useState<{
    open: boolean;
    blockId: string;
    fieldPath: string;
    media: MediaItem | null;
  }>({ open: false, blockId: '', fieldPath: '', media: null });

  const navigateWithLoader = (nextView: StudioView, customLabel?: string) => {
    if (nextView === activeView && !customLabel) return;
    const labels: Record<StudioView, string> = {
      builder: 'Opening Beni Visual Builder...',
      templates: 'Loading Beni Templates...',
      assets: 'Opening Asset Vault...',
      blocks: 'Loading Block Library...',
      seo: 'Running Beni SEO Pro...',
      publishing: 'Preparing Publishing Suite...',
      admin: 'Loading Admin Control Panel...',
      about: 'Opening About & Dedication...',
    };
    setTransitionState({ visible: true, label: customLabel || labels[nextView] });
    window.setTimeout(() => {
      setActiveView(nextView);
      if (nextView !== 'builder') setPreviewMode(false);
      setTransitionState({ visible: false, label: '' });
    }, 340);
  };

  const showSaveToast = (msg: string) => {
    setSaveToast(msg);
    window.setTimeout(() => {
      setSaveToast((curr) => (curr === msg ? null : curr));
    }, 2200);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROJECT_KEY, JSON.stringify(project));
      setSaveStatusText('Saved locally');
    } catch {
      setSaveStatusText('Local storage full');
    }
    setSavedProjects((prev) => {
      const exists = prev.some((p) => p.id === project.id);
      const next = exists
        ? prev.map((p) => (p.id === project.id ? project : p))
        : [project, ...prev];
      try {
        localStorage.setItem(STORAGE_SAVED_PROJECTS_KEY, JSON.stringify(next));
      } catch {
        // ignore quota issues
      }
      return next;
    });
    if (user) {
      fetch('/api/project', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, project }),
      })
        .then((r) => {
          if (r.ok) setSaveStatusText('Synced to backend');
        })
        .catch(() => {
          // stay gracefully in offline local mode
        });
    }
  }, [project, user]);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_USER_BLOCKS_KEY, JSON.stringify(userBlocks));
    } catch {
      // ignore
    }
  }, [userBlocks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ASSETS_KEY, JSON.stringify(assets));
    } catch {
      // ignore
    }
  }, [assets]);

  const handleAuthSuccess = (account: UserAccount) => {
    localStorage.setItem(STORAGE_SESSION_KEY, JSON.stringify(account));
    setAuthModal({ open: false, mode: 'login' });
    setTransitionState({ visible: true, label: `Welcome, ${account.name} — Choose a Template or Blank Canvas...` });
    window.setTimeout(() => {
      setUser(account);
      setActiveView('templates');
      setTransitionState({ visible: false, label: '' });
    }, 520);
  };

  const handleSignOut = () => {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    setTransitionState({ visible: true, label: 'Signing out...' });
    window.setTimeout(() => {
      setUser(null);
      setTransitionState({ visible: false, label: '' });
    }, 300);
  };

  const activePage = useMemo(() => {
    return project.pages.find((p) => p.id === project.activePageId) || project.pages[0];
  }, [project]);

  const commitProjectChange = (updater: (prev: SiteProject) => SiteProject) => {
    setProject((prev) => {
      setHistoryPast((past) => [...past.slice(-29), prev]);
      setHistoryFuture([]);
      return updater(prev);
    });
  };

  const handleUndo = () => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((future) => [project, ...future.slice(0, 29)]);
      setProject(previous);
      showSaveToast('Undid last change');
      return past.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((past) => [...past.slice(-29), project]);
      setProject(next);
      showSaveToast('Redid change');
      return future.slice(1);
    });
  };

  const handleSaveNow = () => {
    const stamped: SiteProject = { ...project, lastSavedAt: new Date().toISOString() };
    setProject(stamped);
    showSaveToast('Project Saved!');
  };

  const handleOpenSavedProject = (target: SiteProject) => {
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedBlockId(null);
    setProject({ ...target, widgets: target.widgets || DEFAULT_WIDGETS });
    showSaveToast(`Opened ${target.name}`);
    if (activeView !== 'builder') {
      navigateWithLoader('builder', `Opening ${target.name}...`);
    }
  };

  const handleSaveCurrentAsCopy = () => {
    const copy: SiteProject = {
      ...structuredClone(project),
      id: `proj-${Date.now().toString(36)}`,
      name: `${project.name} (Copy)`,
      slug: `${project.slug}-copy`,
      lastSavedAt: new Date().toISOString(),
    };
    setSavedProjects((prev) => {
      const next = [copy, ...prev];
      try {
        localStorage.setItem(STORAGE_SAVED_PROJECTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setProject(copy);
    showSaveToast('Saved Copy!');
  };

  const handleDeleteSavedProject = (projectId: string) => {
    setSavedProjects((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== projectId);
      try {
        localStorage.setItem(STORAGE_SAVED_PROJECTS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      if (project.id === projectId && next[0]) {
        setProject(next[0]);
      }
      return next;
    });
  };

  const handleImportProjectFile = (imported: SiteProject) => {
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedBlockId(null);
    setProject({ ...imported, widgets: imported.widgets || DEFAULT_WIDGETS });
    showSaveToast(`Imported ${imported.name}`);
    if (activeView !== 'builder') {
      navigateWithLoader('builder', `Opening ${imported.name}...`);
    }
  };

  const handleInstallApp = async () => {
    const isWindows = typeof navigator !== 'undefined' && /Win/i.test(navigator.userAgent);
    if (isWindows) {
      const a = document.createElement('a');
      a.href = '/downloads/BeniWebBuilder-Setup.exe';
      a.download = 'BeniWebBuilder-Setup.exe';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showSaveToast('Downloading PC Installer (.exe)...');
      return;
    }
    if (deferredInstallPrompt) {
      deferredInstallPrompt.prompt();
      try {
        await deferredInstallPrompt.userChoice;
      } catch {
        // ignore
      }
      setDeferredInstallPrompt(null);
    } else {
      alert(
        'To install Beni Web Builder:\n\n1. On Windows PC, download and run BeniWebBuilder-Setup.exe.\n2. In Chrome or Edge, click the Install icon in the address bar.'
      );
    }
  };

  useEffect(() => {
    if (!user) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSaveNow();
        return;
      }
      const target = e.target as HTMLElement | null;
      const isEditing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable);
      if (isEditing) return;
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const mutateActivePageBlocks = (updater: (blocks: BlockInstance[]) => BlockInstance[]) => {
    commitProjectChange((prev) => ({
      ...prev,
      lastSavedAt: new Date().toISOString(),
      pages: prev.pages.map((p) =>
        p.id === activePage.id ? { ...p, blocks: updater(p.blocks) } : p
      ),
    }));
  };

  const handleInsertBlock = (variant: BlockVariant) => {
    const newBlock = createBlockFromVariant(variant);
    mutateActivePageBlocks((blocks) => [...blocks, newBlock]);
  };

  const handleInsertAssetAsBlock = (asset: StoredAsset) => {
    const block = createBlockFromVariant('img-frame');
    block.data.image = {
      id: `${block.id}-img`,
      src: asset.src,
      alt: asset.alt,
      title: asset.name,
    };
    block.data.caption = asset.alt || asset.name;
    mutateActivePageBlocks((blocks) => [...blocks, block]);
  };

  const handleInsertUserBlock = (saved: SavedUserBlock) => {
    const cloned: BlockInstance = {
      ...structuredClone(saved.block),
      id: nextBlockId('usr'),
    };
    mutateActivePageBlocks((blocks) => [...blocks, cloned]);
  };

  const handleMoveBlock = (blockId: string, dir: -1 | 1) => {
    mutateActivePageBlocks((blocks) => {
      const idx = blocks.findIndex((b) => b.id === blockId);
      if (idx < 0) return blocks;
      const target = idx + dir;
      if (target < 0 || target >= blocks.length) return blocks;
      const next = [...blocks];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const handleReorderBlock = (fromBlockId: string, toBlockId: string) => {
    mutateActivePageBlocks((blocks) => {
      const fromIdx = blocks.findIndex((b) => b.id === fromBlockId);
      const toIdx = blocks.findIndex((b) => b.id === toBlockId);
      if (fromIdx < 0 || toIdx < 0 || fromIdx === toIdx) return blocks;
      const next = [...blocks];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  };

  const handleRemoveBlock = (blockId: string) => {
    mutateActivePageBlocks((blocks) => blocks.filter((b) => b.id !== blockId));
  };

  const handleSaveUserBlock = (block: BlockInstance) => {
    const entry: SavedUserBlock = {
      id: nextBlockId('saved'),
      name: `${block.label} (${activePage.name})`,
      category: block.category,
      block: structuredClone(block),
      savedAt: new Date().toISOString(),
    };
    setUserBlocks((prev) => [entry, ...prev]);
    setSaveStatusText('Saved to User Blocks');
  };

  const handleUpdateBlockData = (
    blockId: string,
    patch: (prev: Record<string, any>) => Record<string, any>
  ) => {
    mutateActivePageBlocks((blocks) =>
      blocks.map((b) => (b.id === blockId ? { ...b, data: patch(b.data) } : b))
    );
  };

  const handleUpdateBlockStyle = (blockId: string, patch: Partial<BlockStyle>) => {
    mutateActivePageBlocks((blocks) =>
      blocks.map((b) =>
        b.id === blockId ? { ...b, style: { ...(b.style || {}), ...patch } } : b
      )
    );
  };

  const handleOpenMedia = (blockId: string, fieldPath: string, media: MediaItem) => {
    setMediaModalState({ open: true, blockId, fieldPath, media });
  };

  const handleSaveMedia = (updated: MediaItem) => {
    const { blockId, fieldPath } = mediaModalState;
    handleUpdateBlockData(blockId, (prev) => setNestedMedia(prev, fieldPath, updated));
  };

  const handleCreatePage = (name: string) => {
    const baseSlug =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'page';
    let fileId = `${baseSlug}.html`;
    let suffix = 2;
    while (project.pages.some((p) => p.id === fileId)) {
      fileId = `${baseSlug}-${suffix}.html`;
      suffix += 1;
    }
    setProject((prev) => ({
      ...prev,
      activePageId: fileId,
      pages: [
        ...prev.pages,
        {
          id: fileId,
          name,
          blocks: [
            createBlockFromVariant('menu-clean'),
            createBlockFromVariant('hdr-full'),
            createBlockFromVariant('ftr-dark'),
          ],
        },
      ],
    }));
  };

  const handleDeletePage = (pageId: string) => {
    if (pageId === 'index.html') return;
    setProject((prev) => {
      const remaining = prev.pages.filter((p) => p.id !== pageId);
      return {
        ...prev,
        activePageId: prev.activePageId === pageId ? remaining[0].id : prev.activePageId,
        pages: remaining,
      };
    });
  };

  const handleSelectTemplate = (tpl: TemplateDefinition) => {
    const built = tpl.buildProject();
    const nextProject: SiteProject = {
      ...built,
      id: `${built.id}-${Date.now().toString(36)}`,
      lastSavedAt: new Date().toISOString(),
      widgets: project.widgets || DEFAULT_WIDGETS,
    };
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedBlockId(null);
    setProject(nextProject);
  };

  const handleStartBlank = () => {
    const blank = buildBlankProject();
    setHistoryPast([]);
    setHistoryFuture([]);
    setSelectedBlockId(null);
    setProject({
      ...blank,
      id: `blank-${Date.now().toString(36)}`,
      lastSavedAt: new Date().toISOString(),
      widgets: project.widgets || DEFAULT_WIDGETS,
    });
    navigateWithLoader('builder', 'Creating Blank Canvas...');
  };

  // Gate: Users must sign in to access the Studio
  if (!user) {
    return (
      <>
        <PageTransitionLoader visible={transitionState.visible} label={transitionState.label} />
        <LandingPage onOpenAuth={(mode) => setAuthModal({ open: true, mode })} />
        <AuthModal
          isOpen={authModal.open}
          initialMode={authModal.mode}
          onClose={() => setAuthModal((s) => ({ ...s, open: false }))}
          onAuthSuccess={handleAuthSuccess}
        />
      </>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-light-surface overflow-hidden">
      <PageTransitionLoader visible={transitionState.visible} label={transitionState.label} />

      <TopBar
        activeView={activeView}
        onSelectView={(v) => navigateWithLoader(v)}
        user={user}
        onSignOut={handleSignOut}
        siteSlug={project.slug}
        activePageName={activePage.name}
        activePageId={activePage.id}
        viewport={viewport}
        onViewportChange={setViewport}
        previewMode={previewMode}
        onTogglePreview={() => {
          setPreviewMode((prev) => {
            const next = !prev;
            if (next) {
              setPagesDrawerOpen(false);
              setBlockDrawerOpen(false);
              setSelectedBlockId(null);
            } else if (window.innerWidth >= 1024) {
              setBlockDrawerOpen(true);
            }
            return next;
          });
        }}
        onTogglePagesDrawer={() => setPagesDrawerOpen((o) => !o)}
        onOpenFonts={() => setFontsOpen(true)}
        onOpenWidgets={() => setWidgetsOpen(true)}
        onOpenExport={() => setExportOpen(true)}
        onStartBlank={handleStartBlank}
        onQuickPublish={() => setPublishSignal((s) => s + 1)}
        saveStatusText={saveStatusText}
      />

      {activeView === 'builder' && (
        <BuilderWorkspace
          project={project}
          activePage={activePage}
          viewport={viewport}
          previewMode={previewMode}
          pagesDrawerOpen={pagesDrawerOpen}
          blockDrawerOpen={blockDrawerOpen}
          selectedBlockId={selectedBlockId}
          userBlocks={userBlocks}
          onClosePagesDrawer={() => setPagesDrawerOpen(false)}
          onToggleBlockDrawer={(force) =>
            setBlockDrawerOpen((prev) => (typeof force === 'boolean' ? force : !prev))
          }
          onSelectBlock={(id) => setSelectedBlockId(id)}
          onSelectPage={(pageId) => {
            setSelectedBlockId(null);
            setProject((p) => ({ ...p, activePageId: pageId }));
          }}
          onCreatePage={handleCreatePage}
          onDeletePage={handleDeletePage}
          onInsertBlock={handleInsertBlock}
          onInsertUserBlock={handleInsertUserBlock}
          onMoveBlock={handleMoveBlock}
          onReorderBlock={handleReorderBlock}
          onRemoveBlock={(id) => {
            if (selectedBlockId === id) setSelectedBlockId(null);
            handleRemoveBlock(id);
          }}
          onSaveUserBlock={handleSaveUserBlock}
          onUpdateBlockStyle={handleUpdateBlockStyle}
          onUpdateBlockData={handleUpdateBlockData}
          onOpenMedia={handleOpenMedia}
          onOpenWidgets={() => setWidgetsOpen(true)}
        />
      )}

      {activeView === 'templates' && (
        <TemplateGalleryView
          onSelectTemplate={handleSelectTemplate}
          onStartBlank={handleStartBlank}
          onOpenBuilder={() => navigateWithLoader('builder', 'Loading Template into Builder...')}
        />
      )}

      {activeView === 'assets' && (
        <AssetLibraryView
          assets={assets}
          onUploadAsset={(asset) => setAssets((prev) => [asset, ...prev])}
          onDeleteAsset={(id) => setAssets((prev) => prev.filter((a) => a.id !== id))}
          onInsertImageBlock={handleInsertAssetAsBlock}
        />
      )}

      {activeView === 'blocks' && (
        <BlockLibraryView
          activePageId={activePage.id}
          userBlockCount={userBlocks.length}
          onAddBlock={(variant) => handleInsertBlock(variant)}
          onOpenBuilder={() => navigateWithLoader('builder')}
        />
      )}

      {activeView === 'seo' && (
        <SeoPluginsView
          project={{ ...project, plugins: project.plugins || DEFAULT_PLUGINS }}
          onUpdatePageSeo={(pageId: string, seo: PageSeoMeta) =>
            setProject((prev) => ({
              ...prev,
              pages: prev.pages.map((p) => (p.id === pageId ? { ...p, seo } : p)),
            }))
          }
          onUpdatePlugins={(plugins: PluginEntry[]) =>
            setProject((prev) => ({ ...prev, plugins }))
          }
        />
      )}

      {activeView === 'publishing' && (
        <PublishingView
          project={project}
          publishSignal={publishSignal}
          onUpdateProjectMeta={(patch) => setProject((prev) => ({ ...prev, ...patch }))}
        />
      )}

      {activeView === 'admin' && (
        <AdminPanelView
          currentUser={user}
          currentProject={{ ...project, plugins: project.plugins || DEFAULT_PLUGINS }}
          localAssets={assets}
        />
      )}

      {activeView === 'about' && (
        <AboutView
          onOpenBuilder={() => navigateWithLoader('builder')}
          onDownloadInstaller={handleInstallApp}
        />
      )}

      <MediaModal
        isOpen={mediaModalState.open}
        media={mediaModalState.media}
        pages={project.pages}
        assets={assets}
        onUploadAsset={(asset) => setAssets((prev) => [asset, ...prev])}
        onClose={() => setMediaModalState((s) => ({ ...s, open: false }))}
        onSave={handleSaveMedia}
      />

      <WidgetsModal
        isOpen={widgetsOpen}
        widgets={project.widgets || DEFAULT_WIDGETS}
        onChange={(nextWidgets: SiteWidgetsConfig) =>
          setProject((prev) => ({ ...prev, widgets: nextWidgets }))
        }
        onClose={() => setWidgetsOpen(false)}
      />

      <ThemeCustomizerModal
        isOpen={fontsOpen}
        headingFont={project.headingFont || 'Outfit'}
        bodyFont={project.bodyFont || 'Source Sans 3'}
        primaryColor={project.primaryColor || '#006575'}
        onChange={(patch) => setProject((prev) => ({ ...prev, ...patch }))}
        onApplyPrimaryToBlocks={(color) =>
          setProject((prev) => ({
            ...prev,
            primaryColor: color,
            pages: prev.pages.map((p) => ({
              ...p,
              blocks: p.blocks.map((b) => ({
                ...b,
                style: { ...(b.style || {}), accentColor: color },
              })),
            })),
          }))
        }
        onClose={() => setFontsOpen(false)}
      />

      <ExportModal
        isOpen={exportOpen}
        project={project}
        onUpdateOutputPath={(path) => setProject((prev) => ({ ...prev, localOutputPath: path }))}
        onClose={() => setExportOpen(false)}
      />

      <ProjectsModal
        isOpen={projectsOpen}
        projects={savedProjects}
        activeProjectId={project.id}
        onOpenProject={handleOpenSavedProject}
        onSaveCurrentAsCopy={handleSaveCurrentAsCopy}
        onDeleteProject={handleDeleteSavedProject}
        onImportProjectFile={handleImportProjectFile}
        onCreateNewBlank={handleStartBlank}
        onClose={() => setProjectsOpen(false)}
      />

      <StudioTaskbar
        projectName={project.name}
        activePageId={activePage.id}
        blocksCount={activePage.blocks.length}
        savedProjectsCount={savedProjects.length}
        lastSavedAt={project.lastSavedAt}
        saveToast={saveToast}
        viewport={viewport}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        canInstallApp={true}
        onSaveNow={handleSaveNow}
        onOpenProjects={() => setProjectsOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onInstallApp={handleInstallApp}
      />
    </div>
  );
}
