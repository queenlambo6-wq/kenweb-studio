import { BlockButton, BlockCatalogItem, BlockCategory, BlockInstance, BlockVariant } from '../types/studio';

export const BLOCK_CATEGORIES: BlockCategory[] = [
  'Menu',
  'Header',
  'Shop',
  'Features',
  'Article',
  'Image & Video',
  'Gallery & Slider',
  'People',
  'Contact',
  'Social',
  'Footer',
  'Form',
  'News',
  'List',
  'Numbers',
  'Pricing',
  'HTML',
];

export const COLOR_PRESETS = [
  { name: 'Pure White', bg: '#FFFFFF', text: '#0F0F10', accent: '#EA580C' },
  { name: 'Crisp Light', bg: '#FAFAFA', text: '#0F0F10', accent: '#EA580C' },
  { name: 'Soft Zinc', bg: '#F4F4F5', text: '#0F0F10', accent: '#EA580C' },
  { name: 'Warm Peach', bg: '#FFF7ED', text: '#431407', accent: '#EA580C' },
  { name: 'Vivid Orange', bg: '#EA580C', text: '#FFFFFF', accent: '#0F0F10' },
  { name: 'Jet Black', bg: '#0F0F10', text: '#FAFAFA', accent: '#F97316' },
  { name: 'Charcoal', bg: '#18181B', text: '#FAFAFA', accent: '#FB923C' },
  { name: 'Deep Burnt', bg: '#7C2D12', text: '#FFFFFF', accent: '#FDBA74' },
];

export const WORKSPACE_IMAGES = [
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrAJQAoQ47nNvi-l1P59P9m8pl0_vEu6pK4p3mMoKb4BuAxC8yhNYeMzhzdwY-ZXO1Qqd_KDkiN6BSz8vcDYmqpSo9OH8vcCbLvIBQ3wKj2Dlacda7hoNSHKNkCgU0Zk7pMaZvrYr2vLc6Dczr5R8dv77RI06UWSsaOhSzkavpldFWkT6Lu_oFFQbcoHXJkl3LZan4syD4vjD3BDLKgovC7Ou95M0WDYhiJIYmcyz_61o1yoc4i_oNc6zV-I',
    alt: 'Minimalist concrete and timber architectural pavilion in morning light',
    title: 'Kestrel Pavilion',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrAKQoQ9l68lT4SuX050d0MBgGf3C7Flj5myladrYOxVrDzC1MS1a6ugI_bmeOZkcyoxxI0Ya61n7xejzJ6qUoBrU72dcwMfVy8fJke1T16OuUVjKk05IcFWm7w3jphSsE1bgRHYYdrCA4HA2m97ELGFkGNPTaQRGxs0-5nXfHTt_qPWt6aAFFz8lpa_6YxqFYUecomVxxxWY5JJgV5TZXp2FMreVszsiMvrFvjElzQ3lZwzUsR61RezJxbE',
    alt: 'Sunlit travertine courtyard with olive tree',
    title: 'Alder Courtyard House',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCs9Zz16n9Ta_pMlqbrJCI0pg2BNrj1Mc0uQXBlebtme-1CCab2xyPvgX3Fcs95ho_yJdpu0NpVz951LNpm9395N6e56DxXBcpD4E0iQUBduhZ_j7ZFvX0gWt-niEvMYteiW81PTRLfp4iSqx2IhjzZd0VGTqTPk_BMMvm-Sn3qkRPEtql2v3PlelouRFGijG7WuPwyyUZn_TpEjpWc6PpeWwx0UzZ5llWoS8mxVHsYMcvyJ1et_TEG-aE',
    alt: 'Warm oak timber and limestone studio interior',
    title: 'Cedar Ridge Pavilion',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCU-m8mQxEod8OOSbmvMybZrop2srhHi88DPS2M4q77qyP-92V9Vh61P1wd4bC0Y4ZmEPLiGMfRW-Flrtm9qoiGIyO5Ln-Z5xe4efLQYWYWax9k5LN54iUVdpmhDq2OtUFguq7DLgIbviF7BM1N3K2nJYvOrUooMmJsEh-V4nLoB7DYImP8ZRs7Rtn1vy1gqRG9SUUhDnZytDPOKOsI1iEsWcWbT7SjBAxZLVtAWekrWDTU8jEJs97rPg',
    alt: 'Portrait of Elena Vance, Principal Architect',
    title: 'Elena Vance',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrA60-wg5z2eOsBonNUcNzEosSRiPeX1T6RSriMLVI9DQj00qxi5wHvh-hWs8B3sT-OEMRUcaR5NgDm3sG3baHNP30FS0cJPzMtGBobPDXY273g9mvFtTE36Qy1XYI0ji1daj5EsJt996H8yRfSZxAj0xnr5VjC5EJ2HcjXOcvaWoXPBmjngIRl3OTOWg8bVmEoEPy5uDOwX918K-YOYds3l127VqphJAdZ8e4k0jay9AcMD5UUDn4R-Fw',
    alt: 'Specialty pour-over coffee bar and warm ceramic cups',
    title: 'Alder & Bean Roasters',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrCCt_shz6Nd_8W90DP0aAOlbV52rF_ff2CC4sEvRGWWlymXsU-f1uQTfvTO_KbIBs2ptDnMM4B3W1lnDwcjlDohVNTTuP7esQ-_PvgFF-Gb3HlB3MeY2jUVDFb77TfbyrDp0cIjm1EwLl7jRzSeXk8u02mknCtISfC92_uqy01nR0lIdq-X5oZfMCG1gcf1ndXfQ52YqN8IV9Fj_PvkmndbQnbeHHy3Q9FYK-oeNHK4dhBlqiWETQ',
    alt: 'Clean analytics dashboard workspace preview',
    title: 'Pulse Analytics',
  },
  {
    src: 'https://lh3.googleusercontent.com/aida/ALJJyrDlv8MoOsJNwe2WmyHN99uhmdetETVXpLLZsXbAF6aqEn7YTi495cVqJwS5ihhKRpZl3zOckvutKxvRcoZXk9GD3shRT76He8N3Vp64eydPM5YYESPhXfK7jYghy9PofrBs17TIDBWGqIHurKNDtNAiLP6ervBBNirOrZYdhlknQmzdxjfgpcjA6VIJTP6L0LgXIzEXw9zAEG41-h3Dy5wbqloi1wo4g7nL0V8N7faCpGL9MjwzQFpBNQ',
    alt: 'Modern creative studio desk with design prints',
    title: 'Northwind Creative',
  },
];

