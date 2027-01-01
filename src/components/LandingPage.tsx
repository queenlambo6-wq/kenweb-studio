import React from 'react';
import { AuthMode } from './AuthModal';

interface LandingPageProps {
  onOpenAuth: (mode: AuthMode) => void;
}

const STEPS = [
  {
    num: '01',
    icon: 'dashboard_customize',
    title: 'Choose a Template or Blank Canvas',
    desc: 'Start with a crafted studio template or open a clean Blank Canvas and assemble headers, menus, galleries, and footers in seconds.',
  },
  {
    num: '02',
    icon: 'tune',
    title: 'Style Colors, Logos & Resizing Live',
    desc: 'Click any text to edit inline, swap logos, resize images and padding with live sliders, and add custom buttons or WhatsApp widgets.',
  },
  {
    num: '03',
    icon: 'devices',
    title: 'Preview on Desktop, Tablet & Phone',
    desc: 'Switch viewports instantly with a realistic mobile frame so every grid, menu, and contact form feels crisp on any screen.',
  },
  {
    num: '04',
    icon: 'folder_zip',
    title: 'Export Organized ZIP & Host Anywhere',
    desc: 'Download your entire website as a clean ZIP archive with organized HTML pages, css/ styles, and assets/ ready for any host.',
  },
];

