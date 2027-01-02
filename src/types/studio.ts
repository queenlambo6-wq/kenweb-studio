export type StudioView = 'builder' | 'templates' | 'assets' | 'blocks' | 'seo' | 'publishing' | 'admin' | 'about';

export type ViewportMode = 'desktop' | 'tablet' | 'mobile';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  studioName: string;
  passwordHash: string;
  createdAt: string;
}

export interface StoredAsset {
  id: string;
  name: string;
  category: 'Architecture' | 'Lifestyle' | 'Product' | 'People' | 'Uploaded';
  src: string; // URL or data:image/... base64
  alt: string;
  isDemo?: boolean;
  addedAt: string;
}

export interface SiteWidgetsConfig {
  whatsapp: {
    enabled: boolean;
    phone: string;
    message: string;
    label: string;
    position: 'bottom-right' | 'bottom-left';
    color: string;
  };
  scrollToTop: {
    enabled: boolean;
  };
  announcementBar: {
    enabled: boolean;
    text: string;
    ctaLabel: string;
    ctaHref: string;
    bgColor: string;
  };
}

export type BlockCategory =
  | 'Menu'
  | 'Header'
  | 'Shop'
  | 'Features'
  | 'Article'
  | 'Image & Video'
  | 'Gallery & Slider'
  | 'People'
  | 'Contact'
  | 'Social'
  | 'Footer'
  | 'Form'
  | 'News'
  | 'List'
  | 'Numbers'
  | 'Pricing'
  | 'HTML';

export type BlockVariant =
  | 'menu-clean'
  | 'menu-centered'
  | 'menu-dark'
  | 'menu-utility-bar'
  | 'hdr-split'
  | 'hdr-full'
  | 'hdr-cover'
  | 'hdr-saas'
  | 'hdr-overlap-bar'
  | 'hdr-overlap-cards'
  | 'hdr-diamond-collage'
  | 'hdr-gaming-neon'
  | 'hdr-gaming-orbit'
  | 'shop-grid'
  | 'shop-featured'
  | 'feat-3col'
  | 'feat-split'
  | 'feat-grid6'
  | 'feat-photo-highlight'
  | 'feat-dark-diamonds'
  | 'feat-4col-color'
  | 'art-quote'
  | 'cta-banner'
  | 'tst-cards'
  | 'img-frame'
  | 'gal-2up'
  | 'gal-case-studies'
  | 'ppl-pricing'
  | 'ppl-cards'
  | 'prc-tiers'
  | 'frm-contact'
  | 'frm-booking'
  | 'frm-quote'
  | 'frm-newsletter'
  | 'cnt-map'
  | 'soc-links'
  | 'nws-list'
  | 'lst-faq'
  | 'num-stats'
  | 'num-kpi-dark'
  | 'ftr-dark'
  | 'ftr-columns'
  | 'ftr-newsletter'
  | 'htm-raw';

export interface MediaItem {
  id: string;
  src: string;
  alt: string;
  title: string;
  link?: string;
  newWindow?: boolean;
}

export interface BlockButton {
  id: string;
  label: string;
  href: string;
  style: 'primary' | 'secondary' | 'amber' | 'ghost' | 'whatsapp';
  size: 'sm' | 'md' | 'lg';
  bgColor?: string;
  textColor?: string;
}

export interface BlockStyle {
  bgColor?: string;
  bgImage?: string;
  overlayColor?: string;
  overlayOpacity?: number; // 0 to 95
  textColor?: string;
  accentColor?: string;
  paddingY?: number;
  paddingX?: number;
  maxWidth?: 'narrow' | 'standard' | 'full';
  textAlign?: 'left' | 'center' | 'right';
  fontScale?: number;
  imageHeight?: number;
  borderRadius?: number;
  logoHeight?: number;
  flipLayout?: boolean;
}

export interface BlockInstance {
  id: string;
  variant: BlockVariant;
  category: BlockCategory;
  label: string;
  anchorId?: string;
  style?: BlockStyle;
  data: Record<string, any>;
}

export interface PageSeoMeta {
  focusKeyphrase: string;
  seoTitle: string;
  metaDescription: string;
  canonicalUrl?: string;
  ogImage?: string;
  noIndex?: boolean;
}

export interface SeoCheckItem {
  id: string;
  status: 'good' | 'ok' | 'poor';
  label: string;
  detail: string;
}

export interface SeoReport {
  score: number;
  level: 'good' | 'ok' | 'poor';
  readability: string;
  wordCount: number;
  checks: SeoCheckItem[];
}

export interface PluginEntry {
  id: string;
  name: string;
  category: 'SEO' | 'Analytics' | 'Search Engine' | 'Compliance' | 'Marketing';
  icon: string;
  description: string;
  installed: boolean;
  config: Record<string, string>;
}

export interface PageData {
  id: string;
  name: string;
  seo?: PageSeoMeta;
  blocks: BlockInstance[];
}

export interface SiteProject {
  id: string;
  name: string;
  slug: string;
  theme: string;
  primaryColor?: string;
  headingFont?: string;
  bodyFont?: string;
  activePageId: string;
  pages: PageData[];
  widgets?: SiteWidgetsConfig;
  plugins?: PluginEntry[];
  subdomain: string;
  customDomain: string;
  localOutputPath: string;
  lastSavedAt: string;
}

export interface BlockCatalogItem {
  id: BlockVariant;
  category: BlockCategory;
  title: string;
  desc: string;
  badge: string;
  wireframe: 'hero' | 'split' | 'cols3' | 'cols2' | 'footer' | 'nav';
}

export type TemplateCategory =
  | 'Portfolio'
  | 'Business'
  | 'SaaS'
  | 'Hospitality'
  | 'Agency'
  | 'eCommerce'
  | 'Health & Edu'
  | 'Events';

export interface TemplateDefinition {
  id: string;
  name: string;
  slug: string;
  category: TemplateCategory;
  blocksCount: number;
  pagesCount: number;
  img: string;
  desc: string;
  headingFont: string;
  bodyFont: string;
  accentColor: string;
  badge?: string;
  featured?: boolean;
  buildProject: () => SiteProject;
}

export interface SavedUserBlock {
  id: string;
  name: string;
  category: BlockCategory;
  block: BlockInstance;
  savedAt: string;
}