export const BLOCK_CATALOG: BlockCatalogItem[] = [
  // MENUS (3 types)
  {
    id: 'menu-clean',
    category: 'Menu',
    title: 'Sticky Top Navigation',
    desc: 'Brand logo on the left, clean links, and customizable CTA buttons.',
    badge: 'Nav',
    wireframe: 'nav',
  },
  {
    id: 'menu-centered',
    category: 'Menu',
    title: 'Centered Brand Menu',
    desc: 'Editorial navigation with centered logo, split links, and action CTA.',
    badge: 'Center',
    wireframe: 'nav',
  },
  {
    id: 'menu-dark',
    category: 'Menu',
    title: 'Contrast Studio Bar',
    desc: 'High-contrast dark header bar with logo badge, links, and pill CTA.',
    badge: 'Dark',
    wireframe: 'nav',
  },
  {
    id: 'menu-utility-bar',
    category: 'Menu',
    title: 'Corporate Contact & Nav Bar',
    desc: 'Top bar with address, email, phone & socials above a crisp main navigation.',
    badge: 'Corporate',
    wireframe: 'nav',
  },

  // HEADERS (4 types)
  {
    id: 'hdr-split',
    category: 'Header',
    title: 'Split Media Hero',
    desc: 'Left editorial copy and buttons paired with resizable 16:9 photo.',
    badge: 'Split',
    wireframe: 'split',
  },
  {
    id: 'hdr-full',
    category: 'Header',
    title: 'Full-Screen Centered Intro',
    desc: 'Centered headline, eyebrow badge, and customizable CTA button group.',
    badge: 'Center',
    wireframe: 'hero',
  },
  {
    id: 'hdr-cover',
    category: 'Header',
    title: 'Full-Bleed Image Cover',
    desc: 'Atmospheric background photo with overlay, bold title, and dual CTAs.',
    badge: 'Cover',
    wireframe: 'hero',
  },
  {
    id: 'hdr-saas',
    category: 'Header',
    title: 'Product Launch Showcase',
    desc: 'Centered SaaS headline, action buttons, and framed wide product visual.',
    badge: 'SaaS',
    wireframe: 'hero',
  },
  {
    id: 'hdr-overlap-bar',
    category: 'Header',
    title: 'Hero + Overlapping USP Ribbon',
    desc: 'Full-bleed hero with a bold 3-column icon highlight ribbon overlapping the bottom.',
    badge: 'Pro',
    wireframe: 'hero',
  },
  {
    id: 'hdr-overlap-cards',
    category: 'Header',
    title: 'Hero + Overlapping Floating Cards',
    desc: 'Deep navy or gradient hero with floating feature or KPI stat cards overlapping below.',
    badge: 'Pro',
    wireframe: 'cols3',
  },
  {
    id: 'hdr-diamond-collage',
    category: 'Header',
    title: 'Editorial Hero + Diamond Photo Collage',
    desc: 'Luxury interior hero with rotated diamond photo mosaic and floating 4-stat bar.',
    badge: 'Inside',
    wireframe: 'split',
  },
  {
    id: 'hdr-gaming-neon',
    category: 'Header',
    title: 'Neon Cyberpunk Gaming Hero',
    desc: 'Deep electric-blue gaming hero with neon magenta display type, dot grid & portrait.',
    badge: 'Gaming',
    wireframe: 'split',
  },
  {
    id: 'hdr-gaming-orbit',
    category: 'Header',
    title: 'Dark Streamer Hero + Neon Orbit Ring',
    desc: 'Matte-black creator hero with gradient CTA and dual photos inside a glowing orbit ring.',
    badge: 'Streamer',
    wireframe: 'split',
  },

  // SHOP / E-COMMERCE
  {
    id: 'shop-grid',
    category: 'Shop',
    title: 'E-Commerce Product Storefront',
    desc: 'Full online shop grid where you can upload, add & update products with Buy Now buttons linked to Contact (or any page/URL).',
    badge: 'Shop',
    wireframe: 'cols3',
  },
  {
    id: 'shop-featured',
    category: 'Shop',
    title: 'Featured Product Spotlight',
    desc: 'High-converting single product showcase with gallery photo, price, specs, and customizable Buy Now link.',
    badge: 'Product',
    wireframe: 'split',
  },

  // FEATURES & CTA
  {
    id: 'feat-3col',
    category: 'Features',
    title: '3-Column Icon Features',
    desc: 'Balanced 3-up service cards with Material icons.',
    badge: 'Grid',
    wireframe: 'cols3',
  },
  {
    id: 'feat-grid6',
    category: 'Features',
    title: 'What You Get 6-Grid',
    desc: 'Compact 6-tile capability overview for landing pages.',
    badge: 'Tiles',
    wireframe: 'cols3',
  },
  {
    id: 'feat-split',
    category: 'Features',
    title: 'Split Media & Checklist',
    desc: 'Left photo paired with structured capability bullets.',
    badge: 'Split',
    wireframe: 'split',
  },
  {
    id: 'cta-banner',
    category: 'Features',
    title: 'Call-to-Action Banner',
    desc: 'High-impact studio banner with headline and customizable button row.',
    badge: 'CTA',
    wireframe: 'hero',
  },
  {
    id: 'feat-photo-highlight',
    category: 'Features',
    title: 'Photo Cards + Center Highlight',
    desc: '3-column photo feature cards where the center card pops in solid brand color.',
    badge: 'Hartford',
    wireframe: 'cols3',
  },
  {
    id: 'feat-dark-diamonds',
    category: 'Features',
    title: 'Dark Grid + Glowing Diamond Icons',
    desc: 'Sleek pitch-black 6-card feature grid with glowing diamond/circle icon badges.',
    badge: 'Dark Pro',
    wireframe: 'cols3',
  },
  {
    id: 'feat-4col-color',
    category: 'Features',
    title: '4-Column Color-Header Cards',
    desc: 'Vibrant 4-up service cards with bold colored headers, icons, and action buttons.',
    badge: '4-Col',
    wireframe: 'cols3',
  },

  // GALLERY, PEOPLE, PRICING
  {
    id: 'gal-2up',
    category: 'Gallery & Slider',
    title: '2-Up Project Gallery',
    desc: 'Side-by-side captioned portfolio photography with resizable height.',
    badge: '2-Up',
    wireframe: 'cols2',
  },
  {
    id: 'gal-case-studies',
    category: 'Gallery & Slider',
    title: 'Dark Case Studies Showcase',
    desc: 'Atmospheric dark SaaS/engineering case study cards with glowing metrics.',
    badge: 'ZeBeyond',
    wireframe: 'cols3',
  },
  {
    id: 'ppl-cards',
    category: 'People',
    title: 'Leadership Team Row',
    desc: 'Square portraits, roles, and concise studio bios.',
    badge: 'Team',
    wireframe: 'cols3',
  },
  {
    id: 'tst-cards',
    category: 'People',
    title: 'Client Testimonials Grid',
    desc: 'Three verified client quotes with author roles and studio attribution.',
    badge: 'Quotes',
    wireframe: 'cols3',
  },
  {
    id: 'prc-tiers',
    category: 'Pricing',
    title: '2-Tier Service Fees',
    desc: 'Compare fixed-scope packages with highlight border.',
    badge: 'Tiers',
    wireframe: 'cols2',
  },

  // FORMS, CONTACT, CONTENT
  {
    id: 'frm-contact',
    category: 'Form',
    title: 'Split Project Inquiry Form',
    desc: 'Studio details paired with email-routed inquiry form & WhatsApp button.',
    badge: 'Split',
    wireframe: 'split',
  },
  {
    id: 'frm-booking',
    category: 'Form',
    title: 'Appointment Booking Form',
    desc: 'Schedule consultations with service selector, preferred date, and WhatsApp.',
    badge: 'Booking',
    wireframe: 'hero',
  },
  {
    id: 'frm-quote',
    category: 'Form',
    title: 'Project Quote & Budget Form',
    desc: 'Capture company, budget range, and project scope sent straight to your email.',
    badge: 'Quote',
    wireframe: 'split',
  },
  {
    id: 'frm-newsletter',
    category: 'Form',
    title: 'Lead Capture & Newsletter Bar',
    desc: 'High-conversion compact email signup form for updates or lead magnets.',
    badge: 'Leads',
    wireframe: 'footer',
  },
  {
    id: 'cnt-map',
    category: 'Contact',
    title: 'Studio Address & Hours',
    desc: 'Office location, direct email, and visiting hours.',
    badge: 'Info',
    wireframe: 'split',
  },
  {
    id: 'num-stats',
    category: 'Numbers',
    title: 'Impact KPI Strip',
    desc: 'Three tabular-nums metrics for studio credibility.',
    badge: 'Stats',
    wireframe: 'cols3',
  },
  {
    id: 'num-kpi-dark',
    category: 'Numbers',
    title: '4-Column Dark KPI Counters',
    desc: 'Bold 4-card dark indigo/black KPI counter strip with icons and glowing figures.',
    badge: 'Techies',
    wireframe: 'cols3',
  },
  {
    id: 'art-quote',
    category: 'Article',
    title: 'Editorial Essay & Quote',
    desc: 'Centered long-form text with structured pull quote.',
    badge: 'Text',
    wireframe: 'hero',
  },
  {
    id: 'img-frame',
    category: 'Image & Video',
    title: 'Captioned Media Frame',
    desc: 'Wide 16:9 image frame with editable caption and metadata.',
    badge: 'Media',
    wireframe: 'hero',
  },
  {
    id: 'soc-links',
    category: 'Social',
    title: 'Social Follow Strip',
    desc: 'Compact icon row for studio channels and links.',
    badge: 'Links',
    wireframe: 'footer',
  },
  {
    id: 'nws-list',
    category: 'News',
    title: 'Studio Press Updates',
    desc: 'Dated announcement cards for studio news and releases.',
    badge: 'News',
    wireframe: 'cols3',
  },
  {
    id: 'lst-faq',
    category: 'List',
    title: 'Process & FAQ List',
    desc: 'Numbered project delivery milestones and answers.',
    badge: 'List',
    wireframe: 'hero',
  },

  // FOOTERS (3 types)
  {
    id: 'ftr-dark',
    category: 'Footer',
    title: 'Minimal Offline Footer',
    desc: 'Compact single-row copyright bar with logo and navigation links.',
    badge: 'Minimal',
    wireframe: 'footer',
  },
  {
    id: 'ftr-columns',
    category: 'Footer',
    title: '4-Column Studio Footer',
    desc: 'Brand logo + tagline with three structured link columns and legal bar.',
    badge: '4-Col',
    wireframe: 'cols3',
  },
  {
    id: 'ftr-newsletter',
    category: 'Footer',
    title: 'Dark Newsletter Footer',
    desc: 'High-contrast dark footer with email signup form, logo, and links.',
    badge: 'Dark',
    wireframe: 'split',
  },

  // HTML
  {
    id: 'htm-raw',
    category: 'HTML',
    title: 'Custom HTML Embed',
    desc: 'Raw semantic HTML snippet block for custom embeds.',
    badge: 'Code',
    wireframe: 'hero',
  },
];

