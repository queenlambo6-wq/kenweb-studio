import React, { useState } from 'react';
import { BlockButton, BlockInstance, MediaItem, ViewportMode } from '../types/studio';
import { createButton, nextBlockId, WORKSPACE_IMAGES } from '../data/catalog';
import { IconPickerModal } from './IconPickerModal';

interface EditableTextProps {
  value: string;
  onChange: (next: string) => void;
  previewMode: boolean;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p' | 'div';
  className?: string;
  style?: React.CSSProperties;
}

const EditableText: React.FC<EditableTextProps> = ({
  value,
  onChange,
  previewMode,
  as = 'span',
  className = '',
  style,
}) => {
  const Tag = as;
  if (previewMode) {
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }
  return (
    <Tag
      contentEditable
      suppressContentEditableWarning
      style={style}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const next = e.currentTarget.textContent ?? '';
        if (next !== value) onChange(next);
      }}
      className={`${className} outline-none focus:bg-light-primary/10 rounded px-0.5`}
    >
      {value}
    </Tag>
  );
};

interface BlockRendererProps {
  block: BlockInstance;
  index: number;
  total: number;
  viewport: ViewportMode;
  previewMode: boolean;
  isSelected: boolean;
  onSelect: (blockId: string) => void;
  onMove: (blockId: string, dir: -1 | 1) => void;
  onReorder?: (fromBlockId: string, toBlockId: string) => void;
  onRemove: (blockId: string) => void;
  onSaveUserBlock: (block: BlockInstance) => void;
  onUpdateData: (blockId: string, patch: (prev: Record<string, any>) => Record<string, any>) => void;
  onOpenMedia: (blockId: string, fieldPath: string, media: MediaItem) => void;
  onNavigatePage?: (pageId: string) => void;
}

