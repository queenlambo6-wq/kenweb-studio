import React, { useEffect, useState } from 'react';
import { AuthMode } from './AuthModal';
import { WORKSPACE_IMAGES } from '../data/catalog';

interface LandingPageProps {
  onOpenAuth: (mode: AuthMode) => void;
}

const STARS = [
  { top: '8%', left: '6%', size: 2, dur: '2.8s', delay: '0s' },
  { top: '14%', left: '19%', size: 3, dur: '3.6s', delay: '0.6s' },
  { top: '22%', left: '34%', size: 2, dur: '2.4s', delay: '1.1s' },
  { top: '10%', left: '48%', size: 3, dur: '4.1s', delay: '0.3s' },
  { top: '18%', left: '65%', size: 2, dur: '3.0s', delay: '1.5s' },
  { top: '9%', left: '79%', size: 3, dur: '3.4s', delay: '0.8s' },
  { top: '26%', left: '91%', size: 2, dur: '2.9s', delay: '0.2s' },
  { top: '38%', left: '12%', size: 2, dur: '3.8s', delay: '1.2s' },
  { top: '44%', left: '28%', size: 3, dur: '2.7s', delay: '0.4s' },
  { top: '34%', left: '54%', size: 2, dur: '3.5s', delay: '1.7s' },
  { top: '48%', left: '74%', size: 3, dur: '3.1s', delay: '0.9s' },
  { top: '58%', left: '88%', size: 2, dur: '2.6s', delay: '1.4s' },
  { top: '68%', left: '8%', size: 3, dur: '4.0s', delay: '0.5s' },
  { top: '76%', left: '24%', size: 2, dur: '3.2s', delay: '1.8s' },
  { top: '82%', left: '44%', size: 2, dur: '2.9s', delay: '0.7s' },
  { top: '72%', left: '62%', size: 3, dur: '3.7s', delay: '1.0s' },
  { top: '86%', left: '81%', size: 2, dur: '2.5s', delay: '0.1s' },
  { top: '62%', left: '41%', size: 2, dur: '3.3s', delay: '1.3s' },
];

