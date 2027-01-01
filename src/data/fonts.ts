export interface FontPairing {
  id: string;
  name: string;
  styleTag: string;
  headingFont: string;
  bodyFont: string;
}

export const AVAILABLE_FONTS = [
  'Outfit',
  'Inter',
  'Space Grotesk',
  'Sora',
  'Plus Jakarta Sans',
  'DM Sans',
  'Syne',
  'Fraunces',
  'Playfair Display',
  'Newsreader',
  'Poppins',
  'Oswald',
  'Source Sans 3',
  'JetBrains Mono',
];

export const FONT_PAIRINGS: FontPairing[] = [
  {
    id: 'kenweb-studio',
    name: 'Kenweb Studio',
    styleTag: 'Clean Geometric',
    headingFont: 'Outfit',
    bodyFont: 'Source Sans 3',
  },
  {
    id: 'saas-modern',
    name: 'Modern SaaS',
    styleTag: 'Tech & AI',
    headingFont: 'Space Grotesk',
    bodyFont: 'Inter',
  },
  {
    id: 'editorial-luxury',
    name: 'Editorial Serif',
    styleTag: 'Luxury & Portfolio',
    headingFont: 'Fraunces',
    bodyFont: 'Inter',
  },
  {
    id: 'creative-agency',
    name: 'Bold Agency',
    styleTag: 'Creative Studio',
    headingFont: 'Syne',
    bodyFont: 'DM Sans',
  },
  {
    id: 'classic-magazine',
    name: 'Classic Editorial',
    styleTag: 'Dining & Press',
    headingFont: 'Playfair Display',
    bodyFont: 'Plus Jakarta Sans',
  },
  {
    id: 'startup-clean',
    name: 'Crisp Startup',
    styleTag: 'App & Fintech',
    headingFont: 'Sora',
    bodyFont: 'Inter',
  },
  {
    id: 'commerce-fresh',
    name: 'Modern Retail',
    styleTag: 'eCommerce',
    headingFont: 'Plus Jakarta Sans',
    bodyFont: 'DM Sans',
  },
  {
    id: 'fitness-impact',
    name: 'High Impact',
    styleTag: 'Fitness & Events',
    headingFont: 'Oswald',
    bodyFont: 'Inter',
  },
  {
    id: 'wellness-calm',
    name: 'Calm Journal',
    styleTag: 'Wellness & Spa',
    headingFont: 'Newsreader',
    bodyFont: 'DM Sans',
  },
  {
    id: 'friendly-edu',
    name: 'Friendly Modern',
    styleTag: 'Courses & SaaS',
    headingFont: 'Poppins',
    bodyFont: 'Inter',
  },
];

export const BRAND_COLOR_SWATCHES = [
  { name: 'Studio Cyan', hex: '#006575' },
  { name: 'Electric Indigo', hex: '#4F46E5' },
  { name: 'Emerald', hex: '#059669' },
  { name: 'Warm Amber', hex: '#B45309' },
  { name: 'Crimson Rose', hex: '#E11D48' },
  { name: 'Royal Blue', hex: '#2563EB' },
  { name: 'Violet', hex: '#7C3AED' },
  { name: 'Obsidian', hex: '#181C1E' },
];