export const BlockRenderer: React.FC<BlockRendererProps> = ({
  block,
  index,
  total,
  viewport,
  previewMode,
  isSelected,
  onSelect,
  onMove,
  onReorder,
  onRemove,
  onSaveUserBlock,
  onUpdateData,
  onOpenMedia,
  onNavigatePage,
}) => {
  const d = block.data;
  const st = block.style || {};
  const isCompact = viewport === 'mobile';
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [shopCategoryFilter, setShopCategoryFilter] = useState('All');
  const [dragOverBlock, setDragOverBlock] = useState(false);
  const [iconPicker, setIconPicker] = useState<{
    open: boolean;
    current: string;
    onApply: (nextIcon: string) => void;
  }>({ open: false, current: '', onApply: () => {} });

  const openIconEditor = (current: string, onApply: (nextIcon: string) => void) => {
    if (previewMode) return;
    setIconPicker({ open: true, current, onApply });
  };

  const bgColor = st.bgColor;
  const textColor = st.textColor;
  const accentColor = st.accentColor || '#EA580C';
  const paddingY = st.paddingY ?? 32;
  const fontScale = st.fontScale ?? 1;
  const imgHeight = st.imageHeight ?? 280;
  const imgRadius = st.borderRadius ?? 4;
  const logoHeight = st.logoHeight ?? 28;
  const textAlign = st.textAlign;
  const maxWidthClass =
    st.maxWidth === 'narrow'
      ? 'max-w-3xl mx-auto'
      : st.maxWidth === 'standard'
      ? 'max-w-5xl mx-auto'
      : 'w-full';

  const setField = (key: string, val: any) => {
    onUpdateData(block.id, (prev) => ({ ...prev, [key]: val }));
  };

  const flipped = Boolean(st.flipLayout);

  const resolveNavHref = (link: string) =>
    (d.linkTargets && d.linkTargets[link]) || `#${link.toLowerCase()}`;

  const handleNavClick = (e: React.MouseEvent, link: string) => {
    const target = resolveNavHref(link);
    if (!previewMode) {
      e.preventDefault();
      return;
    }
    if (target.endsWith('.html') && onNavigatePage) {
      e.preventDefault();
      onNavigatePage(target);
    }
  };

  const handleQuickAddButton = () => {
    const nextBtn = createButton('New Button', '#contact', 'primary', 'md');
    onUpdateData(block.id, (prev) => ({
      ...prev,
      buttons: [...(Array.isArray(prev.buttons) ? prev.buttons : []), nextBtn],
    }));
    onSelect(block.id);
  };

  const renderBrandLogo = (darkBg = false) => (
    <div className="flex items-center gap-gutter-sm group/logo">
      {d.logoUrl ? (
        <button
          type="button"
          disabled={previewMode}
          onClick={() => onSelect(block.id)}
          title="Click to replace or resize logo"
          className="flex items-center gap-2 rounded focus:outline-none"
        >
          <img
            src={d.logoUrl}
            alt={d.brand || 'Brand logo'}
            style={{ height: `${logoHeight}px` }}
            className="w-auto object-contain"
          />
        </button>
      ) : (
        <button
          type="button"
          disabled={previewMode}
          onClick={() => onSelect(block.id)}
          title="Click to upload custom logo"
          className="w-6 h-6 rounded bg-light-primary text-light-on-primary inline-flex items-center justify-center font-headline text-label-sm shrink-0 hover:opacity-90"
          style={{ backgroundColor: accentColor, color: darkBg ? '#00171B' : '#FFFFFF' }}
        >
          {(d.brand || 'K').slice(0, 1).toUpperCase()}
        </button>
      )}
      <EditableText
        as="span"
        value={d.brand || 'STUDIO'}
        onChange={(v) => setField('brand', v)}
        previewMode={previewMode}
        className="font-headline text-title-md tracking-tight"
      />
      {!previewMode && (
        <button
          type="button"
          onClick={() => onSelect(block.id)}
          className="opacity-0 group-hover/logo:opacity-100 px-1.5 py-0.5 rounded bg-light-inverse-surface text-light-inverse-on-surface font-mono text-[10px] transition-opacity"
        >
          Logo
        </button>
      )}
    </div>
  );

  const renderButtonsRow = (
    buttons: BlockButton[] | undefined,
    alignClass = 'justify-start',
    compact = false
  ) => {
    const list = Array.isArray(buttons) ? buttons : [];
    return (
      <div className={`flex flex-wrap items-center gap-gutter-sm ${alignClass}`}>
        {list.map((btn) => {
          const sizeClass =
            btn.size === 'sm'
              ? 'px-3 py-1 text-label-md'
              : btn.size === 'lg'
              ? 'px-6 py-3 text-label-lg'
              : 'px-4 py-2 text-label-lg';

          let btnStyle: React.CSSProperties = {};
          let variantClass = '';
          if (btn.bgColor) {
            btnStyle = { backgroundColor: btn.bgColor, color: btn.textColor || '#FFFFFF' };
          } else if (btn.style === 'primary') {
            btnStyle = { backgroundColor: accentColor, color: '#FFFFFF' };
          } else if (btn.style === 'amber') {
            btnStyle = { backgroundColor: '#D97706', color: '#FFFFFF' };
          } else if (btn.style === 'whatsapp') {
            btnStyle = { backgroundColor: '#25D366', color: '#FFFFFF' };
          } else if (btn.style === 'ghost') {
            variantClass = 'border border-transparent hover:underline';
          } else {
            variantClass = 'border border-current bg-transparent';
          }

          return (
            <a
              key={btn.id}
              href={btn.href || '#'}
              onClick={(e) => {
                if (!previewMode) {
                  e.preventDefault();
                  onSelect(block.id);
                } else if (btn.href && btn.href.endsWith('.html') && onNavigatePage) {
                  e.preventDefault();
                  onNavigatePage(btn.href);
                }
              }}
              style={btnStyle}
              className={`inline-flex items-center justify-center rounded font-body transition-opacity hover:opacity-90 ${sizeClass} ${variantClass}`}
            >
              <EditableText
                as="span"
                value={btn.label}
                onChange={(v) => {
                  const next = list.map((b) => (b.id === btn.id ? { ...b, label: v } : b));
                  setField('buttons', next);
                }}
                previewMode={previewMode}
              />
            </a>
          );
        })}
        {!previewMode && !compact && (
          <button
            type="button"
            onClick={handleQuickAddButton}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-dashed border-current/40 opacity-60 hover:opacity-100 font-mono text-[11px] transition-opacity"
          >
            <span className="material-symbols-outlined text-[14px]">add</span>
            Button
          </button>
        )}
      </div>
    );
  };

  const primaryMedia = (): { path: string; item: MediaItem } | null => {
    if (d.image) return { path: 'image', item: d.image };
    if (block.variant === 'gal-2up' && d.items?.[0]?.image) {
      return { path: 'items.0.image', item: d.items[0].image };
    }
    if (block.variant === 'ppl-pricing' && d.person?.image) {
      return { path: 'person.image', item: d.person.image };
    }
    if (block.variant === 'ppl-cards' && d.members?.[0]?.image) {
      return { path: 'members.0.image', item: d.members[0].image };
    }
    if (block.variant === 'shop-grid' && d.products?.[0]?.image) {
      return { path: 'products.0.image', item: d.products[0].image };
    }
    return null;
  };

  const mediaShortcut = primaryMedia();

  const toolbar = !previewMode && (
    <div className="block-toolbar absolute top-2.5 right-2.5 z-20 flex items-center gap-gutter-xs bg-light-inverse-surface text-light-inverse-on-surface px-gutter-sm py-gutter-xs rounded border border-light-outline shadow-sm">
      <span
        title="Drag block to reorder"
        className="material-symbols-outlined text-[16px] text-[#FB923C] cursor-grab active:cursor-grabbing"
      >
        drag_indicator
      </span>
      <span className="font-mono text-mono-sm px-gutter-xs">{block.label}</span>
      <button
        type="button"
        onClick={() => onSelect(block.id)}
        className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded bg-brand-cyan text-light-on-primary font-body text-label-sm hover:bg-light-primary"
      >
        <span className="material-symbols-outlined text-[14px]">tune</span> Style
      </button>
      <button
        type="button"
        onClick={() => {
          onUpdateData(block.id, (prev) => ({ ...prev }));
          onSelect(block.id);
        }}
        hidden
      />
      {mediaShortcut && (
        <button
          type="button"
          onClick={() => onOpenMedia(block.id, mediaShortcut.path, mediaShortcut.item)}
          className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-sm hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-[14px]">image</span> Media
        </button>
      )}
      <button
        type="button"
        onClick={() => onSaveUserBlock(block)}
        title="Save to User Blocks"
        aria-label="Save to User Blocks"
        className="p-gutter-xs hover:text-light-inverse-primary"
      >
        <span className="material-symbols-outlined text-[16px]">bookmark_add</span>
      </button>
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(block.id, -1)}
        aria-label="Move block up"
        className="p-gutter-xs hover:text-light-inverse-primary disabled:opacity-35"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_upward</span>
      </button>
      <button
        type="button"
        disabled={index === total - 1}
        onClick={() => onMove(block.id, 1)}
        aria-label="Move block down"
        className="p-gutter-xs hover:text-light-inverse-primary disabled:opacity-35"
      >
        <span className="material-symbols-outlined text-[16px]">arrow_downward</span>
      </button>
      <button
        type="button"
        onClick={() => onRemove(block.id)}
        aria-label="Remove block"
        className="p-gutter-xs hover:text-light-error-container"
      >
        <span className="material-symbols-outlined text-[16px]">delete</span>
      </button>
    </div>
  );

  const sectionInlineStyle: React.CSSProperties = {
    backgroundColor: bgColor,
    color: textColor,
    paddingTop: `${paddingY}px`,
    paddingBottom: `${paddingY}px`,
    textAlign: textAlign,
    fontSize: `${fontScale}em`,
  };

  const renderContent = () => {
    switch (block.variant) {
      case 'menu-utility-bar':
        return (
          <div className="w-full">
            {!isCompact && (
              <div className="px-gutter-xl py-2 bg-[#0F0F10] text-white/85 flex flex-wrap items-center justify-between gap-2 text-[12px] font-body">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]" style={{ color: accentColor }}>location_on</span>
                    <EditableText as="span" value={d.location || '123 Creative Lane, NY'} onChange={(v) => setField('location', v)} previewMode={previewMode} />
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]" style={{ color: accentColor }}>mail</span>
                    <EditableText as="span" value={d.email || 'hello@studio.com'} onChange={(v) => setField('email', v)} previewMode={previewMode} />
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                  <span className="material-symbols-outlined text-[14px]" style={{ color: accentColor }}>call</span>
                  <EditableText as="span" value={d.phone || '+1 (503) 555-0194'} onChange={(v) => setField('phone', v)} previewMode={previewMode} />
                </span>
              </div>
            )}
            <nav className={`px-gutter-xl py-3.5 flex flex-wrap items-center justify-between gap-gutter-md ${maxWidthClass}`}>
              {renderBrandLogo(false)}
              <div className="flex flex-wrap items-center gap-gutter-lg font-body text-label-md">
                {(d.links || []).map((link: string, idx: number) => (
                  <a
                    key={idx}
                    href={resolveNavHref(link)}
                    onClick={(e) => handleNavClick(e, link)}
                    className="opacity-85 hover:opacity-100"
                  >
                    <EditableText
                      as="span"
                      value={link}
                      onChange={(v) => {
                        const next = [...d.links];
                        next[idx] = v;
                        setField('links', next);
                      }}
                      previewMode={previewMode}
                    />
                  </a>
                ))}
                {renderButtonsRow(d.buttons, 'justify-end', true)}
              </div>
            </nav>
          </div>
        );

      case 'menu-clean':
      case 'menu-dark':
      case 'menu-centered': {
        const allLinks: string[] =
          block.variant === 'menu-centered'
            ? [...(d.leftLinks || []), ...(d.rightLinks || [])]
            : d.links || [];
        const menuStyle: 'slide' | 'overlay' | 'floating' = d.mobileMenuStyle || 'overlay';

        if (isCompact) {
          return (
            <nav className={`px-4 relative ${maxWidthClass}`}>
              <div className="flex items-center justify-between gap-2">
                {renderBrandLogo(block.variant === 'menu-dark')}
                <button
                  type="button"
                  onClick={() => setMobileNavOpen((o) => !o)}
                  aria-label="Toggle mobile menu"
                  aria-expanded={mobileNavOpen}
                  className="w-9 h-9 rounded border border-current/20 inline-flex flex-col items-center justify-center gap-[4px] hover:border-light-primary transition-colors"
                >
                  {mobileNavOpen ? (
                    <span className="material-symbols-outlined text-[20px]">close</span>
                  ) : (
                    <>
                      <span className="w-4 h-[2px] bg-current rounded-full" />
                      <span className="w-4 h-[2px] bg-current rounded-full" />
                      <span className="w-4 h-[2px] bg-current rounded-full" />
                    </>
                  )}
                </button>
              </div>

              {mobileNavOpen && (
                <div
                  className={
                    menuStyle === 'overlay'
                      ? 'mt-3 rounded-lg bg-[#0F0F10] text-white p-5 flex flex-col gap-4 shadow-2xl border border-white/10 animate-kw-enter'
                      : menuStyle === 'floating'
                      ? 'mt-3 rounded-xl bg-white text-[#0F0F10] p-4 flex flex-col gap-3 shadow-xl border-2 border-[#EA580C] animate-kw-enter'
                      : 'mt-3 pt-3 border-t border-current/15 flex flex-col gap-3 animate-kw-enter'
                  }
                >
                  <div className="flex flex-col gap-2">
                    {allLinks.map((link, idx) => (
                      <a
                        key={idx}
                        href={resolveNavHref(link)}
                        onClick={(e) => {
                          handleNavClick(e, link);
                          setMobileNavOpen(false);
                        }}
                        className={
                          menuStyle === 'overlay'
                            ? 'font-headline text-headline-md text-white hover:text-[#FB923C] flex items-center justify-between py-1 border-b border-white/10'
                            : menuStyle === 'floating'
                            ? 'font-body text-label-lg text-[#0F0F10] hover:text-[#EA580C] flex items-center gap-2.5 py-1.5 px-2 rounded hover:bg-[#FFF0E6]'
                            : 'font-body text-label-lg py-1.5 hover:opacity-75'
                        }
                      >
                        {menuStyle === 'floating' && (
                          <span className="font-mono text-[11px] text-[#EA580C]">0{idx + 1}</span>
                        )}
                        <span>{link}</span>
                        {menuStyle === 'overlay' && (
                          <span className="material-symbols-outlined text-[16px] text-[#FB923C]">
                            arrow_forward
                          </span>
                        )}
                      </a>
                    ))}
                  </div>
                  <div className="pt-1">{renderButtonsRow(d.buttons, 'justify-start', true)}</div>
                </div>
              )}
            </nav>
          );
        }

        if (block.variant === 'menu-centered') {
          return (
            <nav className={`px-gutter-xl grid grid-cols-1 md:grid-cols-3 items-center gap-gutter-md ${maxWidthClass}`}>
              <div className="flex flex-wrap items-center gap-gutter-md font-body text-label-md">
                {(d.leftLinks || []).map((link: string, idx: number) => (
                  <a
                    key={idx}
                    href={resolveNavHref(link)}
                    onClick={(e) => handleNavClick(e, link)}
                    className="opacity-85 hover:opacity-100"
                  >
                    <EditableText
                      as="span"
                      value={link}
                      onChange={(v) => {
                        const next = [...d.leftLinks];
                        next[idx] = v;
                        setField('leftLinks', next);
                      }}
                      previewMode={previewMode}
                    />
                  </a>
                ))}
              </div>
              <div className="flex justify-center">{renderBrandLogo(false)}</div>
              <div className="flex flex-wrap items-center justify-end gap-gutter-md font-body text-label-md">
                {(d.rightLinks || []).map((link: string, idx: number) => (
                  <a
                    key={idx}
                    href={resolveNavHref(link)}
                    onClick={(e) => handleNavClick(e, link)}
                    className="opacity-85 hover:opacity-100"
                  >
                    <EditableText
                      as="span"
                      value={link}
                      onChange={(v) => {
                        const next = [...d.rightLinks];
                        next[idx] = v;
                        setField('rightLinks', next);
                      }}
                      previewMode={previewMode}
                    />
                  </a>
                ))}
                {renderButtonsRow(d.buttons, 'justify-end', true)}
              </div>
            </nav>
          );
        }

        return (
          <nav className={`px-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md ${maxWidthClass}`}>
            {renderBrandLogo(block.variant === 'menu-dark')}
            <div className="flex flex-wrap items-center gap-gutter-lg font-body text-label-md">
              {(d.links || []).map((link: string, idx: number) => (
                <a
                  key={idx}
                  href={resolveNavHref(link)}
                  onClick={(e) => handleNavClick(e, link)}
                  className="opacity-85 hover:opacity-100"
                >
                  <EditableText
                    as="span"
                    value={link}
                    onChange={(v) => {
                      const next = [...d.links];
                      next[idx] = v;
                      setField('links', next);
                    }}
                    previewMode={previewMode}
                  />
                </a>
              ))}
              {renderButtonsRow(d.buttons, 'justify-end', true)}
            </div>
          </nav>
        );
      }

      case 'hdr-split':
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} items-center gap-gutter-xl ${maxWidthClass}`}>
            <div className={`${isCompact ? '' : 'lg:col-span-6'} ${flipped ? 'lg:order-2' : ''} flex flex-col gap-gutter-md min-w-0`}>
              <EditableText
                as="span"
                value={d.eyebrow}
                onChange={(v) => setField('eyebrow', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm"
                style={{ color: accentColor }}
              />
              <EditableText
                as="h1"
                value={d.headline}
                onChange={(v) => setField('headline', v)}
                previewMode={previewMode}
                className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-display-lg-mobile xl:text-display-lg'}`}
              />
              <EditableText
                as="p"
                value={d.subheadline}
                onChange={(v) => setField('subheadline', v)}
                previewMode={previewMode}
                className="font-body text-body-lg opacity-80 max-w-prose"
              />
              <div className="pt-gutter-xs">
                {renderButtonsRow(d.buttons, textAlign === 'center' ? 'justify-center' : 'justify-start')}
              </div>
            </div>
            <div className={isCompact ? '' : 'lg:col-span-6'}>
              <button
                type="button"
                disabled={previewMode}
                onClick={() => onOpenMedia(block.id, 'image', d.image)}
                style={{ borderRadius: `${imgRadius}px` }}
                className="block w-full text-left group/img relative overflow-hidden border border-light-outline-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary disabled:cursor-default"
              >
                <img
                  src={d.image.src}
                  alt={d.image.alt}
                  title={d.image.title}
                  style={{ height: `${imgHeight}px` }}
                  className="w-full object-cover"
                />
                {!previewMode && (
                  <span className="absolute bottom-2 right-2 bg-light-inverse-surface text-light-inverse-on-surface px-gutter-sm py-gutter-xs rounded font-body text-label-sm opacity-90 group-hover/img:opacity-100">
                    Click to edit image
                  </span>
                )}
              </button>
            </div>
          </div>
        );

      case 'hdr-full':
        return (
          <div className={`px-gutter-xl flex flex-col items-center text-center gap-gutter-md ${maxWidthClass}`}>
            <EditableText
              as="span"
              value={d.eyebrow}
              onChange={(v) => setField('eyebrow', v)}
              previewMode={previewMode}
              className="font-mono text-mono-sm"
              style={{ color: accentColor }}
            />
            <EditableText
              as="h1"
              value={d.headline}
              onChange={(v) => setField('headline', v)}
              previewMode={previewMode}
              className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-display-lg'} max-w-2xl`}
            />
            <EditableText
              as="p"
              value={d.subheadline}
              onChange={(v) => setField('subheadline', v)}
              previewMode={previewMode}
              className="font-body text-body-lg opacity-80 max-w-xl"
            />
            <div className="pt-gutter-xs">{renderButtonsRow(d.buttons, 'justify-center')}</div>
          </div>
        );

      case 'hdr-cover':
        return (
          <div
            className="relative overflow-hidden flex items-center"
            style={{ minHeight: `${imgHeight}px` }}
          >
            <img
              src={d.image.src}
              alt={d.image.alt}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/35" />
            <div className={`relative z-10 px-gutter-xl py-8 flex flex-col gap-gutter-md text-white ${maxWidthClass}`}>
              <EditableText
                as="span"
                value={d.eyebrow}
                onChange={(v) => setField('eyebrow', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm text-light-inverse-primary"
              />
              <EditableText
                as="h1"
                value={d.headline}
                onChange={(v) => setField('headline', v)}
                previewMode={previewMode}
                className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-display-lg'} max-w-2xl text-white`}
              />
              <EditableText
                as="p"
                value={d.subheadline}
                onChange={(v) => setField('subheadline', v)}
                previewMode={previewMode}
                className="font-body text-body-lg text-white/85 max-w-xl"
              />
              <div className="pt-gutter-xs">{renderButtonsRow(d.buttons, 'justify-start')}</div>
            </div>
          </div>
        );

      case 'hdr-saas':
        return (
          <div className={`px-gutter-xl flex flex-col items-center text-center gap-gutter-lg ${maxWidthClass}`}>
            <div className="flex flex-col items-center gap-gutter-md max-w-2xl">
              <EditableText
                as="span"
                value={d.eyebrow}
                onChange={(v) => setField('eyebrow', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm px-3 py-1 rounded border border-current/20"
                style={{ color: accentColor }}
              />
              <EditableText
                as="h1"
                value={d.headline}
                onChange={(v) => setField('headline', v)}
                previewMode={previewMode}
                className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-display-lg'}`}
              />
              <EditableText
                as="p"
                value={d.subheadline}
                onChange={(v) => setField('subheadline', v)}
                previewMode={previewMode}
                className="font-body text-body-lg opacity-80"
              />
              <div className="pt-gutter-xs">{renderButtonsRow(d.buttons, 'justify-center')}</div>
            </div>
            <button
              type="button"
              disabled={previewMode}
              onClick={() => onOpenMedia(block.id, 'image', d.image)}
              style={{ borderRadius: `${imgRadius}px` }}
              className="w-full max-w-4xl overflow-hidden border border-light-outline-variant shadow-sm"
            >
              <img
                src={d.image.src}
                alt={d.image.alt}
                style={{ height: `${imgHeight}px` }}
                className="w-full object-cover"
              />
            </button>
          </div>
        );

      case 'hdr-overlap-bar':
        return (
          <div className="w-full">
            <div className="relative overflow-hidden flex items-center justify-center text-center" style={{ minHeight: `${imgHeight}px` }}>
              {d.image?.src && (
                <img src={d.image.src} alt={d.image.alt || ''} className="absolute inset-0 w-full h-full object-cover" />
              )}
              <div className="absolute inset-0 bg-black/65" />
              <div className={`relative z-10 px-gutter-xl py-16 pb-24 flex flex-col items-center gap-gutter-md text-white max-w-3xl mx-auto`}>
                <div className="flex items-center gap-2">
                  <span className="w-1 h-4 rounded-full" style={{ backgroundColor: accentColor }} />
                  <EditableText as="span" value={d.eyebrow} onChange={(v) => setField('eyebrow', v)} previewMode={previewMode} className="font-mono text-mono-sm uppercase tracking-wider text-white/90" />
                </div>
                <EditableText as="h1" value={d.headline} onChange={(v) => setField('headline', v)} previewMode={previewMode} className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-[42px] leading-[1.12] font-bold'} text-white`} />
                <EditableText as="p" value={d.subheadline} onChange={(v) => setField('subheadline', v)} previewMode={previewMode} className="font-body text-body-lg text-white/85 max-w-xl" />
                <div className="pt-2">{renderButtonsRow(d.buttons, 'justify-center')}</div>
              </div>
            </div>
            {/* Overlapping 3-column USP Highlight Ribbon */}
            <div className="px-gutter-xl -mt-12 relative z-20 pb-8 max-w-5xl mx-auto">
              <div
                style={{ backgroundColor: accentColor }}
                className={`rounded-md shadow-2xl grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} divide-y md:divide-y-0 md:divide-x divide-white/20 text-white`}
              >
                {(d.highlights || []).map((h: any, idx: number) => (
                  <div key={idx} className="p-5 flex items-center gap-3.5">
                    {h.icon ? (
                      <button
                        type="button"
                        disabled={previewMode}
                        title={previewMode ? undefined : 'Click to replace or delete icon'}
                        onClick={() =>
                          openIconEditor(h.icon, (nextIcon) => {
                            const next = [...d.highlights];
                            next[idx] = { ...next[idx], icon: nextIcon };
                            setField('highlights', next);
                          })
                        }
                        className="w-11 h-11 rounded-full bg-white text-[#0F0F10] inline-flex items-center justify-center shrink-0 shadow hover:scale-105 transition-transform disabled:cursor-default"
                      >
                        <span className="material-symbols-outlined text-[22px]">{h.icon}</span>
                      </button>
                    ) : (
                      !previewMode && (
                        <button
                          type="button"
                          onClick={() =>
                            openIconEditor('', (nextIcon) => {
                              const next = [...d.highlights];
                              next[idx] = { ...next[idx], icon: nextIcon };
                              setField('highlights', next);
                            })
                          }
                          className="px-2 py-1 rounded border border-dashed border-white/50 text-[10px] font-mono text-white/80 hover:text-white"
                        >
                          + Icon
                        </button>
                      )
                    )}
                    <div className="min-w-0 flex-1">
                      <EditableText
                        as="div"
                        value={h.title}
                        onChange={(v) => {
                          const next = [...d.highlights];
                          next[idx] = { ...next[idx], title: v };
                          setField('highlights', next);
                        }}
                        previewMode={previewMode}
                        className="font-headline text-title-md font-bold text-white break-words"
                      />
                      <EditableText
                        as="div"
                        value={h.desc}
                        onChange={(v) => {
                          const next = [...d.highlights];
                          next[idx] = { ...next[idx], desc: v };
                          setField('highlights', next);
                        }}
                        previewMode={previewMode}
                        className="font-body text-body-sm text-white/85 break-words"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'hdr-overlap-cards': {
        const cards = d.cards || [];
        const colsClass = cards.length >= 4 ? (isCompact ? 'grid-cols-2' : 'md:grid-cols-4') : isCompact ? '' : 'md:grid-cols-3';
        return (
          <div className="w-full pb-10">
            <div
              className="relative overflow-hidden flex items-center justify-center text-center"
              style={{ minHeight: `${imgHeight}px`, backgroundColor: bgColor || '#18233B' }}
            >
              {d.image?.src && (
                <img src={d.image.src} alt={d.image.alt || ''} className="absolute inset-0 w-full h-full object-cover opacity-25" />
              )}
              <div className="relative z-10 px-gutter-xl py-16 pb-24 flex flex-col items-center gap-gutter-md text-white max-w-3xl mx-auto">
                <EditableText as="span" value={d.eyebrow} onChange={(v) => setField('eyebrow', v)} previewMode={previewMode} className="font-mono text-mono-sm uppercase tracking-wider" style={{ color: accentColor }} />
                <EditableText as="h1" value={d.headline} onChange={(v) => setField('headline', v)} previewMode={previewMode} className={`font-headline ${isCompact ? 'text-display-lg-mobile' : 'text-[44px] leading-[1.1] font-bold'} text-white`} />
                <EditableText as="p" value={d.subheadline} onChange={(v) => setField('subheadline', v)} previewMode={previewMode} className="font-body text-body-lg text-white/80 max-w-xl" />
                <div className="pt-2">{renderButtonsRow(d.buttons, 'justify-center')}</div>
              </div>
            </div>
            {/* Overlapping Floating Cards */}
            <div className="px-gutter-xl -mt-14 relative z-20 max-w-5xl mx-auto">
              <div className={`grid grid-cols-1 ${colsClass} gap-gutter-md`}>
                {cards.map((c: any, idx: number) => (
                  <article
                    key={idx}
                    className={
                      d.darkCards
                        ? 'rounded-lg bg-[#1E1B4B] border border-white/15 text-white p-6 shadow-xl flex flex-col items-center text-center gap-2'
                        : 'rounded-lg bg-white border border-[#E4E4E7] text-[#0F0F10] p-6 shadow-xl flex flex-col gap-3'
                    }
                  >
                    {c.value ? (
                      <EditableText
                        as="span"
                        value={c.value}
                        onChange={(v) => {
                          const next = [...cards];
                          next[idx] = { ...next[idx], value: v };
                          setField('cards', next);
                        }}
                        previewMode={previewMode}
                        className="font-headline text-[32px] font-bold leading-none tabular-nums"
                        style={{ color: accentColor }}
                      />
                    ) : c.icon ? (
                      <button
                        type="button"
                        disabled={previewMode}
                        title={previewMode ? undefined : 'Click to replace or delete icon'}
                        onClick={() =>
                          openIconEditor(c.icon, (nextIcon) => {
                            const next = [...cards];
                            next[idx] = { ...next[idx], icon: nextIcon };
                            setField('cards', next);
                          })
                        }
                        className="w-11 h-11 rounded-full inline-flex items-center justify-center shrink-0 hover:scale-105 transition-transform disabled:cursor-default"
                        style={{ backgroundColor: accentColor, color: d.darkCards ? '#FFFFFF' : '#0F0F10' }}
                      >
                        <span className="material-symbols-outlined text-[20px]">{c.icon}</span>
                      </button>
                    ) : (
                      !previewMode && (
                        <button
                          type="button"
                          onClick={() =>
                            openIconEditor('', (nextIcon) => {
                              const next = [...cards];
                              next[idx] = { ...next[idx], icon: nextIcon };
                              setField('cards', next);
                            })
                          }
                          className="self-start px-2 py-0.5 rounded border border-dashed border-current/40 text-[10px] font-mono opacity-60 hover:opacity-100"
                        >
                          + Icon
                        </button>
                      )
                    )}
                    <EditableText
                      as="h3"
                      value={c.title}
                      onChange={(v) => {
                        const next = [...cards];
                        next[idx] = { ...next[idx], title: v };
                        setField('cards', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-title-md font-bold"
                    />
                    {c.desc && (
                      <EditableText
                        as="p"
                        value={c.desc}
                        onChange={(v) => {
                          const next = [...cards];
                          next[idx] = { ...next[idx], desc: v };
                          setField('cards', next);
                        }}
                        previewMode={previewMode}
                        className={`font-body text-body-sm ${d.darkCards ? 'text-white/75' : 'text-[#52525B]'}`}
                      />
                    )}
                  </article>
                ))}
              </div>
            </div>
          </div>
        );
      }

      case 'hdr-diamond-collage': {
        const imgs = d.images || [];
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} items-center gap-gutter-xl`}>
              <div className={`${isCompact ? '' : 'lg:col-span-5'} ${flipped ? 'lg:order-2' : ''} flex flex-col gap-gutter-md`}>
                <EditableText
                  as="h1"
                  value={d.headline}
                  onChange={(v) => setField('headline', v)}
                  previewMode={previewMode}
                  className={`font-headline ${isCompact ? 'text-[30px]' : 'text-[44px]'} leading-[1.1] font-bold`}
                />
                <EditableText
                  as="p"
                  value={d.subheadline}
                  onChange={(v) => setField('subheadline', v)}
                  previewMode={previewMode}
                  className="font-body text-body-md opacity-75 max-w-md"
                />
                <div className="pt-2">{renderButtonsRow(d.buttons, 'justify-start')}</div>
              </div>

              {/* Rotated Diamond Photo Mosaic */}
              <div className={`${isCompact ? '' : 'lg:col-span-7'} flex items-center justify-center py-6`}>
                <div className="relative w-full max-w-[440px] h-[300px] sm:h-[340px]">
                  {imgs[0] && (
                    <button
                      type="button"
                      disabled={previewMode}
                      onClick={() => onOpenMedia(block.id, 'images.0', imgs[0])}
                      className="absolute top-2 right-6 w-44 h-44 sm:w-52 sm:h-52 rotate-45 rounded-[28px] overflow-hidden border-4 border-white shadow-xl hover:scale-105 transition-transform"
                    >
                      <img src={imgs[0].src} alt={imgs[0].alt} className="w-full h-full object-cover -rotate-45 scale-125" />
                    </button>
                  )}
                  {imgs[1] && (
                    <button
                      type="button"
                      disabled={previewMode}
                      onClick={() => onOpenMedia(block.id, 'images.1', imgs[1])}
                      className="absolute top-24 left-6 w-32 h-32 sm:w-36 sm:h-36 rotate-45 rounded-[22px] overflow-hidden border-4 border-white shadow-lg hover:scale-105 transition-transform"
                    >
                      <img src={imgs[1].src} alt={imgs[1].alt} className="w-full h-full object-cover -rotate-45 scale-125" />
                    </button>
                  )}
                  {imgs[2] && (
                    <button
                      type="button"
                      disabled={previewMode}
                      onClick={() => onOpenMedia(block.id, 'images.2', imgs[2])}
                      className="absolute bottom-0 right-16 w-40 h-40 sm:w-44 sm:h-44 rotate-45 rounded-[24px] overflow-hidden border-4 border-white shadow-xl hover:scale-105 transition-transform"
                    >
                      <img src={imgs[2].src} alt={imgs[2].alt} className="w-full h-full object-cover -rotate-45 scale-125" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Floating Rounded 4-Column Stats Bar */}
            <div className={`rounded-xl border border-[#E4E4E7] bg-white text-[#0F0F10] shadow-xl p-5 grid grid-cols-2 ${isCompact ? '' : 'md:grid-cols-4'} gap-4`}>
              {(d.stats || []).map((s: any, idx: number) => (
                <div key={idx} className="flex flex-col items-center md:items-start px-3">
                  <EditableText
                    as="span"
                    value={s.value}
                    onChange={(v) => {
                      const next = [...d.stats];
                      next[idx] = { ...next[idx], value: v };
                      setField('stats', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-[30px] font-bold leading-none text-[#EA580C] tabular-nums"
                  />
                  <EditableText
                    as="span"
                    value={s.label}
                    onChange={(v) => {
                      const next = [...d.stats];
                      next[idx] = { ...next[idx], label: v };
                      setField('stats', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-sm text-[#71717A] mt-1"
                  />
                </div>
              ))}
            </div>
          </div>
        );
      }

      case 'hdr-gaming-neon':
        return (
          <div className={`px-gutter-xl relative ${maxWidthClass}`}>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} items-center gap-gutter-xl`}>
              <div className={`${isCompact ? '' : 'lg:col-span-7'} ${flipped ? 'lg:order-2' : ''} flex flex-col gap-gutter-md`}>
                <EditableText
                  as="h1"
                  value={d.headline}
                  onChange={(v) => setField('headline', v)}
                  previewMode={previewMode}
                  style={{ color: accentColor }}
                  className={`font-headline ${isCompact ? 'text-[34px]' : 'text-[52px]'} leading-none font-extrabold tracking-wide uppercase`}
                />
                <EditableText
                  as="h2"
                  value={d.subheadline}
                  onChange={(v) => setField('subheadline', v)}
                  previewMode={previewMode}
                  className="font-headline text-headline-md tracking-[0.18em] uppercase text-white"
                />
                <EditableText
                  as="p"
                  value={d.body}
                  onChange={(v) => setField('body', v)}
                  previewMode={previewMode}
                  className="font-body text-body-md text-white/80 max-w-lg"
                />
                <div className="pt-2">{renderButtonsRow(d.buttons, 'justify-start')}</div>
                <div className="flex flex-wrap items-center gap-4 pt-3 font-mono text-[12px] text-white/85">
                  {(d.socials || []).map((handle: string, idx: number) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: accentColor }} />
                      <EditableText
                        as="span"
                        value={handle}
                        onChange={(v) => {
                          const next = [...d.socials];
                          next[idx] = v;
                          setField('socials', next);
                        }}
                        previewMode={previewMode}
                      />
                    </span>
                  ))}
                </div>
              </div>

              <div className={`${isCompact ? '' : 'lg:col-span-5'} relative`}>
                <div
                  className="absolute -inset-2 rounded-xl opacity-45 blur-xl pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${accentColor}, transparent 70%)` }}
                />
                <button
                  type="button"
                  disabled={previewMode}
                  onClick={() => onOpenMedia(block.id, 'image', d.image)}
                  style={{ borderColor: accentColor }}
                  className="relative block w-full rounded-xl overflow-hidden border-2 shadow-2xl"
                >
                  <img
                    src={d.image.src}
                    alt={d.image.alt}
                    style={{ height: `${imgHeight}px` }}
                    className="w-full object-cover"
                  />
                </button>
              </div>
            </div>
          </div>
        );

      case 'hdr-gaming-orbit': {
        const imgs = d.images || [];
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} items-center gap-gutter-xl ${maxWidthClass}`}>
            <div className={`${isCompact ? '' : 'lg:col-span-6'} ${flipped ? 'lg:order-2' : ''} flex flex-col gap-gutter-md`}>
              <EditableText
                as="h1"
                value={d.headline}
                onChange={(v) => setField('headline', v)}
                previewMode={previewMode}
                className={`font-headline ${isCompact ? 'text-[32px]' : 'text-[48px]'} leading-[1.08] font-bold text-white`}
              />
              <EditableText
                as="p"
                value={d.subheadline}
                onChange={(v) => setField('subheadline', v)}
                previewMode={previewMode}
                className="font-body text-body-lg text-white/75 max-w-lg"
              />
              <div className="pt-2">{renderButtonsRow(d.buttons, 'justify-start')}</div>
            </div>

            {/* Neon Pink-to-Cyan Orbit Ring Dual-Photo Collage */}
            <div className={`${isCompact ? '' : 'lg:col-span-6'} flex items-center justify-center py-6`}>
              <div className="relative w-[300px] h-[300px] sm:w-[340px] sm:h-[340px] flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full p-[3px] opacity-85"
                  style={{
                    background: `linear-gradient(135deg, ${accentColor}, #38BDF8)`,
                    WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                    WebkitMaskComposite: 'xor',
                    maskComposite: 'exclude',
                  }}
                />
                {imgs[0] && (
                  <button
                    type="button"
                    disabled={previewMode}
                    onClick={() => onOpenMedia(block.id, 'images.0', imgs[0])}
                    className="absolute top-6 right-4 w-44 h-44 sm:w-48 sm:h-48 rounded-lg overflow-hidden border border-white/15 shadow-2xl hover:scale-105 transition-transform"
                  >
                    <img src={imgs[0].src} alt={imgs[0].alt} className="w-full h-full object-cover" />
                  </button>
                )}
                {imgs[1] && (
                  <button
                    type="button"
                    disabled={previewMode}
                    onClick={() => onOpenMedia(block.id, 'images.1', imgs[1])}
                    className="absolute bottom-6 left-4 w-40 h-32 sm:w-44 sm:h-36 rounded-lg overflow-hidden border border-white/20 shadow-2xl hover:scale-105 transition-transform"
                  >
                    <img src={imgs[1].src} alt={imgs[1].alt} className="w-full h-full object-cover" />
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      }

      case 'feat-photo-highlight':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className="text-center flex flex-col items-center gap-2">
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-[30px] font-bold" />
              <div className="flex items-center gap-2">
                <span className="w-10 h-[1px] bg-current opacity-20" />
                <span className="w-2.5 h-2.5 rotate-45" style={{ backgroundColor: accentColor }} />
                <span className="w-10 h-[1px] bg-current opacity-20" />
              </div>
              <EditableText as="p" value={d.subheading} onChange={(v) => setField('subheading', v)} previewMode={previewMode} className="font-body text-body-md opacity-75 max-w-xl" />
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg items-stretch`}>
              {(d.items || []).map((item: any, idx: number) => (
                <article
                  key={idx}
                  style={item.highlighted ? { backgroundColor: accentColor, color: '#FFFFFF' } : undefined}
                  className={`rounded-md overflow-hidden border transition-shadow hover:shadow-lg flex flex-col text-center p-5 gap-4 ${
                    item.highlighted ? 'border-transparent shadow-xl' : 'border-[#E4E4E7] bg-white text-[#0F0F10]'
                  }`}
                >
                  <button
                    type="button"
                    disabled={previewMode}
                    onClick={() => onOpenMedia(block.id, `items.${idx}.image`, item.image)}
                    className="block w-full overflow-hidden rounded"
                  >
                    <img src={item.image.src} alt={item.image.alt} className="w-full h-40 object-cover" />
                  </button>
                  <EditableText
                    as="h3"
                    value={item.title}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], title: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-headline-md font-bold"
                  />
                  <EditableText
                    as="p"
                    value={item.desc}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], desc: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className={`font-body text-body-md ${item.highlighted ? 'text-white/90' : 'text-[#52525B]'}`}
                  />
                </article>
              ))}
            </div>
          </div>
        );

      case 'feat-dark-diamonds':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className="text-center flex flex-col items-center gap-2">
              <EditableText
                as="span"
                value={d.eyebrow || 'OUR SERVICES'}
                onChange={(v) => setField('eyebrow', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm uppercase tracking-wider"
                style={{ color: accentColor }}
              />
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-[30px] font-bold" />
              <span className="w-14 h-1 rounded-full" style={{ backgroundColor: accentColor }} />
              {d.subheading && (
                <EditableText
                  as="p"
                  value={d.subheading}
                  onChange={(v) => setField('subheading', v)}
                  previewMode={previewMode}
                  className="font-body text-body-md opacity-70 max-w-xl"
                />
              )}
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg`}>
              {(flipped ? [...(d.items || [])].reverse() : d.items || []).map((item: any, idx: number) => {
                const realIdx = flipped ? (d.items || []).length - 1 - idx : idx;
                return (
                <article
                  key={realIdx}
                  className="rounded-lg border border-white/10 bg-white/[0.03] p-6 flex flex-col items-center text-center gap-4 hover:border-white/25 transition-colors"
                >
                  {item.icon ? (
                    <button
                      type="button"
                      disabled={previewMode}
                      title={previewMode ? undefined : 'Click to replace or delete icon'}
                      onClick={() =>
                        openIconEditor(item.icon, (nextIcon) => {
                          const next = [...d.items];
                          next[realIdx] = { ...next[realIdx], icon: nextIcon };
                          setField('items', next);
                        })
                      }
                      style={{ backgroundColor: accentColor }}
                      className={`w-12 h-12 text-white inline-flex items-center justify-center shadow-lg hover:scale-105 transition-transform disabled:cursor-default ${
                        d.diamondIcons ? 'rotate-45 rounded-md' : 'rounded-full'
                      }`}
                    >
                      <span className={`material-symbols-outlined text-[22px] ${d.diamondIcons ? '-rotate-45' : ''}`}>
                        {item.icon}
                      </span>
                    </button>
                  ) : (
                    !previewMode && (
                      <button
                        type="button"
                        onClick={() =>
                          openIconEditor('', (nextIcon) => {
                            const next = [...d.items];
                            next[realIdx] = { ...next[realIdx], icon: nextIcon };
                            setField('items', next);
                          })
                        }
                        className="px-2 py-0.5 rounded border border-dashed border-white/30 text-[10px] font-mono text-white/60 hover:text-white"
                      >
                        + Icon
                      </button>
                    )
                  )}
                  <EditableText
                    as="h3"
                    value={item.title}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[realIdx] = { ...next[realIdx], title: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-title-md font-bold text-white"
                  />
                  <EditableText
                    as="p"
                    value={item.desc}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[realIdx] = { ...next[realIdx], desc: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-sm text-white/70"
                  />
                </article>
                );
              })}
            </div>
          </div>
        );

      case 'cta-banner':
        return (
          <div className={`px-gutter-xl flex flex-col items-center text-center gap-gutter-md ${maxWidthClass}`}>
            <EditableText
              as="span"
              value={d.eyebrow}
              onChange={(v) => setField('eyebrow', v)}
              previewMode={previewMode}
              className="font-mono text-mono-sm"
              style={{ color: accentColor }}
            />
            <EditableText
              as="h2"
              value={d.heading}
              onChange={(v) => setField('heading', v)}
              previewMode={previewMode}
              className="font-headline text-headline-lg max-w-2xl"
            />
            <EditableText
              as="p"
              value={d.subheading}
              onChange={(v) => setField('subheading', v)}
              previewMode={previewMode}
              className="font-body text-body-md opacity-85 max-w-xl"
            />
            <div className="pt-gutter-xs">{renderButtonsRow(d.buttons, 'justify-center')}</div>
          </div>
        );

      case 'tst-cards':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <div className="flex flex-col gap-gutter-xs">
              <EditableText
                as="h2"
                value={d.heading}
                onChange={(v) => setField('heading', v)}
                previewMode={previewMode}
                className="font-headline text-headline-lg"
              />
              <EditableText
                as="p"
                value={d.subheading}
                onChange={(v) => setField('subheading', v)}
                previewMode={previewMode}
                className="font-body text-body-md opacity-75"
              />
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg`}>
              {(d.quotes || []).map((q: any, idx: number) => (
                <article
                  key={idx}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col justify-between gap-gutter-md"
                >
                  <EditableText
                    as="p"
                    value={q.quote}
                    onChange={(v) => {
                      const next = [...d.quotes];
                      next[idx] = { ...next[idx], quote: v };
                      setField('quotes', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-md"
                  />
                  <div className="pt-gutter-sm border-t border-light-outline-variant">
                    <EditableText
                      as="div"
                      value={q.author}
                      onChange={(v) => {
                        const next = [...d.quotes];
                        next[idx] = { ...next[idx], author: v };
                        setField('quotes', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-title-md"
                    />
                    <EditableText
                      as="div"
                      value={q.role}
                      onChange={(v) => {
                        const next = [...d.quotes];
                        next[idx] = { ...next[idx], role: v };
                        setField('quotes', next);
                      }}
                      previewMode={previewMode}
                      className="font-mono text-mono-sm text-light-on-surface-variant"
                    />
                  </div>
                </article>
              ))}
            </div>
          </div>
        );

      case 'shop-grid': {
        const products: any[] = d.products || [];
        const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];
        const visibleProducts =
          previewMode && shopCategoryFilter !== 'All'
            ? products.filter((p) => p.category === shopCategoryFilter)
            : products;

        const handleAddProduct = () => {
          const sampleImg = WORKSPACE_IMAGES[products.length % WORKSPACE_IMAGES.length];
          const newProd = {
            id: nextBlockId('prod'),
            name: `New Product ${products.length + 1}`,
            price: '$49.00',
            compareAtPrice: '',
            badge: 'New',
            category: 'General',
            stock: 'In Stock',
            desc: 'Click to edit product description, upload your photo, and customize your Buy Now link.',
            image: { id: nextBlockId('pimg'), ...sampleImg },
            buyLabel: 'Buy Now',
            buyHref: d.defaultBuyHref || '#contact',
          };
          setField('products', [...products, newProd]);
        };

        const handleBuyClick = (e: React.MouseEvent, href?: string) => {
          const target = href || d.defaultBuyHref || '#contact';
          if (!previewMode) {
            e.preventDefault();
            onSelect(block.id);
            return;
          }
          if (target.endsWith('.html') && onNavigatePage) {
            e.preventDefault();
            onNavigatePage(target);
          }
        };

        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-1">
                <EditableText
                  as="span"
                  value={d.eyebrow || 'ONLINE STORE'}
                  onChange={(v) => setField('eyebrow', v)}
                  previewMode={previewMode}
                  className="font-mono text-mono-sm uppercase tracking-wider"
                  style={{ color: accentColor }}
                />
                <EditableText
                  as="h2"
                  value={d.heading || 'Featured Products'}
                  onChange={(v) => setField('heading', v)}
                  previewMode={previewMode}
                  className="font-headline text-[30px] font-bold"
                />
                <EditableText
                  as="p"
                  value={d.subheading || ''}
                  onChange={(v) => setField('subheading', v)}
                  previewMode={previewMode}
                  className="font-body text-body-md opacity-75 max-w-2xl"
                />
              </div>

              {!previewMode ? (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleAddProduct}
                    style={{ backgroundColor: accentColor }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded text-white font-body text-label-md font-semibold hover:opacity-90 shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                    + Add Product
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelect(block.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-white text-[#0F0F10] font-body text-label-md hover:border-light-primary"
                  >
                    <span className="material-symbols-outlined text-[16px]">inventory_2</span>
                    Manage Shop
                  </button>
                </div>
              ) : (
                categories.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setShopCategoryFilter(cat)}
                        style={shopCategoryFilter === cat ? { backgroundColor: accentColor, color: '#FFFFFF' } : undefined}
                        className={`px-3 py-1 rounded-full font-body text-label-sm border transition-colors ${
                          shopCategoryFilter === cat
                            ? 'border-transparent'
                            : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#0F0F10]'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )
              )}
            </div>

            <div className={`grid grid-cols-1 ${isCompact ? '' : 'sm:grid-cols-2 lg:grid-cols-3'} gap-gutter-lg items-stretch`}>
              {visibleProducts.map((prod: any) => {
                const realIdx = products.findIndex((p) => p.id === prod.id);
                const buyHref = prod.buyHref || d.defaultBuyHref || '#contact';
                const updateProd = (patch: Record<string, any>) => {
                  const next = [...products];
                  next[realIdx] = { ...next[realIdx], ...patch };
                  setField('products', next);
                };
                return (
                  <article
                    key={prod.id || realIdx}
                    className="rounded-xl border border-[#E4E4E7] bg-white text-[#0F0F10] overflow-hidden shadow-sm hover:shadow-lg transition-shadow flex flex-col justify-between group/prod"
                  >
                    <div>
                      <div className="relative overflow-hidden bg-[#F4F4F5]">
                        <button
                          type="button"
                          disabled={previewMode}
                          onClick={() => onOpenMedia(block.id, `products.${realIdx}.image`, prod.image)}
                          className="block w-full text-left disabled:cursor-default"
                        >
                          <img
                            src={prod.image?.src}
                            alt={prod.image?.alt || prod.name}
                            style={{ height: `${imgHeight}px` }}
                            className="w-full object-cover group-hover/prod:scale-[1.03] transition-transform duration-300"
                          />
                          {!previewMode && (
                            <span className="absolute bottom-2 left-2 bg-black/75 text-white px-2 py-0.5 rounded font-mono text-[10px]">
                              Click photo to upload/change
                            </span>
                          )}
                        </button>
                        {prod.badge && (
                          <span
                            style={{ backgroundColor: accentColor }}
                            className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-white font-mono text-[10px] font-semibold shadow"
                          >
                            <EditableText
                              as="span"
                              value={prod.badge}
                              onChange={(v) => updateProd({ badge: v })}
                              previewMode={previewMode}
                            />
                          </span>
                        )}
                        {!previewMode && products.length > 1 && (
                          <button
                            type="button"
                            title="Delete product"
                            onClick={() => setField('products', products.filter((_, i) => i !== realIdx))}
                            className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/75 text-white hover:bg-red-600 inline-flex items-center justify-center shadow"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        )}
                      </div>

                      <div className="p-5 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#71717A]">
                          <EditableText
                            as="span"
                            value={prod.category || 'Product'}
                            onChange={(v) => updateProd({ category: v })}
                            previewMode={previewMode}
                            className="uppercase tracking-wider"
                          />
                          <EditableText
                            as="span"
                            value={prod.stock || 'In Stock'}
                            onChange={(v) => updateProd({ stock: v })}
                            previewMode={previewMode}
                            className="text-emerald-600 font-semibold"
                          />
                        </div>

                        <EditableText
                          as="h3"
                          value={prod.name}
                          onChange={(v) => updateProd({ name: v })}
                          previewMode={previewMode}
                          className="font-headline text-title-md font-bold text-[#0F0F10]"
                        />

                        <div className="flex items-baseline gap-2">
                          <EditableText
                            as="span"
                            value={prod.price}
                            onChange={(v) => updateProd({ price: v })}
                            previewMode={previewMode}
                            style={{ color: accentColor }}
                            className="font-headline text-[22px] font-bold tabular-nums"
                          />
                          {(prod.compareAtPrice || !previewMode) && (
                            <EditableText
                              as="span"
                              value={prod.compareAtPrice || ''}
                              onChange={(v) => updateProd({ compareAtPrice: v })}
                              previewMode={previewMode}
                              className="font-mono text-[12px] text-[#A1A1AA] line-through"
                            />
                          )}
                        </div>

                        <EditableText
                          as="p"
                          value={prod.desc}
                          onChange={(v) => updateProd({ desc: v })}
                          previewMode={previewMode}
                          className="font-body text-body-sm text-[#52525B]"
                        />
                      </div>
                    </div>

                    <div className="px-5 pb-5 flex flex-col gap-1.5">
                      <a
                        href={buyHref}
                        target={buyHref.startsWith('http') ? '_blank' : undefined}
                        rel={buyHref.startsWith('http') ? 'noreferrer' : undefined}
                        onClick={(e) => handleBuyClick(e, buyHref)}
                        style={{ backgroundColor: accentColor }}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-white font-body text-label-md font-semibold hover:opacity-90 transition-opacity"
                      >
                        <span className="material-symbols-outlined text-[16px]">shopping_bag</span>
                        <EditableText
                          as="span"
                          value={prod.buyLabel || 'Buy Now'}
                          onChange={(v) => updateProd({ buyLabel: v })}
                          previewMode={previewMode}
                        />
                      </a>
                      {!previewMode && (
                        <button
                          type="button"
                          onClick={() => onSelect(block.id)}
                          className="text-center font-mono text-[10px] text-[#71717A] hover:text-[#EA580C] truncate"
                        >
                          Links to: {buyHref} (click to change)
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        );
      }

      case 'shop-featured': {
        const buyHref = d.buyHref || '#contact';
        const secondaryHref = d.secondaryHref || '#contact';
        const handleShopLink = (e: React.MouseEvent, target: string) => {
          if (!previewMode) {
            e.preventDefault();
            onSelect(block.id);
            return;
          }
          if (target.endsWith('.html') && onNavigatePage) {
            e.preventDefault();
            onNavigatePage(target);
          }
        };
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} gap-gutter-xl items-center ${maxWidthClass}`}>
            <div className={`${isCompact ? '' : 'lg:col-span-6'} ${flipped ? 'lg:order-2' : ''}`}>
              <button
                type="button"
                disabled={previewMode}
                onClick={() => onOpenMedia(block.id, 'image', d.image)}
                style={{ borderRadius: `${imgRadius}px` }}
                className="relative block w-full overflow-hidden border border-[#E4E4E7] shadow-lg group/img disabled:cursor-default"
              >
                <img
                  src={d.image?.src}
                  alt={d.image?.alt || d.name}
                  style={{ height: `${imgHeight}px` }}
                  className="w-full object-cover"
                />
                {!previewMode && (
                  <span className="absolute bottom-3 right-3 bg-black/75 text-white px-2.5 py-1 rounded font-mono text-[11px]">
                    Click to upload product photo
                  </span>
                )}
              </button>
            </div>
            <div className={`${isCompact ? '' : 'lg:col-span-6'} flex flex-col gap-gutter-md`}>
              <EditableText
                as="span"
                value={d.badge || 'LIMITED EDITION'}
                onChange={(v) => setField('badge', v)}
                previewMode={previewMode}
                style={{ color: accentColor }}
                className="font-mono text-mono-sm uppercase tracking-wider font-semibold"
              />
              <EditableText
                as="h2"
                value={d.name || 'Signature Studio Collection Kit'}
                onChange={(v) => setField('name', v)}
                previewMode={previewMode}
                className="font-headline text-[34px] leading-tight font-bold"
              />
              <div className="flex items-baseline gap-3">
                <EditableText
                  as="span"
                  value={d.price || '$199.00'}
                  onChange={(v) => setField('price', v)}
                  previewMode={previewMode}
                  style={{ color: accentColor }}
                  className="font-headline text-[30px] font-bold tabular-nums"
                />
                <EditableText
                  as="span"
                  value={d.compareAtPrice || ''}
                  onChange={(v) => setField('compareAtPrice', v)}
                  previewMode={previewMode}
                  className="font-mono text-body-md opacity-50 line-through"
                />
                <EditableText
                  as="span"
                  value={d.stock || 'In Stock'}
                  onChange={(v) => setField('stock', v)}
                  previewMode={previewMode}
                  className="font-mono text-[12px] text-emerald-600 font-semibold"
                />
              </div>
              <EditableText
                as="p"
                value={d.desc || ''}
                onChange={(v) => setField('desc', v)}
                previewMode={previewMode}
                className="font-body text-body-md opacity-80"
              />
              <ul className="flex flex-col gap-1.5">
                {(d.specs || []).map((spec: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-2 font-body text-body-sm">
                    <span className="material-symbols-outlined text-[16px]" style={{ color: accentColor }}>
                      check_circle
                    </span>
                    <EditableText
                      as="span"
                      value={spec}
                      onChange={(v) => {
                        const next = [...(d.specs || [])];
                        next[idx] = v;
                        setField('specs', next);
                      }}
                      previewMode={previewMode}
                    />
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a
                  href={buyHref}
                  target={buyHref.startsWith('http') ? '_blank' : undefined}
                  rel={buyHref.startsWith('http') ? 'noreferrer' : undefined}
                  onClick={(e) => handleShopLink(e, buyHref)}
                  style={{ backgroundColor: accentColor }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg text-white font-body text-label-lg font-semibold hover:opacity-90 shadow"
                >
                  <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
                  <EditableText
                    as="span"
                    value={d.buyLabel || 'Buy Now'}
                    onChange={(v) => setField('buyLabel', v)}
                    previewMode={previewMode}
                  />
                </a>
                <a
                  href={secondaryHref}
                  onClick={(e) => handleShopLink(e, secondaryHref)}
                  className="inline-flex items-center gap-1.5 px-5 py-3 rounded-lg border border-current/25 font-body text-label-md hover:opacity-80"
                >
                  <EditableText
                    as="span"
                    value={d.secondaryLabel || 'Ask a Question'}
                    onChange={(v) => setField('secondaryLabel', v)}
                    previewMode={previewMode}
                  />
                </a>
              </div>
              {!previewMode && (
                <button
                  type="button"
                  onClick={() => onSelect(block.id)}
                  className="self-start font-mono text-[11px] text-[#EA580C] hover:underline"
                >
                  Buy Now links to: {buyHref} · Click to edit link
                </button>
              )}
            </div>
          </div>
        );
      }

      case 'feat-4col-color':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg text-center" />
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-gutter-md`}>
              {(d.items || []).map((item: any, idx: number) => (
                <article key={idx} className="rounded-md overflow-hidden border border-[#E4E4E7] bg-white text-[#0F0F10] flex flex-col justify-between shadow-sm">
                  <div>
                    <div style={{ backgroundColor: accentColor }} className="p-5 text-white flex flex-col items-center text-center gap-2.5">
                      {item.icon ? (
                        <button
                          type="button"
                          disabled={previewMode}
                          title={previewMode ? undefined : 'Click to replace or delete icon'}
                          onClick={() =>
                            openIconEditor(item.icon, (nextIcon) => {
                              const next = [...d.items];
                              next[idx] = { ...next[idx], icon: nextIcon };
                              setField('items', next);
                            })
                          }
                          className="w-11 h-11 rounded-full bg-white text-[#0F0F10] inline-flex items-center justify-center shadow hover:scale-105 transition-transform disabled:cursor-default"
                        >
                          <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                        </button>
                      ) : (
                        !previewMode && (
                          <button
                            type="button"
                            onClick={() =>
                              openIconEditor('', (nextIcon) => {
                                const next = [...d.items];
                                next[idx] = { ...next[idx], icon: nextIcon };
                                setField('items', next);
                              })
                            }
                            className="px-2 py-0.5 rounded border border-dashed border-white/50 text-[10px] font-mono text-white/80"
                          >
                            + Icon
                          </button>
                        )
                      )}
                      <EditableText
                        as="h3"
                        value={item.title}
                        onChange={(v) => {
                          const next = [...d.items];
                          next[idx] = { ...next[idx], title: v };
                          setField('items', next);
                        }}
                        previewMode={previewMode}
                        className="font-headline text-title-md font-bold text-white"
                      />
                    </div>
                    <div className="p-5 text-center">
                      <EditableText
                        as="p"
                        value={item.desc}
                        onChange={(v) => {
                          const next = [...d.items];
                          next[idx] = { ...next[idx], desc: v };
                          setField('items', next);
                        }}
                        previewMode={previewMode}
                        className="font-body text-body-sm text-[#52525B]"
                      />
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex flex-col items-center gap-1">
                    <a
                      href={item.href || '#contact'}
                      onClick={(e) => {
                        if (!previewMode) e.preventDefault();
                        else if (item.href?.endsWith('.html') && onNavigatePage) {
                          e.preventDefault();
                          onNavigatePage(item.href);
                        }
                      }}
                      style={{ backgroundColor: accentColor }}
                      className="px-4 py-1.5 rounded text-white font-body text-label-sm hover:opacity-90"
                    >
                      <EditableText
                        as="span"
                        value={item.cta || 'More Details'}
                        onChange={(v) => {
                          const next = [...d.items];
                          next[idx] = { ...next[idx], cta: v };
                          setField('items', next);
                        }}
                        previewMode={previewMode}
                      />
                    </a>
                    {!previewMode && (
                      <button
                        type="button"
                        onClick={() => onSelect(block.id)}
                        className="font-mono text-[10px] text-[#71717A] hover:text-[#EA580C]"
                      >
                        → {item.href || '#contact'}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        );

      case 'gal-case-studies':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className="flex flex-col gap-1">
              <EditableText
                as="span"
                value={d.eyebrow || ''}
                onChange={(v) => setField('eyebrow', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm uppercase tracking-wider"
                style={{ color: accentColor }}
              />
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-[30px] font-bold text-white" />
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg`}>
              {(d.items || []).map((item: any, idx: number) => (
                <article key={idx} className="rounded-xl border border-white/10 bg-white/[0.04] p-6 flex flex-col justify-between gap-4 hover:border-white/25 transition-colors">
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <EditableText
                        as="span"
                        value={item.tag || ''}
                        onChange={(v) => {
                          const next = [...d.items];
                          next[idx] = { ...next[idx], tag: v };
                          setField('items', next);
                        }}
                        previewMode={previewMode}
                        className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/10"
                        style={{ color: accentColor }}
                      />
                      {item.icon && (
                        <button
                          type="button"
                          disabled={previewMode}
                          title={previewMode ? undefined : 'Click to replace or delete icon'}
                          onClick={() =>
                            openIconEditor(item.icon, (nextIcon) => {
                              const next = [...d.items];
                              next[idx] = { ...next[idx], icon: nextIcon };
                              setField('items', next);
                            })
                          }
                          className="text-white/80 hover:text-white disabled:cursor-default"
                        >
                          <span className="material-symbols-outlined text-[22px]" style={{ color: accentColor }}>{item.icon}</span>
                        </button>
                      )}
                    </div>
                    <EditableText
                      as="h3"
                      value={item.title}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], title: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-headline-md font-bold text-white"
                    />
                    <EditableText
                      as="p"
                      value={item.desc}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], desc: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-body text-body-sm text-white/70"
                    />
                  </div>
                  <EditableText
                    as="div"
                    value={item.metric || ''}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], metric: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="pt-3 border-t border-white/10 font-mono text-title-md font-bold"
                    style={{ color: accentColor }}
                  />
                </article>
              ))}
            </div>
          </div>
        );

      case 'num-kpi-dark':
        return (
          <div className={`px-gutter-xl grid grid-cols-2 ${isCompact ? '' : 'md:grid-cols-4'} gap-gutter-md ${maxWidthClass}`}>
            {(d.stats || []).map((s: any, idx: number) => (
              <div key={idx} className="rounded-lg border border-white/10 bg-white/[0.05] p-6 flex flex-col items-center text-center gap-2">
                {s.icon && (
                  <button
                    type="button"
                    disabled={previewMode}
                    title={previewMode ? undefined : 'Click to replace or delete icon'}
                    onClick={() =>
                      openIconEditor(s.icon, (nextIcon) => {
                        const next = [...d.stats];
                        next[idx] = { ...next[idx], icon: nextIcon };
                        setField('stats', next);
                      })
                    }
                    className="mb-1 hover:scale-110 transition-transform disabled:cursor-default"
                  >
                    <span className="material-symbols-outlined text-[24px]" style={{ color: accentColor }}>{s.icon}</span>
                  </button>
                )}
                <EditableText as="span" value={s.value} onChange={(v) => { const next = [...d.stats]; next[idx] = { ...next[idx], value: v }; setField('stats', next); }} previewMode={previewMode} className="font-headline text-[34px] font-bold leading-none text-white tabular-nums" />
                <EditableText as="span" value={s.label} onChange={(v) => { const next = [...d.stats]; next[idx] = { ...next[idx], label: v }; setField('stats', next); }} previewMode={previewMode} className="font-body text-body-sm text-white/75" />
              </div>
            ))}
          </div>
        );

      case 'feat-3col':
      case 'feat-grid6':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <div className="flex flex-col gap-gutter-xs">
              <EditableText
                as="h2"
                value={d.heading}
                onChange={(v) => setField('heading', v)}
                previewMode={previewMode}
                className="font-headline text-headline-lg"
              />
              <EditableText
                as="p"
                value={d.subheading}
                onChange={(v) => setField('subheading', v)}
                previewMode={previewMode}
                className="font-body text-body-md opacity-80 max-w-prose"
              />
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg items-stretch`}>
              {(d.items || []).map((item: any, idx: number) => (
                <article
                  key={idx}
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col gap-gutter-sm h-full"
                >
                  {item.icon ? (
                    <button
                      type="button"
                      disabled={previewMode}
                      title={previewMode ? undefined : 'Click to replace or delete icon'}
                      onClick={() =>
                        openIconEditor(item.icon, (nextIcon) => {
                          const next = [...d.items];
                          next[idx] = { ...next[idx], icon: nextIcon };
                          setField('items', next);
                        })
                      }
                      className="self-start p-1 rounded hover:bg-light-secondary-container transition-colors disabled:cursor-default"
                    >
                      <span className="material-symbols-outlined text-[24px]" style={{ color: accentColor }} aria-hidden="true">
                        {item.icon}
                      </span>
                    </button>
                  ) : (
                    !previewMode && (
                      <button
                        type="button"
                        onClick={() =>
                          openIconEditor('', (nextIcon) => {
                            const next = [...d.items];
                            next[idx] = { ...next[idx], icon: nextIcon };
                            setField('items', next);
                          })
                        }
                        className="self-start px-2 py-0.5 rounded border border-dashed border-light-outline-variant text-[10px] font-mono text-light-on-surface-variant hover:border-light-primary hover:text-light-primary"
                      >
                        + Icon
                      </button>
                    )
                  )}
                  <EditableText
                    as="h3"
                    value={item.title}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], title: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-title-md"
                  />
                  <EditableText
                    as="p"
                    value={item.desc}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], desc: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-md text-light-on-surface-variant"
                  />
                </article>
              ))}
            </div>
          </div>
        );

      case 'feat-split':
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-12'} gap-gutter-xl items-center ${maxWidthClass}`}>
            <div className={`${isCompact ? '' : 'md:col-span-6'} ${flipped ? 'md:order-2' : ''}`}>
              <button
                type="button"
                disabled={previewMode}
                onClick={() => onOpenMedia(block.id, 'image', d.image)}
                style={{ borderRadius: `${imgRadius}px` }}
                className="block w-full overflow-hidden border border-light-outline-variant"
              >
                <img
                  src={d.image.src}
                  alt={d.image.alt}
                  title={d.image.title}
                  style={{ height: `${imgHeight}px` }}
                  className="w-full object-cover"
                />
              </button>
            </div>
            <div className={`${isCompact ? '' : 'md:col-span-6'} flex flex-col gap-gutter-md`}>
              <EditableText
                as="h2"
                value={d.heading}
                onChange={(v) => setField('heading', v)}
                previewMode={previewMode}
                className="font-headline text-headline-lg"
              />
              <EditableText
                as="p"
                value={d.desc}
                onChange={(v) => setField('desc', v)}
                previewMode={previewMode}
                className="font-body text-body-md opacity-80"
              />
              <ul className="flex flex-col gap-gutter-xs">
                {(d.bullets || []).map((b: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-gutter-sm font-body text-body-md">
                    <span className="material-symbols-outlined text-[18px] mt-0.5" style={{ color: accentColor }}>
                      check_circle
                    </span>
                    <EditableText
                      as="span"
                      value={b}
                      onChange={(v) => {
                        const next = [...d.bullets];
                        next[idx] = v;
                        setField('bullets', next);
                      }}
                      previewMode={previewMode}
                    />
                  </li>
                ))}
              </ul>
              {renderButtonsRow(d.buttons, 'justify-start')}
            </div>
          </div>
        );

      case 'gal-2up':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <div className="flex items-baseline justify-between gap-gutter-md">
              <EditableText
                as="h2"
                value={d.heading}
                onChange={(v) => setField('heading', v)}
                previewMode={previewMode}
                className="font-headline text-headline-lg"
              />
              <EditableText
                as="span"
                value={d.years || ''}
                onChange={(v) => setField('years', v)}
                previewMode={previewMode}
                className="font-mono text-mono-sm opacity-75"
              />
            </div>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-2'} gap-gutter-lg`}>
              {(d.items || []).map((item: any, idx: number) => (
                <figure
                  key={idx}
                  style={{ borderRadius: `${imgRadius}px` }}
                  className="border border-light-outline-variant overflow-hidden bg-light-surface-container-low text-light-on-surface"
                >
                  <button
                    type="button"
                    disabled={previewMode}
                    onClick={() => onOpenMedia(block.id, `items.${idx}.image`, item.image)}
                    className="block w-full text-left disabled:cursor-default"
                  >
                    <img
                      src={item.image.src}
                      alt={item.image.alt}
                      title={item.image.title}
                      style={{ height: `${imgHeight}px` }}
                      className="w-full object-cover"
                    />
                  </button>
                  <figcaption className="p-gutter-md flex items-center justify-between gap-gutter-sm">
                    <EditableText
                      as="span"
                      value={item.title}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], title: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-title-md"
                    />
                    <EditableText
                      as="span"
                      value={item.meta || ''}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], meta: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-mono text-mono-sm text-light-on-surface-variant"
                    />
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        );

      case 'ppl-pricing':
        return (
          <div id="team" className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'lg:grid-cols-12'} gap-gutter-lg items-stretch ${maxWidthClass}`}>
            <article className={`${isCompact ? '' : 'lg:col-span-4'} rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col gap-gutter-md`}>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  disabled={previewMode}
                  onClick={() => onOpenMedia(block.id, 'person.image', d.person.image)}
                  className="shrink-0 rounded overflow-hidden border border-light-outline-variant disabled:cursor-default"
                >
                  <img src={d.person.image.src} alt={d.person.image.alt} className="w-14 h-14 object-cover" />
                </button>
                <div className="min-w-0 flex-1">
                  <EditableText
                    as="h3"
                    value={d.person.name}
                    onChange={(v) => setField('person', { ...d.person, name: v })}
                    previewMode={previewMode}
                    className="font-headline text-title-md"
                  />
                  <EditableText
                    as="p"
                    value={d.person.role}
                    onChange={(v) => setField('person', { ...d.person, role: v })}
                    previewMode={previewMode}
                    className="font-body text-body-sm text-light-on-surface-variant"
                  />
                </div>
              </div>
              <EditableText
                as="p"
                value={d.person.bio}
                onChange={(v) => setField('person', { ...d.person, bio: v })}
                previewMode={previewMode}
                className="font-body text-body-md text-light-on-surface-variant"
              />
            </article>

            {(d.tiers || []).map((tier: any, idx: number) => (
              <article
                key={idx}
                className={`${isCompact ? '' : 'lg:col-span-4'} rounded border ${
                  tier.featured ? 'border-light-primary' : 'border-light-outline-variant'
                } bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col justify-between gap-gutter-md`}
              >
                <div className="flex flex-col gap-gutter-xs">
                  <EditableText
                    as="span"
                    value={tier.tag || ''}
                    onChange={(v) => {
                      const next = [...d.tiers];
                      next[idx] = { ...next[idx], tag: v };
                      setField('tiers', next);
                    }}
                    previewMode={previewMode}
                    className="font-mono text-mono-sm"
                    style={{ color: tier.featured ? accentColor : undefined }}
                  />
                  <EditableText
                    as="h3"
                    value={tier.name}
                    onChange={(v) => {
                      const next = [...d.tiers];
                      next[idx] = { ...next[idx], name: v };
                      setField('tiers', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-headline-md"
                  />
                  <EditableText
                    as="p"
                    value={tier.price}
                    onChange={(v) => {
                      const next = [...d.tiers];
                      next[idx] = { ...next[idx], price: v };
                      setField('tiers', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-headline-lg tabular-nums"
                    style={{ color: accentColor }}
                  />
                  <EditableText
                    as="p"
                    value={tier.desc}
                    onChange={(v) => {
                      const next = [...d.tiers];
                      next[idx] = { ...next[idx], desc: v };
                      setField('tiers', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-sm text-light-on-surface-variant"
                  />
                </div>
                <a
                  href="#contact"
                  onClick={(e) => !previewMode && e.preventDefault()}
                  style={tier.featured ? { backgroundColor: accentColor, color: '#FFFFFF' } : undefined}
                  className={
                    tier.featured
                      ? 'inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded font-body text-label-md hover:opacity-90'
                      : 'inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-label-md hover:border-light-primary'
                  }
                >
                  <EditableText
                    as="span"
                    value={tier.cta}
                    onChange={(v) => {
                      const next = [...d.tiers];
                      next[idx] = { ...next[idx], cta: v };
                      setField('tiers', next);
                    }}
                    previewMode={previewMode}
                  />
                </a>
              </article>
            ))}
          </div>
        );

      case 'ppl-cards':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <EditableText
              as="h2"
              value={d.heading}
              onChange={(v) => setField('heading', v)}
              previewMode={previewMode}
              className="font-headline text-headline-lg"
            />
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg`}>
              {(d.members || []).map((m: any, idx: number) => (
                <article
                  key={idx}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <button
                      type="button"
                      disabled={previewMode}
                      onClick={() => onOpenMedia(block.id, `members.${idx}.image`, m.image)}
                      className="shrink-0 rounded overflow-hidden border border-light-outline-variant"
                    >
                      <img src={m.image.src} alt={m.image.alt} className="w-12 h-12 object-cover" />
                    </button>
                    <div>
                      <EditableText as="h3" value={m.name} onChange={(v) => { const next = [...d.members]; next[idx] = { ...next[idx], name: v }; setField('members', next); }} previewMode={previewMode} className="font-headline text-title-md" />
                      <EditableText as="p" value={m.role} onChange={(v) => { const next = [...d.members]; next[idx] = { ...next[idx], role: v }; setField('members', next); }} previewMode={previewMode} className="font-body text-body-sm text-light-on-surface-variant" />
                    </div>
                  </div>
                  <EditableText as="p" value={m.bio} onChange={(v) => { const next = [...d.members]; next[idx] = { ...next[idx], bio: v }; setField('members', next); }} previewMode={previewMode} className="font-body text-body-md text-light-on-surface-variant" />
                </article>
              ))}
            </div>
          </div>
        );

      case 'prc-tiers':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <EditableText
              as="h2"
              value={d.heading}
              onChange={(v) => setField('heading', v)}
              previewMode={previewMode}
              className="font-headline text-headline-lg"
            />
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-2'} gap-gutter-lg`}>
              {(d.tiers || []).map((tier: any, idx: number) => (
                <article
                  key={idx}
                  className={`rounded border ${
                    tier.featured ? 'border-light-primary' : 'border-light-outline-variant'
                  } bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col justify-between gap-gutter-md`}
                >
                  <div className="flex flex-col gap-gutter-xs">
                    <EditableText
                      as="span"
                      value={tier.tag}
                      onChange={(v) => {
                        const next = [...d.tiers];
                        next[idx] = { ...next[idx], tag: v };
                        setField('tiers', next);
                      }}
                      previewMode={previewMode}
                      className="font-mono text-mono-sm"
                      style={{ color: accentColor }}
                    />
                    <EditableText
                      as="h3"
                      value={tier.name}
                      onChange={(v) => {
                        const next = [...d.tiers];
                        next[idx] = { ...next[idx], name: v };
                        setField('tiers', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-headline-md"
                    />
                    <EditableText
                      as="p"
                      value={tier.price}
                      onChange={(v) => {
                        const next = [...d.tiers];
                        next[idx] = { ...next[idx], price: v };
                        setField('tiers', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-headline-lg tabular-nums"
                      style={{ color: accentColor }}
                    />
                    <EditableText
                      as="p"
                      value={tier.desc}
                      onChange={(v) => {
                        const next = [...d.tiers];
                        next[idx] = { ...next[idx], desc: v };
                        setField('tiers', next);
                      }}
                      previewMode={previewMode}
                      className="font-body text-body-sm text-light-on-surface-variant"
                    />
                  </div>
                  <a
                    href="#contact"
                    onClick={(e) => !previewMode && e.preventDefault()}
                    style={tier.featured ? { backgroundColor: accentColor, color: '#FFFFFF' } : undefined}
                    className={
                      tier.featured
                        ? 'inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded font-body text-label-md hover:opacity-90'
                        : 'inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-label-md hover:border-light-primary'
                    }
                  >
                    <EditableText
                      as="span"
                      value={tier.cta}
                      onChange={(v) => {
                        const next = [...d.tiers];
                        next[idx] = { ...next[idx], cta: v };
                        setField('tiers', next);
                      }}
                      previewMode={previewMode}
                    />
                  </a>
                </article>
              ))}
            </div>
          </div>
        );

      case 'frm-contact':
        return (
          <div className={`px-gutter-xl ${maxWidthClass}`}>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-12'} gap-gutter-xl items-start`}>
              <div className={`${isCompact ? '' : 'md:col-span-5'} ${flipped ? 'md:order-2' : ''} flex flex-col gap-gutter-sm`}>
                <EditableText
                  as="h2"
                  value={d.heading}
                  onChange={(v) => setField('heading', v)}
                  previewMode={previewMode}
                  className="font-headline text-headline-lg"
                />
                <EditableText
                  as="p"
                  value={d.desc}
                  onChange={(v) => setField('desc', v)}
                  previewMode={previewMode}
                  className="font-body text-body-md opacity-80"
                />
                <div className="pt-gutter-sm flex flex-col gap-gutter-xs font-mono text-mono-sm opacity-85">
                  <EditableText
                    as="span"
                    value={d.address || '418 NW 11th Ave, Portland, OR'}
                    onChange={(v) => setField('address', v)}
                    previewMode={previewMode}
                  />
                  <EditableText
                    as="span"
                    value={d.recipientEmail || d.email || 'hello@mystudio.com'}
                    onChange={(v) => {
                      onUpdateData(block.id, (prev) => ({ ...prev, email: v, recipientEmail: v }));
                    }}
                    previewMode={previewMode}
                  />
                </div>
              </div>
              <form
                className={`${isCompact ? '' : 'md:col-span-7'} grid grid-cols-1 sm:grid-cols-2 gap-gutter-md`}
                onSubmit={(e) => e.preventDefault()}
              >
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md">Name</span>
                  <input
                    type="text"
                    placeholder="Your full name"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md">Email</span>
                  <input
                    type="email"
                    placeholder="you@domain.com"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>
                <label className="sm:col-span-2 flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md">Project Notes</span>
                  <textarea
                    rows={2}
                    placeholder="Site location, scope, and preferred timeline"
                    className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                </label>
                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm">
                  {d.showWhatsApp !== false ? (
                    <a
                      href={`https://wa.me/${String(d.whatsappPhone || '15035550194').replace(/[^0-9]/g, '')}?text=${encodeURIComponent('Hi! I would like to discuss a project.')}`}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => {
                        if (!previewMode) {
                          e.preventDefault();
                          onSelect(block.id);
                        }
                      }}
                      className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-[#25D366] text-white font-body text-label-md hover:opacity-90"
                    >
                      <span className="material-symbols-outlined text-[16px]">chat</span>
                      <span>WhatsApp Us</span>
                    </a>
                  ) : (
                    <span />
                  )}
                  <div className="flex items-center gap-gutter-sm">
                    {!previewMode && (
                      <button
                        type="button"
                        onClick={() => onSelect(block.id)}
                        className="font-mono text-[11px] text-light-primary hover:underline"
                      >
                        To: {d.recipientEmail || d.email}
                      </button>
                    )}
                    <button
                      type="submit"
                      style={{ backgroundColor: accentColor, color: '#FFFFFF' }}
                      className="px-gutter-lg py-gutter-sm rounded font-body text-label-lg hover:opacity-90"
                    >
                      {d.submitLabel}
                    </button>
                  </div>
                </div>
              </form>
            </div>
            {d.copyright && (
              <footer className="mt-gutter-xl pt-gutter-lg border-t border-current/15 flex flex-wrap items-center justify-between gap-gutter-md font-body text-body-sm opacity-75">
                <EditableText as="span" value={d.copyright} onChange={(v) => setField('copyright', v)} previewMode={previewMode} />
                <EditableText as="span" value={d.footerLinks || 'Privacy · Terms'} onChange={(v) => setField('footerLinks', v)} previewMode={previewMode} />
              </footer>
            )}
          </div>
        );

      case 'frm-booking':
        return (
          <div className={`px-gutter-xl max-w-3xl mx-auto flex flex-col gap-gutter-lg`}>
            <div className="text-center flex flex-col gap-gutter-xs">
              <span className="font-mono text-mono-sm" style={{ color: accentColor }}>{d.eyebrow}</span>
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
              <EditableText as="p" value={d.desc} onChange={(v) => setField('desc', v)} previewMode={previewMode} className="font-body text-body-md opacity-80" />
            </div>
            <form className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-xl grid grid-cols-1 sm:grid-cols-2 gap-gutter-md shadow-sm" onSubmit={(e) => e.preventDefault()}>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md">Full Name</span>
                <input type="text" placeholder="Your name" className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md">Email</span>
                <input type="email" placeholder="you@domain.com" className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md">Service</span>
                <select className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md bg-white">
                  {(d.services || ['Discovery Call', 'Consultation']).map((s: string, i: number) => (
                    <option key={i}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-body text-label-md">Preferred Date</span>
                <input type="date" className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              </label>
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-gutter-sm pt-1">
                {d.showWhatsApp !== false ? (
                  <a href={`https://wa.me/${String(d.whatsappPhone || '15035550194').replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" onClick={(e) => !previewMode && (e.preventDefault(), onSelect(block.id))} className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#25D366] text-white font-body text-label-md">
                    <span className="material-symbols-outlined text-[16px]">chat</span>
                    Book via WhatsApp
                  </a>
                ) : <span />}
                <button type="submit" style={{ backgroundColor: accentColor, color: '#FFFFFF' }} className="px-6 py-2 rounded font-body text-label-lg hover:opacity-90">
                  {d.submitLabel || 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        );

      case 'frm-quote':
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-12'} gap-gutter-xl items-start ${maxWidthClass}`}>
            <div className={`${isCompact ? '' : 'md:col-span-5'} flex flex-col gap-gutter-sm`}>
              <span className="font-mono text-mono-sm" style={{ color: accentColor }}>{d.eyebrow}</span>
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
              <EditableText as="p" value={d.desc} onChange={(v) => setField('desc', v)} previewMode={previewMode} className="font-body text-body-md opacity-80" />
              {!previewMode && (
                <button type="button" onClick={() => onSelect(block.id)} className="self-start font-mono text-[11px] text-light-primary hover:underline">
                  Inbox: {d.recipientEmail || 'quotes@mystudio.com'}
                </button>
              )}
            </div>
            <form className={`${isCompact ? '' : 'md:col-span-7'} rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg grid grid-cols-1 sm:grid-cols-2 gap-gutter-md`} onSubmit={(e) => e.preventDefault()}>
              <input type="text" placeholder="Your name" className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              <input type="email" placeholder="Work email" className="rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              <select className="sm:col-span-2 rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md bg-white">
                <option value="">Select estimated budget...</option>
                {(d.budgets || ['$2,500 – $5,000', '$5,000 – $15,000', '$15,000+']).map((b: string, i: number) => (
                  <option key={i}>{b}</option>
                ))}
              </select>
              <textarea rows={2} placeholder="Brief project scope & deadline" className="sm:col-span-2 rounded border border-light-outline-variant px-gutter-md py-2 font-body text-body-md" />
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-2">
                {d.showWhatsApp !== false ? (
                  <a href={`https://wa.me/${String(d.whatsappPhone || '15035550194').replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" onClick={(e) => !previewMode && (e.preventDefault(), onSelect(block.id))} className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#25D366] text-white font-body text-label-md">
                    <span className="material-symbols-outlined text-[16px]">chat</span> WhatsApp
                  </a>
                ) : <span />}
                <button type="submit" style={{ backgroundColor: accentColor, color: '#FFFFFF' }} className="px-6 py-2 rounded font-body text-label-lg hover:opacity-90">
                  {d.submitLabel || 'Request Quote'}
                </button>
              </div>
            </form>
          </div>
        );

      case 'frm-newsletter':
        return (
          <div className={`px-gutter-xl flex flex-col md:flex-row items-center justify-between gap-gutter-lg ${maxWidthClass}`}>
            <div className="flex flex-col gap-1 max-w-lg">
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-md" />
              <EditableText as="p" value={d.desc} onChange={(v) => setField('desc', v)} previewMode={previewMode} className="font-body text-body-sm opacity-85" />
            </div>
            <form className="flex flex-col sm:flex-row gap-2 w-full md:w-auto" onSubmit={(e) => e.preventDefault()}>
              <input type="email" placeholder="you@domain.com" className="rounded border border-white/30 bg-white/95 text-light-on-surface px-4 py-2 font-body text-body-md min-w-[220px]" />
              <button type="submit" style={{ backgroundColor: accentColor, color: '#181C1E' }} className="px-5 py-2 rounded font-body text-label-lg font-semibold hover:opacity-90 shrink-0">
                {d.submitLabel || 'Subscribe Free'}
              </button>
            </form>
          </div>
        );

      case 'cnt-map':
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-2'} gap-gutter-lg items-center ${maxWidthClass}`}>
            <div className="flex flex-col gap-gutter-sm">
              <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
              <EditableText as="p" value={d.address} onChange={(v) => setField('address', v)} previewMode={previewMode} className="font-body text-body-md opacity-80" />
              <EditableText as="p" value={d.hours} onChange={(v) => setField('hours', v)} previewMode={previewMode} className="font-mono text-mono-sm" />
              <div className="flex flex-wrap gap-2 font-mono text-mono-sm" style={{ color: accentColor }}>
                <EditableText as="span" value={d.email} onChange={(v) => setField('email', v)} previewMode={previewMode} />
                <span>·</span>
                <EditableText as="span" value={d.phone} onChange={(v) => setField('phone', v)} previewMode={previewMode} />
              </div>
            </div>
            <div className="h-44 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface-variant flex flex-col items-center justify-center gap-gutter-xs">
              <span className="material-symbols-outlined text-[28px]" style={{ color: accentColor }}>location_on</span>
              <span className="font-mono text-mono-sm">Offline Map Coordinate Frame</span>
            </div>
          </div>
        );

      case 'art-quote':
        return (
          <div className={`px-gutter-xl max-w-3xl mx-auto flex flex-col gap-gutter-md`}>
            <EditableText as="span" value={d.eyebrow || ''} onChange={(v) => setField('eyebrow', v)} previewMode={previewMode} className="font-mono text-mono-sm" style={{ color: accentColor }} />
            <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
            <EditableText as="p" value={d.body} onChange={(v) => setField('body', v)} previewMode={previewMode} className="font-body text-body-lg opacity-80" />
            <blockquote className="border-l-2 pl-gutter-lg py-gutter-xs flex flex-col gap-gutter-xs" style={{ borderColor: accentColor }}>
              <EditableText as="p" value={d.quote} onChange={(v) => setField('quote', v)} previewMode={previewMode} className="font-headline text-headline-md" />
              <EditableText as="span" value={d.author || ''} onChange={(v) => setField('author', v)} previewMode={previewMode} className="font-mono text-mono-sm opacity-75" />
            </blockquote>
          </div>
        );

      case 'img-frame':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-sm ${maxWidthClass}`}>
            <button
              type="button"
              disabled={previewMode}
              onClick={() => onOpenMedia(block.id, 'image', d.image)}
              style={{ borderRadius: `${imgRadius}px` }}
              className="block w-full overflow-hidden border border-light-outline-variant"
            >
              <img src={d.image.src} alt={d.image.alt} style={{ height: `${imgHeight}px` }} className="w-full object-cover" />
            </button>
            <div className="flex items-center justify-between gap-gutter-md">
              <EditableText as="p" value={d.caption} onChange={(v) => setField('caption', v)} previewMode={previewMode} className="font-body text-body-sm opacity-80" />
              <EditableText as="span" value={d.meta || ''} onChange={(v) => setField('meta', v)} previewMode={previewMode} className="font-mono text-mono-sm opacity-75 shrink-0" />
            </div>
          </div>
        );

      case 'soc-links':
        return (
          <div className={`px-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md ${maxWidthClass}`}>
            <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-title-md" />
            <div className="flex flex-wrap items-center gap-gutter-sm">
              {(d.channels || []).map((ch: string, idx: number) => (
                <EditableText
                  key={idx}
                  as="span"
                  value={ch}
                  onChange={(v) => {
                    const next = [...d.channels];
                    next[idx] = v;
                    setField('channels', next);
                  }}
                  previewMode={previewMode}
                  className="px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-body text-label-md"
                />
              ))}
            </div>
          </div>
        );

      case 'nws-list':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-lg ${maxWidthClass}`}>
            <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg`}>
              {(d.posts || []).map((post: any, idx: number) => (
                <article key={idx} className="rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface p-gutter-lg flex flex-col gap-gutter-xs">
                  <EditableText
                    as="span"
                    value={post.date}
                    onChange={(v) => {
                      const next = [...d.posts];
                      next[idx] = { ...next[idx], date: v };
                      setField('posts', next);
                    }}
                    previewMode={previewMode}
                    className="font-mono text-mono-sm"
                    style={{ color: accentColor }}
                  />
                  <EditableText
                    as="h3"
                    value={post.title}
                    onChange={(v) => {
                      const next = [...d.posts];
                      next[idx] = { ...next[idx], title: v };
                      setField('posts', next);
                    }}
                    previewMode={previewMode}
                    className="font-headline text-title-md"
                  />
                  <EditableText
                    as="p"
                    value={post.summary}
                    onChange={(v) => {
                      const next = [...d.posts];
                      next[idx] = { ...next[idx], summary: v };
                      setField('posts', next);
                    }}
                    previewMode={previewMode}
                    className="font-body text-body-sm text-light-on-surface-variant"
                  />
                </article>
              ))}
            </div>
          </div>
        );

      case 'lst-faq':
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-md ${maxWidthClass}`}>
            <EditableText as="h2" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-lg" />
            <div className="flex flex-col divide-y divide-current/15 border-t border-b border-current/15">
              {(d.items || []).map((item: any, idx: number) => (
                <div key={idx} className="py-gutter-md flex items-start gap-gutter-lg">
                  <EditableText
                    as="span"
                    value={item.step}
                    onChange={(v) => {
                      const next = [...d.items];
                      next[idx] = { ...next[idx], step: v };
                      setField('items', next);
                    }}
                    previewMode={previewMode}
                    className="font-mono text-mono-sm pt-0.5"
                    style={{ color: accentColor }}
                  />
                  <div className="flex flex-col gap-gutter-xs flex-1">
                    <EditableText
                      as="h3"
                      value={item.title}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], title: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-title-md"
                    />
                    <EditableText
                      as="p"
                      value={item.desc}
                      onChange={(v) => {
                        const next = [...d.items];
                        next[idx] = { ...next[idx], desc: v };
                        setField('items', next);
                      }}
                      previewMode={previewMode}
                      className="font-body text-body-md opacity-80"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'num-stats':
        return (
          <div className={`px-gutter-xl grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-3'} gap-gutter-lg ${maxWidthClass}`}>
            {(d.stats || []).map((s: any, idx: number) => (
              <div key={idx} className="rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface p-gutter-lg flex flex-col gap-gutter-xs">
                <EditableText
                  as="span"
                  value={s.value}
                  onChange={(v) => {
                    const next = [...d.stats];
                    next[idx] = { ...next[idx], value: v };
                    setField('stats', next);
                  }}
                  previewMode={previewMode}
                  className="font-headline text-display-lg-mobile tabular-nums"
                  style={{ color: accentColor }}
                />
                <EditableText
                  as="span"
                  value={s.label}
                  onChange={(v) => {
                    const next = [...d.stats];
                    next[idx] = { ...next[idx], label: v };
                    setField('stats', next);
                  }}
                  previewMode={previewMode}
                  className="font-body text-body-md text-light-on-surface-variant"
                />
              </div>
            ))}
          </div>
        );

      case 'ftr-dark':
        return (
          <footer className={`px-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md font-body text-body-sm ${maxWidthClass}`}>
            {renderBrandLogo(false)}
            <EditableText as="span" value={d.copyright} onChange={(v) => setField('copyright', v)} previewMode={previewMode} className="opacity-80" />
            <div className="flex flex-wrap items-center gap-3 opacity-85">
              {(d.links || []).map((lnk: string, idx: number) => (
                <EditableText
                  key={idx}
                  as="span"
                  value={lnk}
                  onChange={(v) => {
                    const next = [...(d.links || [])];
                    next[idx] = v;
                    setField('links', next);
                  }}
                  previewMode={previewMode}
                />
              ))}
            </div>
          </footer>
        );

      case 'ftr-columns':
        return (
          <footer className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-12'} gap-gutter-xl`}>
              <div className={`${isCompact ? '' : 'md:col-span-4'} flex flex-col gap-gutter-sm`}>
                {renderBrandLogo(false)}
                <EditableText as="p" value={d.tagline} onChange={(v) => setField('tagline', v)} previewMode={previewMode} className="font-body text-body-sm opacity-75 max-w-xs" />
              </div>
              <div className={`${isCompact ? '' : 'md:col-span-8'} grid grid-cols-2 sm:grid-cols-3 gap-gutter-lg`}>
                {(d.columns || []).map((col: any, idx: number) => (
                  <div key={idx} className="flex flex-col gap-gutter-xs">
                    <EditableText
                      as="span"
                      value={col.title}
                      onChange={(v) => {
                        const next = structuredClone(d.columns || []);
                        next[idx].title = v;
                        setField('columns', next);
                      }}
                      previewMode={previewMode}
                      className="font-headline text-label-md uppercase tracking-wider opacity-90"
                    />
                    <ul className="flex flex-col gap-1 font-body text-body-sm opacity-75">
                      {(col.links || []).map((lnk: string, lidx: number) => (
                        <li key={lidx}>
                          <EditableText
                            as="span"
                            value={lnk}
                            onChange={(v) => {
                              const next = structuredClone(d.columns || []);
                              next[idx].links[lidx] = v;
                              setField('columns', next);
                            }}
                            previewMode={previewMode}
                            className="hover:underline"
                          />
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="pt-gutter-md border-t border-current/15 flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm opacity-70">
              <EditableText as="span" value={d.copyright} onChange={(v) => setField('copyright', v)} previewMode={previewMode} />
              <EditableText as="span" value={d.credit || 'Built with Beni Web Builder'} onChange={(v) => setField('credit', v)} previewMode={previewMode} />
            </div>
          </footer>
        );

      case 'ftr-newsletter':
        return (
          <footer className={`px-gutter-xl flex flex-col gap-gutter-xl ${maxWidthClass}`}>
            <div className={`grid grid-cols-1 ${isCompact ? '' : 'md:grid-cols-12'} gap-gutter-xl items-center`}>
              <div className={`${isCompact ? '' : 'md:col-span-6'} flex flex-col gap-gutter-sm`}>
                {renderBrandLogo(true)}
                <EditableText as="h3" value={d.heading} onChange={(v) => setField('heading', v)} previewMode={previewMode} className="font-headline text-headline-md" />
                <EditableText as="p" value={d.desc} onChange={(v) => setField('desc', v)} previewMode={previewMode} className="font-body text-body-sm opacity-75 max-w-md" />
              </div>
              <form className={`${isCompact ? '' : 'md:col-span-6'} flex flex-col sm:flex-row gap-gutter-sm`} onSubmit={(e) => e.preventDefault()}>
                <input
                  type="email"
                  placeholder={d.placeholder || 'you@domain.com'}
                  className="flex-1 rounded border border-white/25 bg-white/10 px-gutter-md py-gutter-sm font-body text-body-md text-white placeholder:text-white/60 focus:outline-none"
                />
                <button
                  type="submit"
                  style={{ backgroundColor: accentColor, color: '#00171B' }}
                  className="px-gutter-lg py-gutter-sm rounded font-body text-label-lg hover:opacity-90"
                >
                  {d.ctaLabel || 'Subscribe'}
                </button>
              </form>
            </div>
            <div className="pt-gutter-md border-t border-white/15 flex flex-wrap items-center justify-between gap-gutter-sm font-body text-body-sm opacity-70">
              <EditableText as="span" value={d.copyright} onChange={(v) => setField('copyright', v)} previewMode={previewMode} />
              <div className="flex flex-wrap items-center gap-3">
                {(d.links || []).map((lnk: string, idx: number) => (
                  <EditableText
                    key={idx}
                    as="span"
                    value={lnk}
                    onChange={(v) => {
                      const next = [...(d.links || [])];
                      next[idx] = v;
                      setField('links', next);
                    }}
                    previewMode={previewMode}
                  />
                ))}
              </div>
            </div>
          </footer>
        );

      case 'htm-raw':
      default:
        return (
          <div className={`px-gutter-xl flex flex-col gap-gutter-sm ${maxWidthClass}`}>
            <span className="font-mono text-mono-sm" style={{ color: accentColor }}>CUSTOM HTML BLOCK</span>
            {previewMode ? (
              <div dangerouslySetInnerHTML={{ __html: d.code || '' }} />
            ) : (
              <textarea
                rows={4}
                value={d.code || ''}
                onChange={(e) => setField('code', e.target.value)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            )}
          </div>
        );
    }
  };

  const hasBgPhoto = Boolean(st.bgImage);
  const overlayOp = Math.min(0.95, Math.max(0, (st.overlayOpacity ?? 0) / 100));

  return (
    <section
      id={block.anchorId}
      draggable={!previewMode && Boolean(onReorder)}
      onDragStart={(e) => {
        if (previewMode) return;
        e.dataTransfer.setData('text/beni-block-id', block.id);
      }}
      onDragOver={(e) => {
        if (previewMode) return;
        if (e.dataTransfer.types.includes('text/beni-block-id')) {
          e.preventDefault();
          setDragOverBlock(true);
        }
      }}
      onDragLeave={() => setDragOverBlock(false)}
      onDrop={(e) => {
        setDragOverBlock(false);
        const fromId = e.dataTransfer.getData('text/beni-block-id');
        if (fromId && fromId !== block.id && onReorder) {
          e.preventDefault();
          e.stopPropagation();
          onReorder(fromId, block.id);
        }
      }}
      style={sectionInlineStyle}
      className={`canvas-block relative group border-b border-light-outline-variant last:border-b-0 transition-colors duration-state-change overflow-hidden ${
        !previewMode && isSelected ? 'ring-2 ring-inset ring-brand-cyan' : ''
      } ${dragOverBlock ? 'border-t-4 border-t-[#EA580C]' : ''}`}
      data-block-id={block.id}
      data-block-type={block.category}
    >
      {hasBgPhoto && (
        <img
          src={st.bgImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}
      {(hasBgPhoto || overlayOp > 0) && overlayOp > 0 && (
        <div
          aria-hidden="true"
          style={{
            backgroundColor: st.overlayColor || '#0F0F10',
            opacity: overlayOp,
          }}
          className="absolute inset-0 pointer-events-none"
        />
      )}
      {toolbar}
      <div className="relative z-10">{renderContent()}</div>
      <IconPickerModal
        isOpen={iconPicker.open}
        currentIcon={iconPicker.current}
        onSelect={(iconName) => iconPicker.onApply(iconName)}
        onDelete={() => iconPicker.onApply('')}
        onClose={() => setIconPicker((s) => ({ ...s, open: false }))}
      />
    </section>
  );
};
