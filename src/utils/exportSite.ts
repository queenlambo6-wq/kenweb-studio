import JSZip from 'jszip';
import { BlockButton, BlockInstance, PageData, SiteProject } from '../types/studio';

function escapeHtml(str: string): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderButtonsHtml(buttons: BlockButton[] | undefined, accent = '#006575'): string {
  if (!Array.isArray(buttons) || buttons.length === 0) return '';
  return `<div class="kw-actions">${buttons
    .map((b) => {
      const bg = b.bgColor || (b.style === 'amber' ? '#D97706' : b.style === 'primary' ? accent : 'transparent');
      const color = b.style === 'secondary' || b.style === 'ghost' ? 'inherit' : b.textColor || '#FFFFFF';
      const border = b.style === 'secondary' ? '1px solid currentColor' : '1px solid transparent';
      return `<a class="kw-btn" style="background:${escapeHtml(bg)};color:${escapeHtml(color)};border:${border};" href="${escapeHtml(b.href || '#')}">${escapeHtml(b.label)}</a>`;
    })
    .join('')}</div>`;
}

function styleAttr(block: BlockInstance): string {
  const st = block.style || {};
  const parts: string[] = [];
  if (st.bgImage) {
    const op = Math.min(0.95, Math.max(0, (st.overlayOpacity ?? 45) / 100));
    const ov = st.overlayColor || '#0F0F10';
    parts.push(`background-image:linear-gradient(${ov}${Math.round(op * 255).toString(16).padStart(2, '0')},${ov}${Math.round(op * 255).toString(16).padStart(2, '0')}),url('${st.bgImage}')`);
    parts.push('background-size:cover;background-position:center');
  } else if (st.bgColor) {
    parts.push(`background:${st.bgColor}`);
  }
  if (st.textColor) parts.push(`color:${st.textColor}`);
  if (st.paddingY != null) parts.push(`padding-top:${st.paddingY}px;padding-bottom:${st.paddingY}px`);
  if (st.textAlign) parts.push(`text-align:${st.textAlign}`);
  return parts.length ? ` style="${parts.join(';')}"` : '';
}

function renderBrandHtml(d: Record<string, any>, logoHeight = 28): string {
  const logo = d.logoUrl
    ? `<img src="${escapeHtml(d.logoUrl)}" alt="${escapeHtml(d.brand)}" style="height:${logoHeight}px;width:auto;object-fit:contain;" />`
    : `<span class="kw-dot"></span>`;
  return `<div class="kw-brand">${logo}<span>${escapeHtml(d.brand || 'STUDIO')}</span></div>`;
}

function renderBlockHtml(block: BlockInstance): string {
  const d = block.data;
  const st = block.style || {};
  const accent = st.accentColor || '#006575';
  const anchor = block.anchorId ? ` id="${escapeHtml(block.anchorId)}"` : '';
  const inline = styleAttr(block);

  switch (block.variant) {
    case 'menu-clean':
    case 'menu-dark':
    case 'menu-centered':
    case 'menu-utility-bar':
      return `<header class="kw-section kw-nav"${inline}>
  <div class="kw-container kw-nav-inner">
    ${renderBrandHtml(d, st.logoHeight ?? 28)}
    <nav class="kw-links">
      ${[...(d.links || []), ...(d.leftLinks || []), ...(d.rightLinks || [])]
        .map((l: string) => {
          const href = (d.linkTargets && d.linkTargets[l]) || `#${l.toLowerCase()}`;
          return `<a href="${escapeHtml(href)}">${escapeHtml(l)}</a>`;
        })
        .join('')}
      ${renderButtonsHtml(d.buttons, accent)}
    </nav>
  </div>
</header>`;

    case 'hdr-split':
      return `<section${anchor} class="kw-section"${inline}>
  <div class="kw-container kw-grid-2 kw-align-center">
    <div>
      <p class="kw-mono" style="color:${escapeHtml(accent)}">${escapeHtml(d.eyebrow)}</p>
      <h1 class="kw-display">${escapeHtml(d.headline)}</h1>
      <p class="kw-lead">${escapeHtml(d.subheadline)}</p>
      ${renderButtonsHtml(d.buttons, accent)}
    </div>
    <div>
      <img class="kw-img" style="height:${st.imageHeight ?? 290}px;border-radius:${st.borderRadius ?? 4}px" src="${escapeHtml(d.image?.src)}" alt="${escapeHtml(d.image?.alt)}" title="${escapeHtml(d.image?.title)}" />
    </div>
  </div>