const MOTION_STAGES = [
  {
    id: 'build',
    badge: '01 · BUILD WEBSITE',
    title: 'Drag & Drop Live Blocks',
    desc: 'Add headers, menus, galleries, pricing & contact forms with real visual previews.',
    logoLabel: 'KESTREL',
    logoUploaded: false,
    accent: '#EA580C',
    ctaText: 'Explore Works',
  },
  {
    id: 'logo',
    badge: '02 · UPLOAD YOUR LOGO',
    title: 'Instant Brand Logo Swap',
    desc: 'Upload your PNG/SVG logo in one click, resize it cleanly, and brand every header & footer.',
    logoLabel: 'STUDIO PRO',
    logoUploaded: true,
    accent: '#F97316',
    ctaText: 'Book Consult',
  },
  {
    id: 'style',
    badge: '03 · STYLE & WIDGETS',
    title: 'Colors, Fonts & WhatsApp',
    desc: 'Switch ThemeForest font pairings, customize colors, and activate floating WhatsApp chat.',
    logoLabel: 'STUDIO PRO',
    logoUploaded: true,
    accent: '#EA580C',
    ctaText: 'Start Project',
  },
  {
    id: 'export',
    badge: '04 · EXPORT ZIP',
    title: 'Host Anywhere in 1 Click',
    desc: 'Download an organized ZIP with HTML pages, css/, assets/, sitemap.xml & SEO tags.',
    logoLabel: 'STUDIO PRO',
    logoUploaded: true,
    accent: '#15803D',
    ctaText: 'Exported ZIP ✓',
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'dashboard_customize',
    title: 'Pick a Template or Blank Canvas',
    desc: 'Start with 26+ ThemeForest-grade templates or open a Blank Canvas and drag live-previewed blocks.',
  },
  {
    num: '02',
    icon: 'upload',
    title: 'Upload Your Logo & Brand Colors',
    desc: 'Swap in your custom logo, resize spacing and images, pick curated Google Fonts, and add buttons.',
  },
  {
    num: '03',
    icon: 'trending_up',
    title: 'Optimize SEO & Add WhatsApp',
    desc: 'Hit 90+ with Kenweb SEO Pro, install Google Analytics & Search Console, and add WhatsApp chat.',
  },
  {
    num: '04',
    icon: 'folder_zip',
    title: 'Download Organized ZIP & Launch',
    desc: 'Export clean HTML, css/styles.css, and assets/ ready to upload to any web host or Vercel.',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const [stageIdx, setStageIdx] = useState(0);
  const [activeShot, setActiveShot] = useState<'builder' | 'templates' | 'seo' | 'assets'>('builder');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % MOTION_STAGES.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, []);

  const stage = MOTION_STAGES[stageIdx];

  return (
    <div className="min-h-screen bg-[#0F0F10] text-white flex flex-col selection:bg-[#EA580C] selection:text-white">
      {/* Sticky Glass Dark Header */}
      <header className="sticky top-0 z-40 h-16 bg-[#0F0F10]/85 backdrop-blur-md border-b border-white/10 px-gutter-lg md:px-gutter-xl flex items-center justify-between">
        <div className="flex items-center gap-gutter-sm">
          <span className="w-8 h-8 rounded bg-[#EA580C] text-white inline-flex items-center justify-center font-headline text-title-md shadow-lg shadow-orange-600/30">
            B
          </span>
          <span className="font-headline text-headline-md tracking-tight text-white">
            Beni Web Builder
          </span>
          <span className="hidden sm:inline-block font-mono text-[11px] px-2 py-0.5 rounded bg-white/10 text-[#FB923C] border border-white/10">
            v2.5 PRO
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-gutter-xl font-body text-label-lg text-white/75">
          <a href="#app-screenshots" className="hover:text-[#FB923C] transition-colors">
            App Showcase
          </a>
          <a href="#how-it-works" className="hover:text-[#FB923C] transition-colors">
            How It Works
          </a>
          <a href="#export-ready" className="hover:text-[#FB923C] transition-colors">
            ZIP Export
          </a>
        </nav>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="px-gutter-md py-1.5 rounded border border-white/20 bg-white/5 text-white font-body text-label-lg hover:border-[#FB923C] hover:text-[#FB923C] transition-colors"
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => onOpenAuth('signup')}
            className="px-gutter-md py-1.5 rounded bg-[#EA580C] text-white font-body text-label-lg hover:bg-[#F97316] transition-colors shadow-lg shadow-orange-600/30"
          >
            Start Free
          </button>
        </div>
      </header>

      {/* Hero Section with Twinkling Starfield & Motion Graphics */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#0F0F10]">
        {/* Animated Starfield Background */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
          {STARS.map((star, idx) => (
            <span
              key={idx}
              className="kw-star absolute rounded-full bg-white"
              style={
                {
                  top: star.top,
                  left: star.left,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  '--twinkle-dur': star.dur,
                  '--twinkle-delay': star.delay,
                } as React.CSSProperties
              }
            />
          ))}
          {/* Shooting Star Streak */}
          <span
            className="kw-shooting-star absolute top-[12%] left-[18%] w-28 h-[1.5px] bg-gradient-to-r from-transparent via-[#FB923C] to-white rounded-full"
          />
          {/* Subtle Orange Radial Glow Orbs */}
          <div className="kw-orbit-glow absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#EA580C]/20 blur-[110px]" />
          <div className="kw-orbit-glow absolute -bottom-32 -left-24 w-[380px] h-[380px] rounded-full bg-[#F97316]/15 blur-[110px]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-6 flex flex-col gap-gutter-lg animate-kw-enter">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1 rounded-full bg-white/10 border border-[#FB923C]/40 font-mono text-[11px] text-[#FB923C]">
              <span className="w-2 h-2 rounded-full bg-[#F97316] animate-pulse" />
              BUILD WEBSITES VISUALLY · UPLOAD LOGO · EXPORT ZIP
            </div>

            <h1 className="font-headline text-[38px] md:text-[54px] leading-[1.06] tracking-tight font-bold text-white">
              Design Stunning Websites.{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F97316] via-[#FB923C] to-white">
                Own Every Pixel.
              </span>
            </h1>

            <p className="font-body text-[17px] md:text-[18px] leading-relaxed text-white/75 max-w-xl">
              Drag live-previewed blocks, upload your brand logo in one click, customize ThemeForest
              fonts &amp; colors, score 95+ with Kenweb SEO Pro, and export a clean ZIP ready for any server.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#EA580C] text-white font-body text-label-lg hover:bg-[#F97316] transition-all shadow-xl shadow-orange-600/35"
              >
                <span>Create Free Account</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-white/20 bg-white/5 text-white font-body text-label-lg hover:border-[#FB923C] transition-colors"
              >
                <span>Sign In to Studio</span>
              </button>
            </div>

            {/* Trust Stats */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-white/10 max-w-md">
              <div>
                <div className="font-headline text-headline-md text-[#FB923C]">26+</div>
                <div className="font-mono text-[11px] text-white/60">Pro Templates</div>
              </div>
              <div>
                <div className="font-headline text-headline-md text-[#FB923C]">14</div>
                <div className="font-mono text-[11px] text-white/60">Google Fonts</div>
              </div>
              <div>
                <div className="font-headline text-headline-md text-[#FB923C]">100%</div>
                <div className="font-mono text-[11px] text-white/60">ZIP Ownership</div>
              </div>
            </div>
          </div>

          {/* Right Animated Motion-Graphic Studio Showcase (Building Site + Uploading Logo) */}
          <div className="lg:col-span-6 relative animate-kw-enter-delay-1">
            {/* Motion Stage Stepper Pills */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              {MOTION_STAGES.map((st, idx) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStageIdx(idx)}
                  className={`px-2.5 py-1 rounded-full font-mono text-[10px] transition-all ${
                    idx === stageIdx
                      ? 'bg-[#EA580C] text-white shadow-md shadow-orange-600/40'
                      : 'bg-white/10 text-white/65 hover:bg-white/15'
                  }`}
                >
                  {st.badge}
                </button>
              ))}
            </div>

            {/* Interactive Animated App Frame */}
            <div className="rounded-xl border border-white/15 bg-[#18181B] shadow-2xl overflow-hidden animate-kw-float">
              {/* Studio Window Chrome */}
              <div className="h-10 px-4 bg-[#09090B] border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                </div>
                <span className="font-mono text-[11px] text-white/60">
                  beniwebbuilder.app / studio
                </span>
                <span
                  className="px-2 py-0.5 rounded text-white font-mono text-[10px] transition-colors"
                  style={{ backgroundColor: stage.accent }}
                >
                  {stage.id === 'export' ? 'ZIP Ready ✓' : 'Live Sync'}
                </span>
              </div>

              {/* Animated Studio Interior */}
              <div className="grid grid-cols-12 bg-[#F4F4F5] p-3.5 gap-3 text-[#0F0F10]">
                {/* Live Website Canvas being built */}
                <div className="col-span-8 rounded-lg border border-[#E4E4E7] bg-white p-3.5 flex flex-col gap-3 shadow-sm">
                  {/* Animated Navbar with Logo Upload Demo */}
                  <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-2.5">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded flex items-center justify-center text-white font-headline text-[11px] transition-all ${
                          stage.logoUploaded ? 'kw-logo-pop bg-[#EA580C]' : 'bg-[#0F0F10]'
                        }`}
                      >
                        {stage.logoUploaded ? (
                          <span className="material-symbols-outlined text-[14px]">auto_awesome</span>
                        ) : (
                          'K'
                        )}
                      </span>
                      <span className="font-headline text-[12px] font-bold tracking-tight">
                        {stage.logoLabel}
                      </span>
                      {stage.id === 'logo' && (
                        <span className="px-1.5 py-0.5 rounded bg-[#FFF0E6] text-[#EA580C] font-mono text-[9px] font-semibold animate-pulse">
                          Logo Uploaded!
                        </span>
                      )}
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-white text-[10px] font-semibold transition-colors"
                      style={{ backgroundColor: stage.accent }}
                    >
                      {stage.ctaText}
                    </span>
                  </div>

                  {/* Animated Hero Block dropping in */}
                  <div className="grid grid-cols-12 gap-2.5 items-center kw-block-motion">
                    <div className="col-span-7 flex flex-col gap-1.5">
                      <span className="font-mono text-[9px] uppercase text-[#EA580C]">
                        LIVE VISUAL BUILDER
                      </span>
                      <div className="font-headline text-[15px] font-bold leading-tight text-[#0F0F10]">
                        {stage.title}
                      </div>
                      <p className="font-body text-[11px] text-[#52525B] leading-snug">
                        {stage.desc}
                      </p>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span
                          className="px-2.5 py-1 rounded text-white text-[10px] font-semibold"
                          style={{ backgroundColor: stage.accent }}
                        >
                          {stage.ctaText}
                        </span>
                        <span className="px-2 py-1 rounded border border-[#E4E4E7] text-[10px] text-[#0F0F10]">
                          Preview
                        </span>
                      </div>
                    </div>
                    <div className="col-span-5 rounded overflow-hidden border border-[#E4E4E7] h-24">
                      <img
                        src={WORKSPACE_IMAGES[0].src}
                        alt="Live website canvas preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>

                  {/* Bottom Floating WhatsApp + SEO Pill inside mockup */}
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#E4E4E7]">
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" />
                      SEO Score: 96/100
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#25D366] text-white text-[10px] font-semibold shadow-sm">
                      <span className="material-symbols-outlined text-[12px]">chat</span>
                      WhatsApp
                    </span>
                  </div>
                </div>

                {/* Right Live Inspector Panel */}
                <div className="col-span-4 rounded-lg border border-[#E4E4E7] bg-white p-3 flex flex-col gap-2.5 shadow-sm">
                  <span className="font-mono text-[9px] font-semibold text-[#EA580C] uppercase">
                    Style &amp; Logo
                  </span>
                  <div
                    className={`rounded border p-2 text-center transition-all ${
                      stage.id === 'logo'
                        ? 'border-[#EA580C] bg-[#FFF0E6]'
                        : 'border-dashed border-[#D4D4D8] bg-[#FAFAFA]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#EA580C] block">
                      cloud_upload
                    </span>
                    <span className="font-body text-[10px] font-semibold text-[#0F0F10]">
                      {stage.logoUploaded ? 'logo.svg ✓' : 'Upload Logo'}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    <span className="h-4 rounded bg-white border border-[#E4E4E7]" />
                    <span className="h-4 rounded bg-[#EA580C]" />
                    <span className="h-4 rounded bg-[#0F0F10]" />
                    <span className="h-4 rounded bg-[#FFF0E6] border border-[#EA580C]" />
                  </div>
                  <div className="space-y-1.5 pt-1">
                    <div className="h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">
                      <div className="w-3/4 h-full bg-[#EA580C]" />
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">
                      <div className="w-1/2 h-full bg-[#0F0F10]" />
                    </div>
                  </div>
                  <div className="mt-auto px-2 py-1 rounded bg-[#0F0F10] text-white text-center font-mono text-[9px]">
                    + Add Button
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive App Screenshots Showcase (White Surface Contrast) */}
      <section id="app-screenshots" className="bg-white text-[#0F0F10] py-16 md:py-24 border-b border-[#E4E4E7]">
        <div className="max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs max-w-2xl">
              <span className="font-mono text-mono-sm text-[#EA580C] uppercase tracking-wider">
                Inside Beni Web Builder
              </span>
              <h2 className="font-headline text-headline-lg md:text-[34px] text-[#0F0F10]">
                Explore Real App Screenshots Before You Sign Up
              </h2>
              <p className="font-body text-body-lg text-[#52525B]">
                Click any workspace view below to inspect the visual builder, template marketplace, SEO Pro analyzer, and free online photo vault.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F4F5] p-1 rounded-lg border border-[#E4E4E7]">
              {(
                [
                  { id: 'builder', label: 'Visual Builder' },
                  { id: 'templates', label: '26+ Templates' },
                  { id: 'seo', label: 'SEO Pro & Plugins' },
                  { id: 'assets', label: 'Free Photo Vault' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveShot(tab.id)}
                  className={`px-3.5 py-1.5 rounded font-body text-label-md transition-colors ${
                    activeShot === tab.id
                      ? 'bg-[#EA580C] text-white shadow-sm'
                      : 'text-[#52525B] hover:text-[#0F0F10]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* High-Craft App Screenshot Frame */}
          <div className="rounded-xl border-2 border-[#0F0F10] bg-[#FAFAFA] shadow-2xl overflow-hidden animate-kw-enter">
            {/* Mock Studio Top Bar */}
            <div className="h-11 bg-[#0F0F10] text-white px-4 flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded bg-[#EA580C] inline-flex items-center justify-center font-headline text-[11px]">
                  B
                </span>
                <span className="font-headline font-semibold">Beni Web Builder</span>
                <span className="text-white/40">/</span>
                <span className="font-mono text-[#FB923C]">
                  {activeShot === 'builder'
                    ? 'Builder · Home'
                    : activeShot === 'templates'
                    ? 'Template Marketplace (26)'
                    : activeShot === 'seo'
                    ? 'Kenweb SEO Pro · 96/100'
                    : 'Free Online Photo Database'}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded bg-[#EA580C] text-white font-mono text-[10px]">
                Export ZIP
              </span>
            </div>

            {activeShot === 'builder' && (
              <div className="grid grid-cols-1 md:grid-cols-12 p-5 gap-5 bg-[#F4F4F5]">
                <div className="md:col-span-8 rounded-lg border border-[#E4E4E7] bg-white overflow-hidden shadow-sm">
                  <div className="px-5 py-3 border-b border-[#E4E4E7] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded bg-[#EA580C] text-white inline-flex items-center justify-center font-bold text-xs">
                        K
                      </span>
                      <span className="font-headline font-bold text-sm">KESTREL STUDIO</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-[#52525B]">
                      <span>Works</span>
                      <span>Pricing</span>
                      <span className="px-2.5 py-1 rounded bg-[#EA580C] text-white font-semibold">
                        Book Consult
                      </span>
                    </div>
                  </div>
                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[11px] text-[#EA580C]">ARCHITECTURE · PORTLAND</span>
                      <h3 className="font-headline text-2xl font-bold leading-tight">
                        Quiet Architecture for Everyday Living
                      </h3>
                      <p className="text-sm text-[#52525B]">
                        Edit any headline inline, upload your custom logo, resize photos, and add WhatsApp chat.
                      </p>
                      <div className="flex gap-2 pt-2">
                        <span className="px-3.5 py-1.5 rounded bg-[#EA580C] text-white text-xs font-semibold">
                          Explore Works
                        </span>
                        <span className="px-3.5 py-1.5 rounded border border-[#E4E4E7] text-xs font-semibold">
                          + Add Button
                        </span>
                      </div>
                    </div>
                    <img
                      src={WORKSPACE_IMAGES[0].src}
                      alt="Builder canvas screenshot"
                      className="w-full h-44 object-cover rounded border border-[#E4E4E7]"
                    />
                  </div>
                </div>
                <div className="md:col-span-4 rounded-lg border border-[#E4E4E7] bg-white p-4 flex flex-col gap-3 shadow-sm">
                  <span className="font-mono text-[11px] font-semibold text-[#EA580C] uppercase">
                    Block Style Inspector
                  </span>
                  <div className="rounded border border-[#EA580C] bg-[#FFF0E6] p-2.5 flex items-center justify-between">
                    <span className="font-body text-xs font-semibold text-[#9A3412]">
                      Custom Logo Uploaded
                    </span>
                    <span className="font-mono text-[10px] text-[#EA580C]">28px</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    <span className="h-7 rounded bg-white border border-[#E4E4E7]" />
                    <span className="h-7 rounded bg-[#EA580C]" />
                    <span className="h-7 rounded bg-[#0F0F10]" />
                    <span className="h-7 rounded bg-[#F4F4F5] border border-[#E4E4E7]" />
                  </div>
                  <div className="text-xs text-[#52525B] space-y-2 pt-1">
                    <div className="flex justify-between">
                      <span>Vertical Padding</span>
                      <span className="font-mono text-[#0F0F10]">40px</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">
                      <div className="w-2/3 h-full bg-[#EA580C]" />
                    </div>
                    <div className="flex justify-between">
                      <span>Mobile 3-Line Menu</span>
                      <span className="font-mono text-[#EA580C]">Dark Bold</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeShot === 'templates' && (
              <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-5 bg-[#F4F4F5]">
                {[
                  { name: 'Nexus AI Platform', font: 'Space Grotesk + Inter', img: WORKSPACE_IMAGES[5].src, tag: 'SaaS · Dark' },
                  { name: 'Velvet & Oak Furniture', font: 'Fraunces + Inter', img: WORKSPACE_IMAGES[2].src, tag: 'eCommerce' },
                  { name: 'Kanso Fine Dining', font: 'Playfair Display + DM Sans', img: WORKSPACE_IMAGES[4].src, tag: 'Hospitality' },
                ].map((tpl) => (
                  <div key={tpl.name} className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden shadow-sm">
                    <img src={tpl.img} alt={tpl.name} className="w-full h-36 object-cover" />
                    <div className="p-3.5 flex flex-col gap-1">
                      <span className="font-mono text-[10px] text-[#EA580C] uppercase">{tpl.tag}</span>
                      <span className="font-headline font-bold text-sm">{tpl.name}</span>
                      <span className="font-mono text-[11px] text-[#52525B]">{tpl.font}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeShot === 'seo' && (
              <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-5 bg-[#F4F4F5]">
                <div className="md:col-span-7 rounded-lg border border-[#E4E4E7] bg-white p-5 flex flex-col gap-2">
                  <span className="font-mono text-[11px] text-[#EA580C] uppercase">Google SERP Live Preview</span>
                  <span className="text-xs text-emerald-700">https://kestrel.mywebsite.com/index.html</span>
                  <span className="text-lg text-[#1a0dab]">Home — Kestrel Architects | Portland Timber Studio</span>
                  <p className="text-xs text-[#52525B]">
                    Explore climate-responsive architecture, project galleries, fixed-scope fees, and direct consultation booking.
                  </p>
                </div>
                <div className="md:col-span-5 rounded-lg border border-[#E4E4E7] bg-white p-5 flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full border-4 border-emerald-500 text-emerald-600 flex flex-col items-center justify-center shrink-0">
                    <span className="font-headline text-xl font-bold leading-none">96</span>
                    <span className="font-mono text-[9px]">/100</span>
                  </div>
                  <div className="text-xs space-y-1">
                    <div className="font-headline text-sm font-bold">Great SEO Health</div>
                    <div className="text-[#52525B]">✓ Google Analytics 4 Ready</div>
                    <div className="text-[#52525B]">✓ Search Console + XML Sitemap</div>
                    <div className="text-[#52525B]">✓ Schema.org JSON-LD Active</div>
                  </div>
                </div>
              </div>
            )}

            {activeShot === 'assets' && (
              <div className="p-6 grid grid-cols-2 sm:grid-cols-4 gap-4 bg-[#F4F4F5]">
                {WORKSPACE_IMAGES.slice(0, 4).map((im, i) => (
                  <div key={i} className="rounded-lg border border-[#E4E4E7] bg-white overflow-hidden shadow-sm">
                    <img src={im.src} alt={im.title} className="w-full h-32 object-cover" />
                    <div className="p-2.5 flex items-center justify-between">
                      <span className="font-headline text-xs font-semibold truncate">{im.title}</span>
                      <span className="font-mono text-[10px] text-[#EA580C]">Free ↓</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How It Works — 4 Clear Steps */}
      <section id="how-it-works" className="bg-[#FAFAFA] text-[#0F0F10] py-16 md:py-20 border-b border-[#E4E4E7]">
        <div className="max-w-6xl mx-auto px-gutter-lg md:px-gutter-xl">
          <div className="text-center max-w-2xl mx-auto mb-12 flex flex-col gap-gutter-xs">
            <span className="font-mono text-mono-sm text-[#EA580C] uppercase tracking-wider">
              Quick Directions
            </span>
            <h2 className="font-headline text-headline-lg md:text-[32px] text-[#0F0F10]">
              How to Build &amp; Launch Your Website in 4 Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
            {STEPS.map((step) => (
              <article
                key={step.num}
                className="rounded-xl border border-[#E4E4E7] bg-white p-gutter-xl flex flex-col gap-gutter-sm hover:border-[#EA580C] transition-colors shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="w-10 h-10 rounded-lg bg-[#FFF0E6] text-[#EA580C] inline-flex items-center justify-center">
                    <span className="material-symbols-outlined text-[22px]">{step.icon}</span>
                  </span>
                  <span className="font-mono text-title-md text-[#A1A1AA]">{step.num}</span>
                </div>
                <h3 className="font-headline text-title-md text-[#0F0F10] pt-1">{step.title}</h3>
                <p className="font-body text-body-md text-[#52525B]">{step.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final Starry Dark CTA Banner */}
      <section id="export-ready" className="relative overflow-hidden bg-[#0F0F10] py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-gutter-lg md:px-gutter-xl relative z-10">
          <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#18181B] via-[#0F0F10] to-[#431407]/40 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xl shadow-2xl">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-mono text-mono-sm text-[#FB923C]">
                READY TO LAUNCH YOUR SITE?
              </span>
              <h2 className="font-headline text-headline-lg md:text-[32px] text-white">
                Start Building Free with Beni Web Builder Today.
              </h2>
              <p className="font-body text-body-md text-white/75">
                Upload your logo, customize blocks, connect WhatsApp &amp; email forms, and export an organized ZIP ready for any web server.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="shrink-0 px-7 py-3.5 rounded-lg bg-[#EA580C] text-white font-body text-label-lg hover:bg-[#F97316] transition-colors shadow-xl shadow-orange-600/35"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </section>

      <footer className="mt-auto border-t border-white/10 bg-[#09090B] py-7 px-gutter-xl text-center font-body text-body-sm text-white/60 flex flex-col items-center gap-1.5">
        <div>
          © 2027 <strong className="text-white/90">Beni Web Builder</strong> · Owned by{' '}
          <strong className="text-[#FB923C]">Create For More</strong> · Created by{' '}
          <strong className="text-white/90">Kenah Pascal</strong>
        </div>
        <div className="text-[12px] text-white/45">
          100% Free Forever — Dedicated with love to <span className="text-[#FDBA74]">Akere Beni Akwen</span>, our inspiration.
        </div>
      </footer>
    </div>
  );
};
