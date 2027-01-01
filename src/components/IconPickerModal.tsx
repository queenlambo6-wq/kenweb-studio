import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';

export interface IconEntry {
  name: string;
  label: string;
  category: 'Business' | 'Design' | 'Tech' | 'Commerce' | 'Communication' | 'Lifestyle';
}

export const ICON_LIBRARY: IconEntry[] = [
  // Business
  { name: 'business_center', label: 'Briefcase', category: 'Business' },
  { name: 'trending_up', label: 'Growth', category: 'Business' },
  { name: 'verified_user', label: 'Trusted', category: 'Business' },
  { name: 'emoji_events', label: 'Award', category: 'Business' },
  { name: 'groups', label: 'Team', category: 'Business' },
  { name: 'handshake', label: 'Partnership', category: 'Business' },
  { name: 'analytics', label: 'Analytics', category: 'Business' },
  { name: 'account_balance', label: 'Finance', category: 'Business' },
  { name: 'gavel', label: 'Legal', category: 'Business' },
  { name: 'real_estate_agent', label: 'Real Estate', category: 'Business' },
  { name: 'rocket_launch', label: 'Launch', category: 'Business' },
  { name: 'target', label: 'Strategy', category: 'Business' },
  { name: 'workspace_premium', label: 'Premium', category: 'Business' },
  { name: 'monitoring', label: 'Metrics', category: 'Business' },

  // Design
  { name: 'palette', label: 'Palette', category: 'Design' },
  { name: 'architecture', label: 'Architecture', category: 'Design' },
  { name: 'design_services', label: 'UI / UX', category: 'Design' },
  { name: 'brush', label: 'Brush', category: 'Design' },
  { name: 'auto_awesome', label: 'Magic', category: 'Design' },
  { name: 'photo_camera', label: 'Camera', category: 'Design' },
  { name: 'layers', label: 'Layers', category: 'Design' },
  { name: 'grid_view', label: 'Grid', category: 'Design' },
  { name: 'carpenter', label: 'Craft', category: 'Design' },
  { name: 'diamond', label: 'Luxury', category: 'Design' },
  { name: 'draw', label: 'Sketch', category: 'Design' },
  { name: 'view_quilt', label: 'Layout', category: 'Design' },

  // Tech
  { name: 'code', label: 'Code', category: 'Tech' },
  { name: 'laptop_mac', label: 'Laptop', category: 'Tech' },
  { name: 'bolt', label: 'Speed', category: 'Tech' },
  { name: 'shield', label: 'Security', category: 'Tech' },
  { name: 'cloud_done', label: 'Cloud', category: 'Tech' },
  { name: 'memory', label: 'AI Chip', category: 'Tech' },
  { name: 'terminal', label: 'Terminal', category: 'Tech' },
  { name: 'devices', label: 'Responsive', category: 'Tech' },
  { name: 'hub', label: 'Network', category: 'Tech' },
  { name: 'database', label: 'Database', category: 'Tech' },
  { name: 'speed', label: 'Performance', category: 'Tech' },
  { name: 'settings', label: 'Settings', category: 'Tech' },

  // Commerce
  { name: 'shopping_cart', label: 'Cart', category: 'Commerce' },
  { name: 'storefront', label: 'Store', category: 'Commerce' },
  { name: 'local_shipping', label: 'Shipping', category: 'Commerce' },
  { name: 'payments', label: 'Payments', category: 'Commerce' },
  { name: 'sell', label: 'Pricing Tag', category: 'Commerce' },
  { name: 'inventory_2', label: 'Package', category: 'Commerce' },
  { name: 'loyalty', label: 'Loyalty', category: 'Commerce' },
  { name: 'credit_card', label: 'Card', category: 'Commerce' },
  { name: 'shopping_bag', label: 'Bag', category: 'Commerce' },
  { name: 'redeem', label: 'Gift', category: 'Commerce' },

  // Communication
  { name: 'chat', label: 'Chat', category: 'Communication' },
  { name: 'support_agent', label: '24/7 Support', category: 'Communication' },
  { name: 'mail', label: 'Email', category: 'Communication' },
  { name: 'call', label: 'Phone', category: 'Communication' },
  { name: 'location_on', label: 'Location', category: 'Communication' },
  { name: 'schedule', label: 'Hours', category: 'Communication' },
  { name: 'campaign', label: 'Marketing', category: 'Communication' },
  { name: 'forum', label: 'Community', category: 'Communication' },
  { name: 'public', label: 'Global', category: 'Communication' },
  { name: 'send', label: 'Send', category: 'Communication' },

  // Lifestyle
  { name: 'wb_sunny', label: 'Sunlight', category: 'Lifestyle' },
  { name: 'eco', label: 'Eco / Green', category: 'Lifestyle' },
  { name: 'restaurant', label: 'Dining', category: 'Lifestyle' },
  { name: 'local_cafe', label: 'Coffee', category: 'Lifestyle' },
  { name: 'fitness_center', label: 'Fitness', category: 'Lifestyle' },
  { name: 'spa', label: 'Wellness', category: 'Lifestyle' },
  { name: 'school', label: 'Academy', category: 'Lifestyle' },
  { name: 'medical_services', label: 'Medical', category: 'Lifestyle' },
  { name: 'hotel', label: 'Resort', category: 'Lifestyle' },
  { name: 'favorite', label: 'Heart', category: 'Lifestyle' },
  { name: 'star', label: 'Star', category: 'Lifestyle' },
  { name: 'check_circle', label: 'Check', category: 'Lifestyle' },
];

