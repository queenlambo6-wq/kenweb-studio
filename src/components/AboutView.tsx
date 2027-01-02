import React from 'react';

interface AboutViewProps {
  onOpenBuilder: () => void;
  onDownloadInstaller: () => void;
}

export const AboutView: React.FC<AboutViewProps> = ({
  onOpenBuilder,
  onDownloadInstaller,
}) => {
  return (
    <main className="flex-1 overflow-y-auto bg-light-surface">
      {/* Hero Dedication Banner */}
      <section className="relative overflow-hidden bg-[#0F0F10] text-white border-b border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none opacity-35"
          style={{
            background:
              'radial-gradient(circle at 20% 20%, rgba(234,88,12,0.45), transparent 45%), radial-gradient(circle at 80% 75%, rgba(249,115,22,0.35), transparent 50%)',
          }}
        />
        <div className="relative max-w-4xl mx-auto px-6 py-14 md:py-20 text-center flex flex-col items-center gap-5">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#F97316] to-[#EA580C] shadow-2xl border-2 border-white/20 flex items-center justify-center">
            <span className="font-headline text-[42px] font-extrabold text-white leading-none">
              B
            </span>
          </div>

          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-[#FB923C]/40 bg-[#EA580C]/20 font-mono text-[11px] uppercase tracking-widest text-[#FDBA74]">
            <span className="material-symbols-outlined text-[14px]">favorite</span>
            100% Free Forever · A Tribute &amp; Dedication
          </span>

          <h1 className="font-headline text-[34px] md:text-[48px] font-extrabold leading-tight tracking-tight">
            Dedicated to{' '}
            <span className="text-[#FB923C]">Akere Beni Akwen</span>
          </h1>

          <p className="font-body text-[17px] md:text-[19px] text-white/85 max-w-2xl leading-relaxed">
            <strong>Beni Web Builder</strong> is built and gifted freely to the world in loving
            dedication to my wife, <strong>Akere Beni Akwen</strong> — whose strength, grace, and
            belief remain the true inspiration behind every line of this studio.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onOpenBuilder}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#F97316] text-white font-body text-label-lg font-semibold shadow-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">web</span>
              Open Visual Builder
            </button>
            <button
              type="button"
              onClick={onDownloadInstaller}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 text-white font-body text-label-lg font-semibold transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-[#FB923C]">
                install_desktop
              </span>
              Install PC App
            </button>
          </div>
        </div>
      </section>

      {/* Creator, Ownership & Inspiration Cards */}
      <section className="max-w-5xl mx-auto px-6 py-12 flex flex-col gap-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <article className="rounded-xl border border-light-outline-variant bg-white p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#FFF7ED] text-[#EA580C] inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">favorite</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#EA580C]">
              The Inspiration
            </span>
            <h2 className="font-headline text-title-lg font-bold text-[#0F0F10]">
              Akere Beni Akwen
            </h2>
            <p className="font-body text-body-md text-[#52525B] leading-relaxed">
              Named in honor of Akere Beni Akwen. This application stands as a free, lasting tribute
              to her constant encouragement and the inspiration she brings every single day.
            </p>
          </article>

          <article className="rounded-xl border border-light-outline-variant bg-white p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#FFF7ED] text-[#EA580C] inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">person</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#EA580C]">
              Creator &amp; Author
            </span>
            <h2 className="font-headline text-title-lg font-bold text-[#0F0F10]">
              Kenah Pascal
            </h2>
            <p className="font-body text-body-md text-[#52525B] leading-relaxed">
              Designed and created by <strong>Kenah Pascal</strong> to empower creators, founders,
              and small businesses to design, edit, and export world-class websites completely free.
            </p>
          </article>

          <article className="rounded-xl border border-light-outline-variant bg-white p-6 shadow-sm flex flex-col gap-3">
            <div className="w-11 h-11 rounded-lg bg-[#0F0F10] text-[#FB923C] inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[24px]">verified</span>
            </div>
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#EA580C]">
              Owned &amp; Published By
            </span>
            <h2 className="font-headline text-title-lg font-bold text-[#0F0F10]">
              Create For More
            </h2>
            <p className="font-body text-body-md text-[#52525B] leading-relaxed">
              <strong>Beni Web Builder</strong> is proudly owned by <strong>Create For More</strong>{' '}
              — committed to building accessible, high-craft digital tools that help people create
              more without barriers.
            </p>
          </article>
        </div>

        {/* Dedication Quote & License Summary */}
        <article className="rounded-2xl border-2 border-[#EA580C]/30 bg-gradient-to-br from-[#FFF7ED] to-white p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-2xl">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#EA580C] font-semibold">
              Free Forever License · Create For More
            </span>
            <h3 className="font-headline text-headline-md font-bold text-[#0F0F10]">
              &ldquo;Built with love, gifted freely so anyone can bring their ideas online.&rdquo;
            </h3>
            <p className="font-body text-body-md text-[#52525B]">
              Includes 38+ customizable templates, live block previews, E-Commerce Shop blocks,
              Icon Library, Asset Vault, Beni SEO Pro, Admin Panel, multi-project save/open, ZIP
              export, and Windows PC Installer.
            </p>
          </div>
          <div className="shrink-0 rounded-xl bg-[#0F0F10] text-white px-5 py-4 font-mono text-[12px] flex flex-col gap-1 min-w-[220px]">
            <span className="text-[#FB923C] font-semibold">Beni Web Builder v1.0.0</span>
            <span className="text-white/80">Author: Kenah Pascal</span>
            <span className="text-white/80">Owner: Create For More</span>
            <span className="text-white/80">Dedicated to: Akere Beni Akwen</span>
            <span className="text-emerald-400">License: 100% Free</span>
          </div>
        </article>
      </section>
    </main>
  );
};