</section>`;

    case 'hdr-full':
    case 'hdr-cover':
    case 'hdr-saas':
    case 'cta-banner':
      return `<section${anchor} class="kw-section kw-center"${inline}>
  <div class="kw-container">
    <p class="kw-mono" style="color:${escapeHtml(accent)}">${escapeHtml(d.eyebrow || '')}</p>
    <h1 class="kw-display">${escapeHtml(d.headline || d.heading || '')}</h1>
    <p class="kw-lead kw-mx-auto">${escapeHtml(d.subheadline || d.subheading || '')}</p>
    <div class="kw-justify-center" style="display:flex;justify-content:center;">${renderButtonsHtml(d.buttons, accent)}</div>
    ${d.image?.src ? `<img class="kw-img" style="margin-top:24px;height:${st.imageHeight ?? 320}px;border-radius:${st.borderRadius ?? 4}px" src="${escapeHtml(d.image.src)}" alt="${escapeHtml(d.image.alt)}" />` : ''}
  </div>
</section>`;

    case 'feat-3col':
    case 'feat-grid6':
      return `<section${anchor} class="kw-section kw-surface-low">
  <div class="kw-container">
    <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
    <p class="kw-muted">${escapeHtml(d.subheading)}</p>
    <div class="kw-grid-3">
      ${(d.items || [])
        .map(
          (item: any) => `<article class="kw-card">
        <h3 class="kw-h3">${escapeHtml(item.title)}</h3>
        <p class="kw-muted">${escapeHtml(item.desc)}</p>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    case 'feat-split':
      return `<section${anchor} class="kw-section">
  <div class="kw-container kw-grid-2 kw-align-center">
    <img class="kw-img kw-img-hero" src="${escapeHtml(d.image?.src)}" alt="${escapeHtml(d.image?.alt)}" />
    <div>
      <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
      <p class="kw-muted">${escapeHtml(d.desc)}</p>
      <ul class="kw-list">
        ${(d.bullets || []).map((b: string) => `<li>${escapeHtml(b)}</li>`).join('')}
      </ul>
    </div>
  </div>
</section>`;

    case 'gal-2up':
      return `<section${anchor} class="kw-section">
  <div class="kw-container">
    <div class="kw-flex-between">
      <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
      <span class="kw-mono kw-muted">${escapeHtml(d.years)}</span>
    </div>
    <div class="kw-grid-2">
      ${(d.items || [])
        .map(
          (item: any) => `<figure class="kw-figure">
        <img class="kw-img kw-img-gal" src="${escapeHtml(item.image?.src)}" alt="${escapeHtml(item.image?.alt)}" />
        <figcaption class="kw-flex-between kw-pad-sm">
          <strong>${escapeHtml(item.title)}</strong>
          <span class="kw-mono kw-muted">${escapeHtml(item.meta)}</span>
        </figcaption>
      </figure>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    case 'shop-grid':
      return `<section${anchor} class="kw-section"${inline}>
  <div class="kw-container">
    <span class="kw-mono" style="color:${escapeHtml(accent)}">${escapeHtml(d.eyebrow || 'ONLINE STORE')}</span>
    <h2 class="kw-h2">${escapeHtml(d.heading || 'Featured Products')}</h2>
    <p class="kw-muted">${escapeHtml(d.subheading || '')}</p>
    <div class="kw-grid-3" style="margin-top:24px;">
      ${(d.products || [])
        .map(
          (p: any) => `<article class="kw-card" style="padding:0;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;">
        <div>
          <img src="${escapeHtml(p.image?.src)}" alt="${escapeHtml(p.name)}" style="width:100%;height:220px;object-fit:cover;display:block;" />
          <div style="padding:18px;">
            <span class="kw-mono kw-muted">${escapeHtml(p.category || '')} · ${escapeHtml(p.stock || 'In Stock')}</span>
            <h3 class="kw-h3" style="margin:6px 0;">${escapeHtml(p.name)}</h3>
            <p class="kw-price" style="color:${escapeHtml(accent)};margin:4px 0;">${escapeHtml(p.price)}</p>
            <p class="kw-muted">${escapeHtml(p.desc)}</p>
          </div>
        </div>
        <div style="padding:0 18px 18px;">
          <a class="kw-btn kw-btn-primary" style="width:100%;text-align:center;background:${escapeHtml(accent)};" href="${escapeHtml(p.buyHref || d.defaultBuyHref || '#contact')}">${escapeHtml(p.buyLabel || 'Buy Now')}</a>
        </div>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    case 'shop-featured':
      return `<section${anchor} class="kw-section"${inline}>
  <div class="kw-container kw-grid-2" style="align-items:center;">
    <img src="${escapeHtml(d.image?.src)}" alt="${escapeHtml(d.name)}" style="width:100%;border-radius:12px;object-fit:cover;max-height:420px;" />
    <div>
      <span class="kw-mono" style="color:${escapeHtml(accent)}">${escapeHtml(d.badge || 'FEATURED')}</span>
      <h2 class="kw-h2">${escapeHtml(d.name)}</h2>
      <p class="kw-price" style="color:${escapeHtml(accent)}">${escapeHtml(d.price)}</p>
      <p class="kw-muted">${escapeHtml(d.desc)}</p>
      <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
        <a class="kw-btn kw-btn-primary" style="background:${escapeHtml(accent)};" href="${escapeHtml(d.buyHref || '#contact')}">${escapeHtml(d.buyLabel || 'Buy Now')}</a>
        <a class="kw-btn kw-btn-secondary" href="${escapeHtml(d.secondaryHref || '#contact')}">${escapeHtml(d.secondaryLabel || 'Ask a Question')}</a>
      </div>
    </div>
  </div>
</section>`;

    case 'ppl-pricing':
      return `<section${anchor} class="kw-section kw-surface-low">
  <div class="kw-container kw-grid-3">
    <article class="kw-card">
      <div class="kw-person-head">
        <img class="kw-avatar" src="${escapeHtml(d.person?.image?.src)}" alt="${escapeHtml(d.person?.image?.alt)}" />
        <div>
          <h3 class="kw-h3">${escapeHtml(d.person?.name)}</h3>
          <p class="kw-muted">${escapeHtml(d.person?.role)}</p>
        </div>
      </div>
      <p class="kw-muted">${escapeHtml(d.person?.bio)}</p>
    </article>
    ${(d.tiers || [])
      .map(
        (t: any) => `<article class="kw-card ${t.featured ? 'kw-card-featured' : ''}">
      <span class="kw-mono">${escapeHtml(t.tag)}</span>
      <h3 class="kw-h3">${escapeHtml(t.name)}</h3>
      <p class="kw-price">${escapeHtml(t.price)}</p>
      <p class="kw-muted">${escapeHtml(t.desc)}</p>
      <a class="kw-btn ${t.featured ? 'kw-btn-primary' : 'kw-btn-secondary'}" href="#contact">${escapeHtml(t.cta)}</a>
    </article>`
      )
      .join('')}
  </div>
</section>`;

    case 'prc-tiers':
      return `<section${anchor} class="kw-section kw-surface-low">
  <div class="kw-container">
    <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
    <div class="kw-grid-2">
      ${(d.tiers || [])
        .map(
          (t: any) => `<article class="kw-card ${t.featured ? 'kw-card-featured' : ''}">
        <span class="kw-mono">${escapeHtml(t.tag)}</span>
        <h3 class="kw-h3">${escapeHtml(t.name)}</h3>
        <p class="kw-price">${escapeHtml(t.price)}</p>
        <p class="kw-muted">${escapeHtml(t.desc)}</p>
        <a class="kw-btn ${t.featured ? 'kw-btn-primary' : 'kw-btn-secondary'}" href="#contact">${escapeHtml(t.cta)}</a>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    case 'ppl-cards':
      return `<section${anchor} class="kw-section">
  <div class="kw-container">
    <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
    <div class="kw-grid-3">
      ${(d.members || [])
        .map(
          (m: any) => `<article class="kw-card">
        <div class="kw-person-head">
          <img class="kw-avatar" src="${escapeHtml(m.image?.src)}" alt="${escapeHtml(m.image?.alt)}" />
          <div><h3 class="kw-h3">${escapeHtml(m.name)}</h3><p class="kw-muted">${escapeHtml(m.role)}</p></div>
        </div>
        <p class="kw-muted">${escapeHtml(m.bio)}</p>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

    case 'frm-contact': {
      const targetEmail = d.recipientEmail || d.email || 'hello@example.com';
      const waDigits = String(d.whatsappPhone || '15035550194').replace(/[^0-9]/g, '');
      const waLink = `https://wa.me/${waDigits}?text=${encodeURIComponent('Hi! I would like to discuss a project.')}`;
      return `<section${anchor} class="kw-section"${inline}>
  <div class="kw-container kw-grid-2">
    <div>
      <h2 class="kw-h2">${escapeHtml(d.heading)}</h2>
      <p class="kw-muted">${escapeHtml(d.desc)}</p>
      <p class="kw-mono kw-muted">${escapeHtml(d.address)}<br/>${escapeHtml(targetEmail)}</p>
    </div>
    <form class="kw-form" action="https://formsubmit.co/${escapeHtml(targetEmail)}" method="POST">
      <input type="hidden" name="_subject" value="New Website Inquiry" />
      <input type="hidden" name="_captcha" value="false" />
      <input type="text" name="name" placeholder="Your full name" required />
      <input type="email" name="email" placeholder="you@domain.com" required />
      <textarea name="message" rows="3" placeholder="Site location, scope, and preferred timeline" required></textarea>
      <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center;">
        ${d.showWhatsApp !== false ? `<a href="${waLink}" target="_blank" rel="noreferrer" class="kw-btn" style="background:#25D366;color:#fff;">WhatsApp Us</a>` : '<span></span>'}
        <button type="submit" class="kw-btn kw-btn-primary">${escapeHtml(d.submitLabel || 'Send Inquiry')}</button>
      </div>
    </form>
  </div>
  ${d.copyright ? `<footer class="kw-container kw-footer"><span>${escapeHtml(d.copyright)}</span><span>${escapeHtml(d.footerLinks || '')}</span></footer>` : ''}
</section>`;
    }

    case 'num-stats':
      return `<section${anchor} class="kw-section kw-surface-low">
  <div class="kw-container kw-grid-3">
    ${(d.stats || [])
      .map(
        (s: any) => `<div class="kw-card kw-center">
      <div class="kw-price">${escapeHtml(s.value)}</div>
      <div class="kw-muted">${escapeHtml(s.label)}</div>
    </div>`
      )
      .join('')}
  </div>
</section>`;

    case 'ftr-dark':
    case 'ftr-columns':
    case 'ftr-newsletter':
      return `<footer class="kw-section kw-surface-low"${inline}>
  <div class="kw-container kw-flex-between">
    ${renderBrandHtml(d, st.logoHeight ?? 24)}
    <span>${escapeHtml(d.copyright || '')}</span>
    <span>${(d.links || []).map(escapeHtml).join(' · ')}</span>
  </div>
</footer>`;

    case 'htm-raw':
      return `<section${anchor} class="kw-section"><div class="kw-container">${d.code || ''}</div></section>`;

    default:
      return `<section${anchor} class="kw-section">
  <div class="kw-container">
    <h2 class="kw-h2">${escapeHtml(d.heading || block.label)}</h2>
    <p class="kw-muted">${escapeHtml(d.body || d.desc || d.caption || '')}</p>
  </div>
</section>`;
  }
}

const STANDALONE_CSS = `:root { --primary: #EA580C; --primary-hover: #C2410C; --bg: #FAFAFA; --surface: #FFFFFF; --surface-low: #F4F4F5; --text: #0F0F10; --muted: #52525B; --border: #E4E4E7; }
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { margin: 0; font-family: "Source Sans 3", system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; }
h1, h2, h3 { font-family: "Outfit", system-ui, sans-serif; margin: 0 0 8px; }
.kw-section { padding: 40px 24px; border-bottom: 1px solid var(--border); background: var(--surface); }
.kw-surface-low { background: var(--surface-low); }
.kw-container { max-width: 1100px; margin: 0 auto; }
.kw-nav { padding: 14px 24px; position: sticky; top: 0; z-index: 10; }
.kw-nav-inner, .kw-flex-between { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; }
.kw-brand { font-family: "Outfit", sans-serif; font-weight: 700; display: flex; align-items: center; gap: 8px; }
.kw-dot { width: 10px; height: 10px; border-radius: 999px; background: #0891B2; display: inline-block; }
.kw-links { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.kw-links a { color: inherit; text-decoration: none; font-size: 14px; font-weight: 600; }
.kw-btn { display: inline-flex; align-items: center; justify-content: center; padding: 8px 16px; border-radius: 4px; font-weight: 600; text-decoration: none; font-size: 14px; cursor: pointer; border: 1px solid transparent; }
.kw-btn-primary { background: var(--primary); color: #fff !important; }
.kw-btn-primary:hover { background: var(--primary-hover); }
.kw-btn-secondary { background: var(--surface); color: var(--text) !important; border-color: var(--border); }
.kw-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 24px; }
.kw-grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-top: 16px; }
.kw-align-center { align-items: center; }
.kw-display { font-size: clamp(28px, 4vw, 42px); line-height: 1.15; letter-spacing: -0.5px; }
.kw-h2 { font-size: 24px; }
.kw-h3 { font-size: 16px; }
.kw-lead { font-size: 16px; opacity: 0.85; max-width: 58ch; }
.kw-muted { opacity: 0.78; font-size: 14px; }
.kw-mono { font-family: "IBM Plex Mono", monospace; font-size: 12px; }
.kw-actions { display: flex; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
.kw-center { text-align: center; }
.kw-mx-auto { margin-left: auto; margin-right: auto; }
.kw-img { width: 100%; border-radius: 4px; border: 1px solid var(--border); object-fit: cover; display: block; }
.kw-card { background: var(--surface); color: var(--text); border: 1px solid var(--border); border-radius: 4px; padding: 20px; display: flex; flex-direction: column; gap: 8px; }
.kw-card-featured { border-color: var(--primary); border-width: 2px; }
.kw-figure { margin: 0; background: var(--surface-low); border: 1px solid var(--border); border-radius: 4px; overflow: hidden; }
.kw-pad-sm { padding: 12px 16px; }
.kw-person-head { display: flex; align-items: center; gap: 12px; }
.kw-avatar { width: 56px; height: 56px; border-radius: 4px; object-fit: cover; border: 1px solid var(--border); }
.kw-price { font-family: "Outfit", sans-serif; font-size: 26px; font-weight: 700; color: var(--primary); margin: 4px 0; }
.kw-form { display: flex; flex-direction: column; gap: 12px; }
.kw-form input, .kw-form textarea { padding: 10px 12px; border: 1px solid var(--border); border-radius: 4px; font: inherit; }
.kw-footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; font-size: 12px; opacity: 0.8; flex-wrap: wrap; gap: 8px; }
.kw-wa-float { position: fixed; bottom: 20px; z-index: 99; display: inline-flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 999px; color: #fff; text-decoration: none; font-weight: 600; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
.kw-announce { padding: 10px 16px; text-align: center; color: #fff; font-size: 13px; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; align-items: center; }
`;

function renderWidgetsHtml(project: SiteProject): { top: string; bottom: string } {
  const w = project.widgets;
  let top = '';
  let bottom = '';
  if (w?.announcementBar?.enabled) {
    top = `<div class="kw-announce" style="background:${escapeHtml(w.announcementBar.bgColor || '#006575')}">
  <span>${escapeHtml(w.announcementBar.text)}</span>
  ${w.announcementBar.ctaLabel ? `<a href="${escapeHtml(w.announcementBar.ctaHref || '#contact')}" style="color:#fff;font-weight:700;text-decoration:underline;">${escapeHtml(w.announcementBar.ctaLabel)}</a>` : ''}
</div>`;
  }
  if (w?.whatsapp?.enabled) {
    const digits = w.whatsapp.phone.replace(/[^0-9]/g, '');
    const href = `https://wa.me/${digits}?text=${encodeURIComponent(w.whatsapp.message || '')}`;
    const pos = w.whatsapp.position === 'bottom-left' ? 'left:20px;' : 'right:20px;';
    bottom += `\n<a class="kw-wa-float" style="${pos}background:${escapeHtml(w.whatsapp.color || '#25D366')};" href="${href}" target="_blank" rel="noreferrer">${escapeHtml(w.whatsapp.label || 'WhatsApp')}</a>`;
  }
  return { top, bottom };
}

function renderPluginHeadHtml(project: SiteProject, page: PageData): string {
  const parts: string[] = [];
  const seo = page.seo;
  if (seo?.metaDescription) {
    parts.push(`<meta name="description" content="${escapeHtml(seo.metaDescription)}" />`);
    parts.push(`<meta property="og:description" content="${escapeHtml(seo.metaDescription)}" />`);
  }
  if (seo?.seoTitle) {
    parts.push(`<meta property="og:title" content="${escapeHtml(seo.seoTitle)}" />`);
  }
  if (seo?.noIndex) {
    parts.push(`<meta name="robots" content="noindex, nofollow" />`);
  }

  const plugins = project.plugins || [];
  for (const p of plugins) {
    if (!p.installed) continue;
    if (p.id === 'google-search-console' && p.config.verificationCode) {
      parts.push(`<meta name="google-site-verification" content="${escapeHtml(p.config.verificationCode)}" />`);
    }
    if (p.id === 'google-analytics' && p.config.measurementId) {
      const id = escapeHtml(p.config.measurementId);
      parts.push(`<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>\n  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}');</script>`);
    }
    if (p.id === 'schema-jsonld') {
      const schema = {
        '@context': 'https://schema.org',
        '@type': p.config.schemaType || 'LocalBusiness',
        name: project.name,
        url: `https://${project.subdomain || 'kestrel'}.mywebsite.com`,
      };
      parts.push(`<script type="application/ld+json">${JSON.stringify(schema)}</script>`);
    }
    if (p.id === 'meta-pixel' && p.config.pixelId) {
      parts.push(`<!-- Meta Pixel ${escapeHtml(p.config.pixelId)} configured -->`);
    }
  }
  return parts.join('\n  ');
}

export function generatePageHtml(
  project: SiteProject,
  page: PageData,
  externalCssPath?: string
): string {
  const body = page.blocks.map(renderBlockHtml).join('\n\n');
  const widgets = renderWidgetsHtml(project);
  const seoHead = renderPluginHeadHtml(project, page);
  const cookiePlugin = (project.plugins || []).find((p) => p.id === 'cookie-consent' && p.installed);
  const cookieBanner = cookiePlugin
    ? `<div id="kw-cookie" style="position:fixed;bottom:16px;left:16px;max-width:340px;background:#181C1E;color:#fff;padding:14px 16px;border-radius:8px;font-size:13px;z-index:98;box-shadow:0 8px 24px rgba(0,0,0,0.25);">${escapeHtml(cookiePlugin.config.message || 'We use cookies.')} <button onclick="this.parentElement.remove()" style="margin-left:8px;background:#0891B2;color:#fff;border:0;padding:4px 10px;border-radius:4px;cursor:pointer;">Accept</button></div>`
    : '';
  const headingFont = project.headingFont || 'Outfit';
  const bodyFont = project.bodyFont || 'Source Sans 3';
  const fontUrl = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(headingFont)}:wght@500;600;700&family=${encodeURIComponent(bodyFont)}:wght@400;500;600;700&display=swap`;
  const fontOverride = `<link rel="stylesheet" href="${fontUrl}" />\n  <style>body{font-family:"${escapeHtml(bodyFont)}",system-ui,sans-serif;}h1,h2,h3,.kw-brand{font-family:"${escapeHtml(headingFont)}",system-ui,sans-serif;}</style>`;
  const styleBlock = externalCssPath
    ? `${fontOverride}\n  <link rel="stylesheet" href="${externalCssPath}" />`
    : `${fontOverride}\n  <style>\n${STANDALONE_CSS}\n  </style>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(page.seo?.seoTitle || `${page.name} — ${project.name}`)}</title>
  ${seoHead}
  ${styleBlock}
</head>
<body id="top">
${widgets.top}
${body}
${widgets.bottom}
${cookieBanner}
</body>
</html>`;
}

export function generateSitemapXml(project: SiteProject): string {
  const base = `https://${project.subdomain || 'mysite'}.benisite.com`;
  const urls = project.pages
    .map(
      (p) => `  <url>
    <loc>${base}/${p.id}</loc>
    <lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>
  </url>`
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildHostedSiteBundle(project: SiteProject, includeSitemap = true): Record<string, string> {
  const files: Record<string, string> = {
    'styles.css': STANDALONE_CSS,
  };
  for (const page of project.pages) {
    files[page.id] = generatePageHtml(project, page, './styles.css');
  }
  if (includeSitemap) {
    files['sitemap.xml'] = generateSitemapXml(project);
  }
  return files;
}

export async function exportProjectAsZip(project: SiteProject, includeSitemap = true): Promise<number> {
  const zip = new JSZip();
  const cssFolder = zip.folder('css');
  const assetsFolder = zip.folder('assets');

  cssFolder?.file('styles.css', STANDALONE_CSS);

  // Extract any embedded base64 images/logos into organized assets/ files
  let assetCounter = 0;
  const dataUrlToPath = new Map<string, string>();

  const projectClone: SiteProject = structuredClone(project);
  const rewriteDataUrls = (node: any) => {
    if (!node || typeof node !== 'object') return;
    for (const key of Object.keys(node)) {
      const val = node[key];
      if (typeof val === 'string' && val.startsWith('data:image/')) {
        if (!dataUrlToPath.has(val)) {
          assetCounter += 1;
          const match = val.match(/^data:image\/([a-zA-Z0-9+.-]+);base64,(.+)$/);
          if (match) {
            const ext = match[1].replace('svg+xml', 'svg').replace('jpeg', 'jpg');
            const fileName = `asset-${assetCounter}.${ext}`;
            assetsFolder?.file(fileName, match[2], { base64: true });
            dataUrlToPath.set(val, `./assets/${fileName}`);
          }
        }
        const mapped = dataUrlToPath.get(val);
        if (mapped) node[key] = mapped;
      } else if (typeof val === 'object') {
        rewriteDataUrls(val);
      }
    }
  };
  rewriteDataUrls(projectClone.pages);

  for (const page of projectClone.pages) {
    zip.file(page.id, generatePageHtml(projectClone, page, './css/styles.css'));
  }

  if (includeSitemap) {
    zip.file('sitemap.xml', generateSitemapXml(project));
    zip.file(
      'robots.txt',
      `User-agent: *\nAllow: /\nSitemap: https://${project.subdomain || 'mysite'}.mywebsite.com/sitemap.xml\n`
    );
  }

  assetsFolder?.file(
    'manifest.json',
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        bundledLocalAssets: Array.from(dataUrlToPath.values()),
      },
      null,
      2
    )
  );

  zip.file(
    'README-HOSTING.txt',
    `Kenweb Studio — Static Site Export (${project.name})
==================================================
Folder Structure:
  - *.html         Static website pages
  - css/styles.css Responsive stylesheet
  - assets/        Uploaded images, logos & manifest
  - sitemap.xml    Search engine sitemap

How to Host Anywhere:
  1. Unzip this folder.
  2. Upload all files to cPanel public_html, Netlify Drop, Vercel, Cloudflare Pages, or GitHub Pages.
  3. Contact forms automatically forward submissions to your configured email via FormSubmit.
`
  );

  zip.file('kenweb.project.json', JSON.stringify(project, null, 2));
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${project.slug || 'kenweb-site'}-offline.zip`);
  return blob.size;
}

export function exportActivePageHtml(project: SiteProject) {
  const activePage = project.pages.find((p) => p.id === project.activePageId) || project.pages[0];
  const html = generatePageHtml(project, activePage);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  downloadBlob(blob, activePage.id);
}