let uidCounter = 100;
export function nextBlockId(prefix = 'blk') {
  uidCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
}

export function createButton(
  label: string,
  href = '#contact',
  style: BlockButton['style'] = 'primary',
  size: BlockButton['size'] = 'md'
): BlockButton {
  return {
    id: nextBlockId('btn'),
    label,
    href,
    style,
    size,
  };
}

export function createBlockFromVariant(variant: BlockVariant): BlockInstance {
  const id = nextBlockId(variant);
  switch (variant) {
    case 'menu-clean':
      return {
        id,
        variant,
        category: 'Menu',
        label: 'Menu · Clean',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 14, logoHeight: 28 },
        data: {
          brand: 'KESTREL',
          logoUrl: '',
          links: ['Services', 'Gallery', 'People', 'Pricing'],
          buttons: [createButton('Book Consult', '#contact', 'primary', 'sm')],
        },
      };
    case 'menu-centered':
      return {
        id,
        variant,
        category: 'Menu',
        label: 'Menu · Centered',
        style: { bgColor: '#FAF9F6', textColor: '#181C1E', paddingY: 16, logoHeight: 30 },
        data: {
          brand: 'ATELIER',
          logoUrl: '',
          leftLinks: ['Works', 'Journal', 'Studio'],
          rightLinks: ['Press', 'Contact'],
          buttons: [createButton('Inquire', '#contact', 'primary', 'sm')],
        },
      };
    case 'menu-dark':
      return {
        id,
        variant,
        category: 'Menu',
        label: 'Menu · Dark',
        style: { bgColor: '#181C1E', textColor: '#F4F6F7', accentColor: '#72D4EA', paddingY: 14, logoHeight: 28 },
        data: {
          brand: 'PULSE STUDIO',
          logoUrl: '',
          links: ['Product', 'Features', 'Pricing', 'Docs'],
          buttons: [
            createButton('Sign In', '#contact', 'ghost', 'sm'),
            createButton('Get Started', '#contact', 'primary', 'sm'),
          ],
        },
      };
    case 'menu-utility-bar':
      return {
        id,
        variant,
        category: 'Menu',
        label: 'Menu · Corporate Bar',
        style: { bgColor: '#FFFFFF', textColor: '#0F0F10', accentColor: '#EA580C', paddingY: 0, logoHeight: 28 },
        data: {
          brand: 'CORPORATE',
          logoUrl: '',
          location: '123 Creative Lane, New York',
          email: 'hello@corporate.com',
          phone: '+1 (503) 555-0194',
          links: ['Home', 'About', 'Services', 'Portfolio', 'Contact'],
          buttons: [createButton('Book Meeting', '#contact', 'primary', 'sm')],
        },
      };
    case 'feat-4col-color':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · 4-Col Color',
        style: { bgColor: '#F4F4F5', textColor: '#0F0F10', accentColor: '#EA580C', paddingY: 48 },
        data: {
          heading: 'Specialized Programs & Services',
          items: [
            { icon: 'school', title: 'Business School', desc: 'Hands-on strategy tracks for growing founders.', cta: 'More Details', href: '#contact' },
            { icon: 'groups', title: 'Executive Seminars', desc: 'Peer leadership cohorts and monthly roundtables.', cta: 'More Details', href: '#contact' },
            { icon: 'rocket_launch', title: 'Growth Workshops', desc: 'Actionable sprints for marketing and sales teams.', cta: 'More Details', href: '#contact' },
            { icon: 'workspace_premium', title: 'Certified Tracks', desc: 'Industry-recognized certification for SME teams.', cta: 'More Details', href: '#contact' },
          ],
        },
      };
    case 'gal-case-studies':
      return {
        id,
        variant,
        category: 'Gallery & Slider',
        label: 'Gallery · Case Studies',
        style: { bgColor: '#0B0F0E', textColor: '#FAFAFA', accentColor: '#10B981', paddingY: 52 },
        data: {
          eyebrow: 'CASE STUDIES',
          heading: 'Proven Engineering & Product Impact',
          items: [
            { icon: 'bolt', tag: 'ENERGY', title: 'Grid-Scale Power Simulation', metric: '4.2× Faster', desc: 'Real-time modeling across 120 substations.' },
            { icon: 'memory', tag: 'AI SYSTEMS', title: 'Autonomous Fleet Telemetry', metric: '99.98% Uptime', desc: 'Edge diagnostics deployed to 14,000 units.' },
            { icon: 'cloud_done', tag: 'CLOUD', title: 'Zero-Downtime Migration', metric: '-62% Latency', desc: 'Global multi-region failover architecture.' },
          ],
        },
      };
    case 'num-kpi-dark':
      return {
        id,
        variant,
        category: 'Numbers',
        label: 'Numbers · Dark KPIs',
        style: { bgColor: '#0F172A', textColor: '#FFFFFF', accentColor: '#EA580C', paddingY: 44 },
        data: {
          stats: [
            { icon: 'emoji_events', value: '25+', label: 'Industry Awards' },
            { icon: 'groups', value: '35+', label: 'Senior Experts' },
            { icon: 'verified_user', value: '99%', label: 'Client Retention' },
            { icon: 'rocket_launch', value: '180+', label: 'Launched Sites' },
          ],
        },
      };
    case 'hdr-split':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Split',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 32, imageHeight: 290, borderRadius: 4, fontScale: 1 },
        data: {
          eyebrow: 'PORTLAND · EST. 2019',
          headline: 'Quiet Architecture for Everyday Living',
          subheadline:
            'We design climate-responsive timber and concrete residences shaped around natural daylight, honest materials, and enduring craft.',
          buttons: [
            createButton('Explore Works', '#gallery', 'primary', 'md'),
            createButton('Studio Brief', '#contact', 'secondary', 'md'),
          ],
          image: {
            id: `${id}-img`,
            src: WORKSPACE_IMAGES[0].src,
            alt: WORKSPACE_IMAGES[0].alt,
            title: WORKSPACE_IMAGES[0].title,
            link: '',
            newWindow: false,
          },
        },
      };
    case 'hdr-full':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Centered',
        style: { bgColor: '#FAF9F6', textColor: '#181C1E', paddingY: 56, textAlign: 'center', fontScale: 1 },
        data: {
          eyebrow: 'NEW STUDIO RELEASE',
          headline: 'Designed Offline. Built to Last.',
          subheadline:
            'Create crisp, fast-loading responsive sites with clean HTML output, custom colors, and zero runtime bloat.',
          buttons: [
            createButton('Get Started', '#contact', 'primary', 'lg'),
            createButton('Read Overview', '#services', 'secondary', 'lg'),
          ],
        },
      };
    case 'hdr-cover':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Cover',
        style: { bgColor: '#181C1E', textColor: '#FFFFFF', paddingY: 64, textAlign: 'left', imageHeight: 420, fontScale: 1 },
        data: {
          eyebrow: 'FEATURED COMMISSION · 2027',
          headline: 'Spaces Crafted Around Natural Light',
          subheadline:
            'Full-bleed architectural photography paired with crisp typography and high-contrast calls to action.',
          buttons: [
            createButton('View Portfolio', '#gallery', 'primary', 'lg'),
            createButton('Book Site Visit', '#contact', 'secondary', 'lg'),
          ],
          image: {
            id: `${id}-cover-img`,
            src: WORKSPACE_IMAGES[1].src,
            alt: WORKSPACE_IMAGES[1].alt,
            title: WORKSPACE_IMAGES[1].title,
          },
        },
      };
    case 'hdr-saas':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · SaaS',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 48, textAlign: 'center', imageHeight: 320, borderRadius: 6, fontScale: 1 },
        data: {
          eyebrow: 'VERSION 3.0 NOW LIVE',
          headline: 'Ship Fast Static Websites Without Subscriptions',
          subheadline:
            'Visual drag-and-drop editing, instant responsive previews, and clean HTML exports — all running locally on your machine.',
          buttons: [
            createButton('Start Free Trial', '#pricing', 'primary', 'lg'),
            createButton('Watch Demo', '#services', 'secondary', 'lg'),
          ],
          image: {
            id: `${id}-saas-img`,
            src: WORKSPACE_IMAGES[5].src,
            alt: WORKSPACE_IMAGES[5].alt,
            title: WORKSPACE_IMAGES[5].title,
          },
        },
      };
    case 'hdr-overlap-bar':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · USP Ribbon',
        style: { bgColor: '#141414', textColor: '#FFFFFF', accentColor: '#E11D48', paddingY: 0, imageHeight: 420 },
        data: {
          eyebrow: 'GROWTH & STRATEGY',
          headline: 'We make the creative solutions for your business!',
          subheadline:
            'We provide full-stack strategy, design, and engineering solutions to scale ambitious teams to the next level.',
          buttons: [createButton('Check It Out', '#services', 'primary', 'lg')],
          image: {
            id: `${id}-img`,
            src: WORKSPACE_IMAGES[6].src,
            alt: WORKSPACE_IMAGES[6].alt,
            title: 'Creative Business Team',
          },
          highlights: [
            { icon: 'verified_user', title: 'Trusted Services', desc: 'We have trusted customers worldwide' },
            { icon: 'support_agent', title: '24/7 Support', desc: '+1 (503) 555-0194 · Direct desk' },
            { icon: 'emoji_events', title: 'Well Experienced', desc: '15+ years of proven delivery' },
          ],
        },
      };
    case 'hdr-overlap-cards':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Floating Cards',
        style: { bgColor: '#18233B', textColor: '#FFFFFF', accentColor: '#FACC15', paddingY: 0, imageHeight: 380 },
        data: {
          eyebrow: 'CREATIVE DIGITAL STUDIO',
          headline: 'Headline that grabs people’s attention',
          subheadline: 'A powerful, clear value proposition highlighting your flagship services and craft.',
          buttons: [
            createButton('LEARN MORE', '#services', 'primary', 'lg'),
            createButton('PROJECTS', '#gallery', 'secondary', 'lg'),
          ],
          darkCards: false,
          image: {
            id: `${id}-img`,
            src: WORKSPACE_IMAGES[0].src,
            alt: WORKSPACE_IMAGES[0].alt,
            title: 'Studio Hero Backdrop',
          },
          cards: [
            { icon: 'palette', value: '', title: 'BRAND IDENTITY', desc: 'Distinct visual systems, logos, and editorial brand guidelines.' },
            { icon: 'design_services', value: '', title: 'UI / UX DESIGN', desc: 'Conversion-focused web apps and responsive mobile interfaces.' },
            { icon: 'code', value: '', title: 'DEVELOPMENT', desc: 'Clean, lightning-fast code engineered for SEO and performance.' },
          ],
        },
      };
    case 'hdr-diamond-collage':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Diamond Collage',
        style: { bgColor: '#FFFFFF', textColor: '#18181B', accentColor: '#4F46E5', paddingY: 36 },
        data: {
          headline: 'Interior Design Studio',
          subheadline:
            'We craft timeless residential and hospitality interiors shaped by natural oak, honest stone, and warm architectural daylight.',
          buttons: [createButton('Projects →', '#gallery', 'primary', 'md')],
          images: [
            { id: `${id}-d1`, src: WORKSPACE_IMAGES[2].src, alt: 'Dining interior', title: 'Dining Room' },
            { id: `${id}-d2`, src: WORKSPACE_IMAGES[1].src, alt: 'Courtyard interior', title: 'Living Space' },
            { id: `${id}-d3`, src: WORKSPACE_IMAGES[0].src, alt: 'Architectural pavilion', title: 'Staircase Hall' },
          ],
          stats: [
            { value: '125+', label: 'Projects' },
            { value: '90+', label: 'Customers' },
            { value: '32+', label: 'Partners' },
            { value: '10+', label: 'Years' },
          ],
        },
      };
    case 'hdr-gaming-neon':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Gaming Neon',
        style: { bgColor: '#07066B', textColor: '#FFFFFF', accentColor: '#E11DFF', paddingY: 48 },
        data: {
          headline: 'GAMING MODE',
          subheadline: 'PLAY WITH YOUR FRIENDS',
          body: 'Join competitive tournaments, squad up with pro players worldwide, and unlock custom gear drops every weekend.',
          buttons: [
            createButton('START NOW', '#contact', 'primary', 'md'),
            createButton('LOG IN', '#pricing', 'secondary', 'md'),
          ],
          socials: ['@GAMING2027', '@PLAYARENA'],
          image: {
            id: `${id}-g1`,
            src: WORKSPACE_IMAGES[5].src,
            alt: 'Pro gamer portrait',
            title: 'Gaming Mode',
          },
        },
      };
    case 'hdr-gaming-orbit':
      return {
        id,
        variant,
        category: 'Header',
        label: 'Header · Gaming Orbit',
        style: { bgColor: '#111114', textColor: '#FFFFFF', accentColor: '#EC4899', paddingY: 56 },
        data: {
          headline: 'Welcome to the world of gaming',
          subheadline:
            'Daily livestreams, next-gen hardware reviews, esports highlights, and an always-on community of creators and players.',
          buttons: [
            createButton('YOUTUBE', '#gallery', 'primary', 'md'),
            createButton('UPCOMING STREAMS', '#contact', 'secondary', 'md'),
          ],
          images: [
            { id: `${id}-o1`, src: WORKSPACE_IMAGES[5].src, alt: 'Gaming controller setup', title: 'Controller' },
            { id: `${id}-o2`, src: WORKSPACE_IMAGES[6].src, alt: 'Neon gaming headset', title: 'Headset' },
          ],
        },
      };

    case 'feat-photo-highlight':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · Photo Highlight',
        anchorId: 'services',
        style: { bgColor: '#FFFFFF', textColor: '#18181B', accentColor: '#E11D48', paddingY: 56 },
        data: {
          heading: 'Our Features',
          subheading: 'World’s Best Services We Provide To Grow Your Business',
          items: [
            {
              title: 'SEO Friendly',
              desc: 'Clean semantic markup, meta tags, and lightning load speeds engineered to rank higher.',
              highlighted: false,
              image: { id: `${id}-p1`, src: WORKSPACE_IMAGES[6].src, alt: 'SEO Friendly', title: 'SEO Friendly' },
            },
            {
              title: 'Creative Design',
              desc: 'Bold editorial layouts and bespoke visual hierarchy crafted to convert every visitor.',
              highlighted: true,
              image: { id: `${id}-p2`, src: WORKSPACE_IMAGES[5].src, alt: 'Creative Design', title: 'Creative Design' },
            },
            {
              title: 'Digital Services',
              desc: 'Full-cycle consulting, launch support, and analytics tailored to your growth targets.',
              highlighted: false,
              image: { id: `${id}-p3`, src: WORKSPACE_IMAGES[4].src, alt: 'Digital Services', title: 'Digital Services' },
            },
          ],
        },
      };
    case 'feat-dark-diamonds':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · Dark Grid',
        anchorId: 'services',
        style: { bgColor: '#0D0E12', textColor: '#FAFAFA', accentColor: '#14B8A6', paddingY: 56 },
        data: {
          eyebrow: 'OUR SERVICES',
          heading: 'We provide the best services',
          subheading: 'Engineered with modular precision, responsive layouts, and modern dark-mode craft.',
          diamondIcons: true,
          items: [
            { icon: 'laptop_mac', title: 'Pixel Perfect Design', desc: 'Crisp spacing, clean typography, and razor-sharp visual balance.' },
            { icon: 'shopping_cart', title: 'Commerce Ready', desc: 'Product showcases, pricing tiers, and seamless inquiry checkout.' },
            { icon: 'groups', title: 'Satisfied Clients', desc: 'Trusted by startups, agencies, and enterprise leaders globally.' },
            { icon: 'bolt', title: 'Ultra-Fast Speed', desc: 'Zero bloat static output scoring 98+ on Core Web Vitals.' },
            { icon: 'shield', title: 'Enterprise Security', desc: 'Clean static HTML & SSL-ready hosting with zero vulnerabilities.' },
            { icon: 'auto_awesome', title: 'Fully Customizable', desc: 'Edit colors, logos, fonts, and layouts visually in seconds.' },
          ],
        },
      };
    case 'cta-banner':
      return {
        id,
        variant,
        category: 'Features',
        label: 'CTA Banner',
        style: { bgColor: '#004E5A', textColor: '#FFFFFF', accentColor: '#FFB778', paddingY: 44, textAlign: 'center' },
        data: {
          eyebrow: 'READY TO START?',
          heading: 'Bring Your Next Project Online Today',
          subheading: 'Customize every color, button, and layout section right on the canvas, then export clean HTML in one click.',
          buttons: [
            createButton('Schedule Consultation', '#contact', 'amber', 'lg'),
            createButton('View Pricing', '#pricing', 'secondary', 'lg'),
          ],
        },
      };
    case 'tst-cards':
      return {
        id,
        variant,
        category: 'People',
        label: 'Testimonials',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 40 },
        data: {
          heading: 'What Clients Say',
          subheading: 'Trusted by independent studios, founders, and local businesses.',
          quotes: [
            {
              quote: '“Every detail of the courtyard house feels intentional. Morning light fills the timber hall without overheating in August.”',
              author: 'Claire Bennett',
              role: 'Homeowner · Portland',
            },
            {
              quote: '“Clear fixed-scope fees, crisp drawings, and zero surprises during permitting. Best studio collaboration we have had.”',
              author: 'David Okafor',
              role: 'Founder · Northline',
            },
            {
              quote: '“Our new site launched in an afternoon and scores 100 across every performance metric.”',
              author: 'Hana Lindqvist',
              role: 'Creative Director · Verve',
            },
          ],
        },
      };
    case 'feat-3col':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · 3-Col',
        anchorId: 'services',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Architectural Disciplines',
          subheading:
            'Three core phases guiding every residential and civic commission from site study to handover.',
          items: [
            {
              icon: 'architecture',
              title: 'Spatial Planning',
              desc: 'Topographic solar studies, zoning feasibility, and circulation modeling tailored to your site.',
            },
            {
              icon: 'carpenter',
              title: 'Timber & Stone',
              desc: 'Custom structural joinery, locally quarried travertine, and low-carbon concrete detailing.',
            },
            {
              icon: 'wb_sunny',
              title: 'Passive Envelope',
              desc: 'High-performance thermal glazing and cross-ventilation strategies that cut energy demand by 62%.',
            },
          ],
        },
      };
    case 'feat-grid6':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · 6-Grid',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'What You Get',
          subheading: 'Every deliverable structured for clarity from initial sketch to site handover.',
          items: [
            { icon: 'grid_view', title: 'Modular Layouts', desc: 'Clean CSS grid sections built on an 8px baseline.' },
            { icon: 'devices', title: 'Responsive Ready', desc: 'Adapts cleanly across desktop, tablet, and mobile.' },
            { icon: 'offline_pin', title: '100% Offline', desc: 'Edit locally without cloud lock-in or accounts.' },
            { icon: 'bolt', title: 'Fast Static HTML', desc: 'Zero heavy runtime scripts in exported pages.' },
            { icon: 'palette', title: 'Custom Colors', desc: 'Tune backgrounds, typography, and buttons per block.' },
            { icon: 'folder_zip', title: 'One-Click Export', desc: 'Download static HTML or multi-page ZIP bundles.' },
          ],
        },
      };
    case 'feat-split':
      return {
        id,
        variant,
        category: 'Features',
        label: 'Features · Split',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36, imageHeight: 260, borderRadius: 4 },
        data: {
          heading: 'Material Honesty & Daylight',
          desc: 'We pair locally milled Douglas fir with cast-in-place concrete to anchor structures into their surrounding topography.',
          bullets: [
            'Passive solar orientation and deep roof overhangs',
            'Zero-VOC natural oils and lime plaster interiors',
            'Full construction documentation and site observation',
          ],
          buttons: [createButton('Learn More', '#contact', 'primary', 'sm')],
          image: {
            id: `${id}-img`,
            src: WORKSPACE_IMAGES[2].src,
            alt: WORKSPACE_IMAGES[2].alt,
            title: WORKSPACE_IMAGES[2].title,
          },
        },
      };
    case 'gal-2up':
      return {
        id,
        variant,
        category: 'Gallery & Slider',
        label: 'Gallery · 2-Up',
        anchorId: 'gallery',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36, imageHeight: 220, borderRadius: 4 },
        data: {
          heading: 'Selected Works',
          years: '2023 — 2026',
          items: [
            {
              title: 'Alder Courtyard House',
              meta: '2,850 sq ft',
              image: {
                id: `${id}-img-1`,
                src: WORKSPACE_IMAGES[1].src,
                alt: WORKSPACE_IMAGES[1].alt,
                title: WORKSPACE_IMAGES[1].title,
              },
            },
            {
              title: 'Cedar Ridge Pavilion',
              meta: '3,400 sq ft',
              image: {
                id: `${id}-img-2`,
                src: WORKSPACE_IMAGES[2].src,
                alt: WORKSPACE_IMAGES[2].alt,
                title: WORKSPACE_IMAGES[2].title,
              },
            },
          ],
        },
      };
    case 'ppl-pricing':
      return {
        id,
        variant,
        category: 'Pricing',
        label: 'People & Pricing',
        anchorId: 'pricing',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 36 },
        data: {
          person: {
            name: 'Elena Vance',
            role: 'Principal Architect',
            bio: '14 years leading timber-frame and passive residential projects across the Pacific Northwest.',
            image: {
              id: `${id}-team-img`,
              src: WORKSPACE_IMAGES[3].src,
              alt: WORKSPACE_IMAGES[3].alt,
              title: WORKSPACE_IMAGES[3].title,
            },
          },
          tiers: [
            {
              tag: 'PHASE 01',
              name: 'Feasibility Study',
              price: '$2,400',
              desc: 'Site visit, massing diagram, and preliminary budget estimate.',
              cta: 'Request Study',
              featured: false,
            },
            {
              tag: 'FULL SCOPE',
              name: 'Full Commission',
              price: '$8,500',
              desc: 'Complete architectural drawings, permitting, and site observation.',
              cta: 'Start Commission',
              featured: true,
            },
          ],
        },
      };
    case 'ppl-cards':
      return {
        id,
        variant,
        category: 'People',
        label: 'People · Team',
        anchorId: 'team',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Studio Leadership',
          members: [
            {
              name: 'Elena Vance',
              role: 'Principal Architect',
              bio: 'Leads passive residential design and structural timber systems.',
              image: {
                id: `${id}-m1`,
                src: WORKSPACE_IMAGES[3].src,
                alt: 'Portrait of Elena Vance',
                title: 'Elena Vance',
              },
            },
            {
              name: 'Marcus Chen',
              role: 'Project Director',
              bio: 'Oversees permitting, municipal code, and general contractor coordination.',
              image: {
                id: `${id}-m2`,
                src: WORKSPACE_IMAGES[6].src,
                alt: 'Studio desk of Marcus Chen',
                title: 'Marcus Chen',
              },
            },
            {
              name: 'Sora Takahashi',
              role: 'Interior Lead',
              bio: 'Specializes in custom millwork, acoustic finishes, and natural stone.',
              image: {
                id: `${id}-m3`,
                src: WORKSPACE_IMAGES[2].src,
                alt: 'Interior study by Sora Takahashi',
                title: 'Sora Takahashi',
              },
            },
          ],
        },
      };
    case 'prc-tiers':
      return {
        id,
        variant,
        category: 'Pricing',
        label: 'Pricing · 2-Tier',
        anchorId: 'pricing',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Transparent Studio Fees',
          tiers: [
            {
              tag: 'STARTER',
              name: 'Advisory Retainer',
              price: '$1,800',
              desc: 'Monthly design reviews, material sourcing, and vendor coordination.',
              cta: 'Book Advisory',
              featured: false,
            },
            {
              tag: 'RECOMMENDED',
              name: 'Complete Delivery',
              price: '$6,400',
              desc: 'End-to-end schematic design, construction documents, and handover.',
              cta: 'Start Project',
              featured: true,
            },
          ],
        },
      };
    case 'frm-contact':
      return {
        id,
        variant,
        category: 'Form',
        label: 'Form · Split Inquiry',
        anchorId: 'contact',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Start a Project',
          desc: 'Tell us about your lot, timeline, and target square footage. We reply within two business days.',
          address: '418 NW 11th Ave, Portland, OR',
          email: 'studio@kestrel.kenweb.local',
          recipientEmail: 'studio@kestrel.kenweb.local',
          showWhatsApp: true,
          whatsappPhone: '+15035550194',
          submitLabel: 'Send Inquiry',
          copyright: '© 2027 Kestrel Architects. Built offline with Kenweb.',
          footerLinks: 'Privacy · Terms · Local Archive',
        },
      };
    case 'frm-booking':
      return {
        id,
        variant,
        category: 'Form',
        label: 'Form · Booking',
        anchorId: 'booking',
        style: { bgColor: '#FAF9F6', textColor: '#181C1E', paddingY: 40 },
        data: {
          eyebrow: 'BOOK A SESSION',
          heading: 'Schedule Your Consultation',
          desc: 'Pick a service and preferred date. Confirmations go directly to your inbox.',
          services: ['Discovery Call (30 min)', 'Site Walkthrough', 'Full Project Brief'],
          recipientEmail: 'bookings@mystudio.com',
          showWhatsApp: true,
          whatsappPhone: '+15035550194',
          submitLabel: 'Confirm Booking',
        },
      };
    case 'frm-quote':
      return {
        id,
        variant,
        category: 'Form',
        label: 'Form · Quote Request',
        anchorId: 'quote',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 40 },
        data: {
          eyebrow: 'ESTIMATE REQUEST',
          heading: 'Request a Custom Project Quote',
          desc: 'Share your goals and estimated budget range for a tailored fixed-fee proposal within 24 hours.',
          budgets: ['$2,500 – $5,000', '$5,000 – $15,000', '$15,000 – $50,000', '$50,000+'],
          recipientEmail: 'quotes@mystudio.com',
          showWhatsApp: true,
          whatsappPhone: '+15035550194',
          submitLabel: 'Request Quote',
        },
      };
    case 'frm-newsletter':
      return {
        id,
        variant,
        category: 'Form',
        label: 'Form · Lead Capture',
        anchorId: 'subscribe',
        style: { bgColor: '#004E5A', textColor: '#FFFFFF', accentColor: '#FFB778', paddingY: 36 },
        data: {
          heading: 'Get Our Free Studio Guide & Seasonal Notes',
          desc: 'Join 2,400+ readers receiving practical design insights once a month.',
          recipientEmail: 'hello@mystudio.com',
          submitLabel: 'Subscribe Free',
        },
      };
    case 'cnt-map':
      return {
        id,
        variant,
        category: 'Contact',
        label: 'Contact · Info',
        anchorId: 'contact',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Visit the Studio',
          address: '418 NW 11th Ave, Suite 204, Portland, OR 97209',
          hours: 'Mon–Fri, 9:00 AM – 5:30 PM PST',
          email: 'studio@kestrel.kenweb.local',
          phone: '+1 (503) 555-0194',
        },
      };
    case 'art-quote':
      return {
        id,
        variant,
        category: 'Article',
        label: 'Article · Essay',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 40 },
        data: {
          eyebrow: 'STUDIO ESSAY · 04',
          heading: 'Designing for Quiet Longevity',
          body: 'Good buildings recede into daily life. When proportions, acoustic calm, and natural light are resolved early, spaces require very little ornament to feel welcoming across decades.',
          quote: '“Architecture should frame the changing seasons rather than compete with them.”',
          author: 'Elena Vance, Principal',
        },
      };
    case 'img-frame':
      return {
        id,
        variant,
        category: 'Image & Video',
        label: 'Image Frame',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 32, imageHeight: 300, borderRadius: 4 },
        data: {
          caption: 'Morning daylight study across the travertine courtyard — Portland, OR.',
          meta: '16:9 ARCHIVE FRAME',
          image: {
            id: `${id}-img`,
            src: WORKSPACE_IMAGES[1].src,
            alt: WORKSPACE_IMAGES[1].alt,
            title: WORKSPACE_IMAGES[1].title,
          },
        },
      };
    case 'soc-links':
      return {
        id,
        variant,
        category: 'Social',
        label: 'Social Strip',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 28 },
        data: {
          heading: 'Follow Studio Dispatches',
          channels: ['Instagram', 'Are.na', 'LinkedIn', 'GitHub'],
        },
      };
    case 'nws-list':
      return {
        id,
        variant,
        category: 'News',
        label: 'News · Press',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Studio Press & Updates',
          posts: [
            { date: '2026-11-14', title: 'Alder Courtyard House shortlisted for NW Timber Prize', summary: 'Recognized for 62% passive heating reduction.' },
            { date: '2026-09-02', title: 'Open Studio Monograph now available in print', summary: 'A 140-page catalog of our material studies and joinery details.' },
            { date: '2026-06-19', title: 'New Portland workshop space opens in Pearl District', summary: 'Expanded model-making lab and client material library.' },
          ],
        },
      };
    case 'lst-faq':
      return {
        id,
        variant,
        category: 'List',
        label: 'List · Milestones',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 36 },
        data: {
          heading: 'Delivery Milestones',
          items: [
            { step: '01', title: 'Site Discovery & Program', desc: 'Survey review, solar analysis, and spatial brief alignment.' },
            { step: '02', title: 'Schematic & Material Study', desc: '3D massing models paired with physical timber and stone samples.' },
            { step: '03', title: 'Permitting & Construction', desc: 'Complete stamped drawings and bi-weekly on-site walkthroughs.' },
          ],
        },
      };
    case 'num-stats':
      return {
        id,
        variant,
        category: 'Numbers',
        label: 'Numbers · KPI',
        style: { bgColor: '#F4F2ED', textColor: '#181C1E', paddingY: 32 },
        data: {
          stats: [
            { value: '42', label: 'Completed Commissions' },
            { value: '62%', label: 'Average Energy Reduction' },
            { value: '14 yrs', label: 'Pacific NW Practice' },
          ],
        },
      };
    case 'ftr-dark':
      return {
        id,
        variant,
        category: 'Footer',
        label: 'Footer · Minimal',
        style: { bgColor: '#F4F2ED', textColor: '#3E494B', paddingY: 24, logoHeight: 24 },
        data: {
          brand: 'KESTREL',
          logoUrl: '',
          copyright: '© 2027 Kestrel Architects. Built offline with Kenweb.',
          links: ['Privacy', 'Terms', 'Local Archive'],
        },
      };
    case 'ftr-columns':
      return {
        id,
        variant,
        category: 'Footer',
        label: 'Footer · 4-Column',
        style: { bgColor: '#FAF9F6', textColor: '#181C1E', paddingY: 40, logoHeight: 28 },
        data: {
          brand: 'KESTREL STUDIO',
          logoUrl: '',
          tagline: 'Quiet, climate-responsive architecture crafted for everyday living across the Pacific Northwest.',
          columns: [
            { title: 'Practice', links: ['Selected Works', 'Disciplines', 'Leadership', 'Journal'] },
            { title: 'Resources', links: ['Feasibility Guide', 'Material Library', 'Fee Schedule', 'FAQ'] },
            { title: 'Connect', links: ['Portland Studio', 'Instagram', 'LinkedIn', 'Press Kit'] },
          ],
          copyright: '© 2027 Kestrel Architects. All rights reserved.',
        },
      };
    case 'ftr-newsletter':
      return {
        id,
        variant,
        category: 'Footer',
        label: 'Footer · Dark Newsletter',
        style: { bgColor: '#181C1E', textColor: '#F4F6F7', accentColor: '#72D4EA', paddingY: 44, logoHeight: 28 },
        data: {
          brand: 'KENWEB STUDIO',
          logoUrl: '',
          heading: 'Stay updated with seasonal dispatches',
          desc: 'Quarterly project notes, material essays, and open studio invitations. Zero spam.',
          placeholder: 'you@domain.com',
          ctaLabel: 'Subscribe',
          copyright: '© 2027 Built offline with Kenweb Studio.',
          links: ['Privacy', 'Terms', 'RSS'],
        },
      };
    case 'shop-grid':
      return {
        id,
        variant,
        category: 'Shop',
        label: 'Shop · E-Commerce Store',
        style: { bgColor: '#FFFFFF', textColor: '#0F0F10', accentColor: '#EA580C', paddingY: 48, imageHeight: 220, borderRadius: 10 },
        data: {
          eyebrow: 'ONLINE STORE',
          heading: 'Featured Products',
          subheading: 'Browse our curated collection. Click any product to edit details, upload your own photos, or point Buy Now to Contact or checkout.',
          defaultBuyHref: '#contact',
          products: [
            {
              id: nextBlockId('prod'),
              name: 'Artisan Pour-Over Coffee Set',
              price: '$89.00',
              compareAtPrice: '$115.00',
              badge: 'Best Seller',
              category: 'Lifestyle',
              stock: 'In Stock',
              desc: 'Handcrafted ceramic dripper and insulated carafe built for daily studio rituals.',
              image: { id: `${id}-p1`, ...WORKSPACE_IMAGES[4] },
              buyLabel: 'Buy Now',
              buyHref: '#contact',
            },
            {
              id: nextBlockId('prod'),
              name: 'Minimalist Oak Desk Lamp',
              price: '$149.00',
              compareAtPrice: '$189.00',
              badge: 'New Arrival',
              category: 'Workspace',
              stock: 'In Stock',
              desc: 'Warm 2700K architectural lighting with solid white-oak base and touch dimmer.',
              image: { id: `${id}-p2`, ...WORKSPACE_IMAGES[6] },
              buyLabel: 'Buy Now',
              buyHref: '#contact',
            },
            {
              id: nextBlockId('prod'),
              name: 'Studio Design Monograph',
              price: '$54.00',
              compareAtPrice: '',
              badge: 'Limited',
              category: 'Print',
              stock: '12 Left',
              desc: '240-page linen-bound hardcover featuring residential architecture and spatial studies.',
              image: { id: `${id}-p3`, ...WORKSPACE_IMAGES[2] },
              buyLabel: 'Buy Now',
              buyHref: '#contact',
            },
          ],
        },
      };
    case 'shop-featured':
      return {
        id,
        variant,
        category: 'Shop',
        label: 'Shop · Product Spotlight',
        style: { bgColor: '#FAFAFA', textColor: '#0F0F10', accentColor: '#EA580C', paddingY: 52, imageHeight: 360, borderRadius: 12 },
        data: {
          badge: 'LIMITED EDITION',
          name: 'Signature Studio Collection Kit',
          price: '$199.00',
          compareAtPrice: '$260.00',
          stock: 'In Stock · Ships in 24h',
          desc: 'Everything you need to elevate your home studio. Upload your own product photo, customize specs, and link Buy Now to your Contact page or payment link.',
          specs: ['Free worldwide shipping', '2-year warranty included', '30-day hassle-free returns'],
          image: { id: `${id}-feat`, ...WORKSPACE_IMAGES[4] },
          buyLabel: 'Buy Now',
          buyHref: '#contact',
          secondaryLabel: 'Ask a Question',
          secondaryHref: '#contact',
        },
      };
    case 'htm-raw':
    default:
      return {
        id,
        variant: 'htm-raw',
        category: 'HTML',
        label: 'HTML Embed',
        style: { bgColor: '#FFFFFF', textColor: '#181C1E', paddingY: 28 },
        data: {
          code: '<div class="p-4 border border-dashed rounded font-mono text-sm">\n  <!-- Custom offline HTML embed -->\n  <strong>Custom HTML Block</strong> — edit raw markup directly here.\n</div>',
        },
      };
  }
}