const CATEGORIES = ['All', 'Business', 'Design', 'Tech', 'Commerce', 'Communication', 'Lifestyle'] as const;

interface IconPickerModalProps {
  isOpen: boolean;
  currentIcon: string;
  onSelect: (iconName: string) => void;
  onDelete: () => void;
  onClose: () => void;
}

export const IconPickerModal: React.FC<IconPickerModalProps> = ({
  isOpen,
  currentIcon,
  onSelect,
  onDelete,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<string>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return ICON_LIBRARY.filter((ic) => {
      const matchCat = cat === 'All' || ic.category === cat;
      const matchQ =
        !q ||
        ic.label.toLowerCase().includes(q) ||
        ic.name.toLowerCase().includes(q) ||
        ic.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [search, cat]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 backdrop-blur-sm p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-label="Icon Library"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="px-gutter-lg py-gutter-md bg-[#0F0F10] text-white flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-8 h-8 rounded bg-[#EA580C] text-white inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">
                {currentIcon || 'interests'}
              </span>
            </span>
            <div>
              <h2 className="font-headline text-title-md leading-tight">Kenweb Icon Library</h2>
              <p className="font-body text-[12px] text-white/70">
                Click any icon to replace, or delete this icon completely
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close icon library"
            className="w-8 h-8 rounded inline-flex items-center justify-center text-white/70 hover:bg-white/10 hover:text-white"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <div className="p-gutter-lg border-b border-light-outline-variant bg-light-surface-container-low flex flex-col gap-gutter-sm">
          <label className="relative flex items-center">
            <span className="material-symbols-outlined text-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none">
              search
            </span>
            <input
              type="search"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 70+ icons (e.g. cart, rocket, chat, award, code)..."
              className="w-full rounded border border-light-outline-variant bg-white pl-9 pr-gutter-md py-2 font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
            />
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                className={`px-2.5 py-1 rounded font-body text-label-sm transition-colors ${
                  cat === c
                    ? 'bg-light-primary text-white'
                    : 'bg-white border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-gutter-lg">
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {filtered.map((ic) => {
              const active = ic.name === currentIcon;
              return (
                <button
                  key={ic.name}
                  type="button"
                  onClick={() => {
                    onSelect(ic.name);
                    onClose();
                  }}
                  className={`rounded-lg border p-2.5 flex flex-col items-center justify-center gap-1.5 transition-all ${
                    active
                      ? 'border-2 border-light-primary bg-light-secondary-container text-light-primary'
                      : 'border-light-outline-variant bg-white text-light-on-surface hover:border-light-primary hover:bg-light-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-[24px]">{ic.name}</span>
                  <span className="font-body text-[11px] truncate max-w-full">{ic.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <footer className="px-gutter-lg py-gutter-md border-t border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            onClick={() => {
              onDelete();
              onClose();
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded border border-light-error text-light-error bg-white hover:bg-light-error-container font-body text-label-md transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">delete</span>
            Remove Icon Completely
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-md"
          >
            Cancel
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
};