const FEATURES = [
  {
    icon: 'photo_library',
    title: 'Built-In Asset Vault',
    desc: 'Store demo photography and upload your own local images in one organized studio library.',
  },
  {
    icon: 'chat',
    title: 'WhatsApp & Floating Widgets',
    desc: 'Add floating WhatsApp chat buttons, announcement bars, and scroll-to-top widgets with zero code.',
  },
  {
    icon: 'mail',
    title: 'Direct Email Contact Forms',
    desc: 'Enter your email address once on any contact form so visitor inquiries route straight to your inbox.',
  },
  {
    icon: 'offline_pin',
    title: '100% Offline-First Ownership',
    desc: 'Zero vendor lock-in. Your projects save locally and export as pure, clean static HTML & CSS.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  return (
    <div className="min-h-screen bg-light-surface text-light-on-surface flex flex-col">
      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 h-16 bg-light-surface-container-lowest/90 backdrop-blur-md border-b border-light-outline-variant px-gutter-lg md:px-gutter-xl flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-8 h-8 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center font-headline text-title-md shadow-sm">
            K
          </span>
          <span className="font-headline text-headline-md tracking-tight text-light-on-surface">
            Kenweb Studio
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container">
            v2.0
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-gutter-xl font-body text-label-lg text-light-on-surface-variant">
          <a href="#how-it-works" className="hover:text-light-primary transition-colors">
            How It Works
          </a>
          <a href="#features" className="hover:text-light-primary transition-colors">
            Features
          </a>
          <a href="#export-ready" className="hover:text-light-primary transition-colors">
            ZIP Export
          </a>
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:border-light-primary transition-colors"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-colors shadow-sm"
          >
            Start Free
          </button>
        </div>
      </header>

      {/* Captivating Hero */}
      <section className="relative overflow-hidden border-b border-light-outline-variant bg-gradient-to-b from-light-surface-container-lowest via-light-surface to-light-surface-container-low">
        <div className="max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg animate-kw-enter">
            <div className="inline-flex items-center gap-2 self-start px-3 py-1 rounded-full bg-light-secondary-container/70 border border-light-primary/20 font-mono text-mono-sm text-light-on-secondary-container">
              <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
              OFFLINE-FIRST VISUAL WEB DESIGNER
            </div>

            <h1 className="font-headline text-[38px] md:text-[52px] leading-[1.08] tracking-tight font-bold text-light-on-surface">
              Craft Premium Websites Visually.{' '}
              <span className="text-light-primary">Own Every Line of Code.</span>
            </h1>

            <p className="font-body text-[17px] md:text-[18px] leading-relaxed text-light-on-surface-variant max-w-xl">
              Design responsive pages with live color controls, custom logos, WhatsApp chat widgets,
              an organized Asset Vault, and one-click ZIP exports ready for any server on earth.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded bg-light-primary text-light-on-primary font-body text-label-lg hover:bg-light-primary-container transition-all shadow-md"
              >
                <span>Create Free Account</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-lg hover:border-light-primary transition-colors"
              >
                <span>Sign In to Workspace</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-lg pt-2 font-mono text-mono-sm text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-success">check_circle</span>
                28+ Modular Blocks
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-success">check_circle</span>
                WhatsApp &amp; Email Forms
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-success">check_circle</span>
                Organized ZIP Export
              </span>
            </div>
          </div>

          {/* Right Animated Studio Preview Mockup */}
          <div className="lg:col-span-6 relative animate-kw-enter-delay-1">
            <div className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden animate-kw-float">
              {/* Mock Window Bar */}
              <div className="h-10 px-4 bg-light-inverse-surface text-light-inverse-on-surface flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[11px] text-white/70">kestrel.kenweb.local/index.html</span>
                <span className="px-2 py-0.5 rounded bg-brand-cyan text-white font-mono text-[10px]">
                  Export ZIP
                </span>
              </div>

              {/* Mock Studio Split */}
              <div className="grid grid-cols-12 bg-light-surface-container-low p-4 gap-3">
                {/* Canvas Preview */}
                <div className="col-span-8 rounded border border-light-outline-variant bg-white p-4 flex flex-col gap-3 shadow-sm">
                  <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                    <span className="font-headline text-label-md text-light-on-surface flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-brand-cyan" /> KESTREL
                    </span>
                    <span className="px-2 py-0.5 rounded bg-light-primary text-white text-[10px] font-body">
                      Book Consult
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <span className="font-mono text-[10px] text-light-primary">PORTLAND · ARCHITECTURE</span>
                    <div className="font-headline text-headline-md text-light-on-surface leading-tight">
                      Quiet Architecture for Everyday Living
                    </div>
                    <div className="h-20 rounded bg-gradient-to-br from-light-secondary-container via-light-surface-container-low to-light-tertiary-container border border-light-outline-variant flex items-center justify-center">
                      <span className="material-symbols-outlined text-[28px] text-light-primary/60">
                        landscape
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex gap-1.5">
                      <span className="px-2.5 py-1 rounded bg-light-primary text-white text-[10px]">Explore</span>
                      <span className="px-2.5 py-1 rounded border border-light-outline-variant text-[10px]">Brief</span>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#25D366] text-white text-[10px] font-body">
                      <span className="material-symbols-outlined text-[12px]">chat</span> WhatsApp
                    </span>
                  </div>
                </div>

                {/* Inspector Preview */}
                <div className="col-span-4 rounded border border-light-outline-variant bg-white p-3 flex flex-col gap-2.5">
                  <span className="font-mono text-[10px] text-light-primary uppercase">Style Inspector</span>
                  <div className="grid grid-cols-4 gap-1">
                    <span className="h-4 rounded bg-white border border-light-outline-variant" />
                    <span className="h-4 rounded bg-[#F4F2ED] border border-light-outline-variant" />
                    <span className="h-4 rounded bg-[#006575]" />
                    <span className="h-4 rounded bg-[#181C1E]" />
                  </div>
                  <div className="space-y-1">
                    <div className="h-1.5 rounded bg-light-surface-container-high overflow-hidden">
                      <div className="w-2/3 h-full bg-light-primary" />
                    </div>
                    <div className="h-1.5 rounded bg-light-surface-container-high overflow-hidden">
                      <div className="w-1/2 h-full bg-brand-cyan" />
                    </div>
                  </div>
                  <div className="mt-auto rounded bg-light-surface-container-low p-2 text-[10px] font-mono text-light-on-surface-variant">
                    + Add Button
                    <br />
                    Upload Logo
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — Small Clear Directions */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl py-16 md:py-20 w-full">
        <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-gutter-xs animate-kw-enter">
          <span className="font-mono text-mono-sm text-light-primary uppercase tracking-wider">
            Quick Start Guide
          </span>
          <h2 className="font-headline text-headline-lg md:text-[32px] text-light-on-surface">
            From Blank Page to Live Website in 4 Steps
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant">
            No steep learning curve. Everything you need is arranged on one clean drafting table.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {STEPS.map((step) => (
            <article
              key={step.num}
              className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-xl flex flex-col gap-gutter-sm hover:border-light-primary transition-colors shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container inline-flex items-center justify-center">
                  <span className="material-symbols-outlined text-[22px]">{step.icon}</span>
                </span>
                <span className="font-mono text-title-md text-light-outline">{step.num}</span>
              </div>
              <h3 className="font-headline text-title-md text-light-on-surface pt-1">
                {step.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">{step.desc}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Premium Features Grid */}
      <section id="features" className="bg-light-surface-container-low border-t border-b border-light-outline-variant py-16">
        <div className="max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-xs"
              >
                <span className="material-symbols-outlined text-[26px] text-light-primary">{f.icon}</span>
                <h3 className="font-headline text-title-md text-light-on-surface">{f.title}</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Export Banner */}
      <section id="export-ready" className="max-w-5xl mx-auto px-gutter-lg md:px-gutter-xl py-16 w-full">
        <div className="rounded-xl bg-light-inverse-surface text-light-inverse-on-surface p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xl shadow-xl">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-mono text-mono-sm text-light-inverse-primary">
              READY TO BUILD YOUR SITE?
            </span>
            <h2 className="font-headline text-headline-lg md:text-[30px] text-white">
              Sign in and launch your workspace in seconds.
            </h2>
            <p className="font-body text-body-md text-white/75">
              Export clean HTML pages, a dedicated <code className="font-mono text-light-inverse-primary">css/</code> stylesheet, and an organized <code className="font-mono text-light-inverse-primary">assets/</code> folder inside a single ZIP ready to upload anywhere.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="shrink-0 px-6 py-3 rounded bg-brand-cyan text-white font-body text-label-lg hover:bg-light-primary transition-colors shadow-md"
          >
            Create Free Account
          </button>
        </div>
      </section>

      <footer className="mt-auto border-t border-light-outline-variant bg-light-surface-container-lowest py-6 px-gutter-xl text-center font-body text-body-sm text-light-on-surface-variant">
        © 2027 Kenweb Studio · Offline Visual Website Builder
      </footer>
    </div>
  );
};
