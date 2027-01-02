import React, { useRef } from 'react';
import { BlockButton, BlockInstance, BlockStyle, PageData } from '../types/studio';
import { COLOR_PRESETS, createButton, nextBlockId, WORKSPACE_IMAGES } from '../data/catalog';

interface BlockInspectorProps {
  block: BlockInstance;
  pages: PageData[];
  onUpdateStyle: (blockId: string, patch: Partial<BlockStyle>) => void;
  onUpdateData: (blockId: string, patch: (prev: Record<string, any>) => Record<string, any>) => void;
  onClose: () => void;
}

export const BlockInspector: React.FC<BlockInspectorProps> = ({
  block,
  pages,
  onUpdateStyle,
  onUpdateData,
  onClose,
}) => {
  const logoInputRef = useRef<HTMLInputElement>(null);
  const bgImgInputRef = useRef<HTMLInputElement>(null);
  const style = block.style || {};

  const handleBgImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateStyle(block.id, {
          bgImage: reader.result,
          overlayColor: style.overlayColor || '#0F0F10',
          overlayOpacity: style.overlayOpacity ?? 55,
          textColor: '#FFFFFF',
        });
      }
    };
    reader.readAsDataURL(file);
  };
  const d = block.data;

  const isMenuOrFooter = block.category === 'Menu' || block.category === 'Footer';
  const hasImage =
    Boolean(d.image) ||
    block.variant === 'gal-2up' ||
    block.variant === 'hdr-cover' ||
    block.variant === 'hdr-saas' ||
    block.variant === 'shop-grid' ||
    block.variant === 'shop-featured';
  const buttons: BlockButton[] = Array.isArray(d.buttons) ? d.buttons : [];
  const supportsButtons =
    block.category === 'Header' ||
    block.category === 'Menu' ||
    block.variant === 'cta-banner' ||
    block.variant === 'feat-split' ||
    buttons.length > 0;

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateData(block.id, (prev) => ({ ...prev, logoUrl: reader.result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddButton = () => {
    const nextBtn = createButton('New Button', '#contact', 'primary', 'md');
    onUpdateData(block.id, (prev) => ({
      ...prev,
      buttons: [...(Array.isArray(prev.buttons) ? prev.buttons : []), nextBtn],
    }));
  };

  const handleUpdateButton = (btnId: string, patch: Partial<BlockButton>) => {
    onUpdateData(block.id, (prev) => ({
      ...prev,
      buttons: (prev.buttons || []).map((b: BlockButton) =>
        b.id === btnId ? { ...b, ...patch } : b
      ),
    }));
  };

  const handleRemoveButton = (btnId: string) => {
    onUpdateData(block.id, (prev) => ({
      ...prev,
      buttons: (prev.buttons || []).filter((b: BlockButton) => b.id !== btnId),
    }));
  };

  return (
    <aside className="w-[340px] xl:w-[380px] max-w-full shrink-0 bg-light-surface-container-lowest border-l border-light-outline-variant flex flex-col z-20 overflow-hidden">
      {/* Header */}
      <div className="px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low flex items-center justify-between gap-gutter-sm">
        <div className="min-w-0">
          <span className="font-mono text-[11px] uppercase tracking-wider text-light-primary block">
            Block Inspector
          </span>
          <h2 className="font-headline text-title-md text-light-on-surface truncate">
            {block.label}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close inspector"
          className="inline-flex items-center justify-center w-7 h-7 rounded text-light-on-surface-variant hover:bg-light-surface-container"
        >
          <span className="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>

      {/* Scrollable Controls */}
      <div className="flex-1 overflow-y-auto p-gutter-lg flex flex-col gap-gutter-xl pb-20">
        {/* 0. E-Commerce Shop Product Manager */}
        {(block.variant === 'shop-grid' || block.variant === 'shop-featured') && (
          <section className="flex flex-col gap-gutter-sm pb-gutter-lg border-b border-light-outline-variant">
            <div className="flex items-center justify-between gap-2">
              <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
                E-Commerce Shop &amp; Products
              </span>
              {block.variant === 'shop-grid' && (
                <button
                  type="button"
                  onClick={() => {
                    const existing: any[] = d.products || [];
                    const sampleImg = WORKSPACE_IMAGES[existing.length % WORKSPACE_IMAGES.length];
                    const nextProd = {
                      id: nextBlockId('prod'),
                      name: `Product ${existing.length + 1}`,
                      price: '$49.00',
                      compareAtPrice: '',
                      badge: 'New',
                      category: 'General',
                      stock: 'In Stock',
                      desc: 'Describe your product here.',
                      image: { id: nextBlockId('pimg'), ...sampleImg },
                      buyLabel: 'Buy Now',
                      buyHref: d.defaultBuyHref || '#contact',
                    };
                    onUpdateData(block.id, (prev) => ({
                      ...prev,
                      products: [...(prev.products || []), nextProd],
                    }));
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-primary text-white font-body text-[11px] font-semibold hover:bg-light-primary-container"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  Add Product
                </button>
              )}
            </div>

            {block.variant === 'shop-grid' ? (
              <>
                <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                  <span className="font-body text-[11px] font-semibold text-light-on-surface">
                    Default &ldquo;Buy Now&rdquo; Destination
                  </span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={d.defaultBuyHref || '#contact'}
                      onChange={(e) => {
                        const val = e.target.value;
                        onUpdateData(block.id, (prev) => ({
                          ...prev,
                          defaultBuyHref: val,
                          products: (prev.products || []).map((p: any) => ({ ...p, buyHref: val })),
                        }));
                      }}
                      className="flex-1 rounded border border-light-outline-variant bg-white px-2 py-1 font-mono text-[11px]"
                    >
                      <option value="#contact">Contact Section (#contact)</option>
                      {pages.map((pg) => (
                        <option key={pg.id} value={pg.id}>
                          Page: {pg.name} ({pg.id})
                        </option>
                      ))}
                    </select>
                  </div>
                  <span className="font-body text-[10px] text-light-on-surface-variant">
                    Buy Now connects to Contact by default. You can also set a custom page, WhatsApp, or checkout URL per product below.
                  </span>
                </div>

                <div className="flex flex-col gap-2.5">
                  {(d.products || []).map((prod: any, idx: number) => (
                    <div
                      key={prod.id || idx}
                      className="rounded-lg border border-light-outline-variant bg-white p-2.5 flex flex-col gap-2"
                    >
                      <div className="flex items-center gap-2">
                        <img
                          src={prod.image?.src}
                          alt={prod.name}
                          className="w-11 h-11 rounded object-cover border border-light-outline-variant shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <input
                            type="text"
                            value={prod.name || ''}
                            onChange={(e) => {
                              const next = [...(d.products || [])];
                              next[idx] = { ...next[idx], name: e.target.value };
                              onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                            }}
                            placeholder="Product Name"
                            className="w-full rounded border border-light-outline-variant px-2 py-1 font-body text-label-sm"
                          />
                        </div>
                        {(d.products || []).length > 1 && (
                          <button
                            type="button"
                            title="Delete product"
                            onClick={() =>
                              onUpdateData(block.id, (prev) => ({
                                ...prev,
                                products: (prev.products || []).filter((_: any, i: number) => i !== idx),
                              }))
                            }
                            className="p-1 text-light-on-surface-variant hover:text-light-error"
                          >
                            <span className="material-symbols-outlined text-[16px]">delete</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-1.5">
                        <input
                          type="text"
                          value={prod.price || ''}
                          onChange={(e) => {
                            const next = [...(d.products || [])];
                            next[idx] = { ...next[idx], price: e.target.value };
                            onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                          }}
                          placeholder="Price (e.g. $49)"
                          className="rounded border border-light-outline-variant px-2 py-1 font-mono text-[11px]"
                        />
                        <input
                          type="text"
                          value={prod.category || ''}
                          onChange={(e) => {
                            const next = [...(d.products || [])];
                            next[idx] = { ...next[idx], category: e.target.value };
                            onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                          }}
                          placeholder="Category"
                          className="rounded border border-light-outline-variant px-2 py-1 font-body text-[11px]"
                        />
                      </div>

                      <label className="inline-flex items-center justify-center gap-1 px-2 py-1 rounded border border-dashed border-light-primary text-light-primary font-body text-[11px] cursor-pointer hover:bg-light-secondary-container/40">
                        <span className="material-symbols-outlined text-[14px]">upload</span>
                        Upload Product Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const reader = new FileReader();
                            reader.onload = () => {
                              if (typeof reader.result === 'string') {
                                const next = [...(d.products || [])];
                                next[idx] = {
                                  ...next[idx],
                                  image: {
                                    ...(next[idx].image || { id: nextBlockId('pimg'), alt: prod.name, title: prod.name }),
                                    src: reader.result,
                                  },
                                };
                                onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                              }
                            };
                            reader.readAsDataURL(file);
                          }}
                        />
                      </label>

                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[10px] text-light-on-surface-variant">
                          Buy Now Button Link (Page or Custom URL)
                        </span>
                        <div className="flex items-center gap-1">
                          <select
                            value={
                              pages.some((p) => p.id === prod.buyHref) || prod.buyHref === '#contact'
                                ? prod.buyHref
                                : '__custom__'
                            }
                            onChange={(e) => {
                              if (e.target.value === '__custom__') return;
                              const next = [...(d.products || [])];
                              next[idx] = { ...next[idx], buyHref: e.target.value };
                              onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                            }}
                            className="w-1/2 rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-[10px]"
                          >
                            <option value="#contact">Contact (#contact)</option>
                            {pages.map((pg) => (
                              <option key={pg.id} value={pg.id}>
                                {pg.name}
                              </option>
                            ))}
                            <option value="__custom__">Custom URL...</option>
                          </select>
                          <input
                            type="text"
                            value={prod.buyHref || '#contact'}
                            onChange={(e) => {
                              const next = [...(d.products || [])];
                              next[idx] = { ...next[idx], buyHref: e.target.value };
                              onUpdateData(block.id, (prev) => ({ ...prev, products: next }));
                            }}
                            placeholder="#contact or https://..."
                            className="w-1/2 rounded border border-light-outline-variant px-1.5 py-1 font-mono text-[10px]"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-lg border border-light-outline-variant bg-white p-3 flex flex-col gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-mono text-[10px] text-light-on-surface-variant">
                    Buy Now Link (Default: Contact)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <select
                      value={
                        pages.some((p) => p.id === d.buyHref) || (d.buyHref || '#contact') === '#contact'
                          ? d.buyHref || '#contact'
                          : '__custom__'
                      }
                      onChange={(e) => {
                        if (e.target.value === '__custom__') return;
                        onUpdateData(block.id, (prev) => ({ ...prev, buyHref: e.target.value }));
                      }}
                      className="w-1/2 rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 font-mono text-[11px]"
                    >
                      <option value="#contact">Contact (#contact)</option>
                      {pages.map((pg) => (
                        <option key={pg.id} value={pg.id}>
                          {pg.name} ({pg.id})
                        </option>
                      ))}
                      <option value="__custom__">Custom URL...</option>
                    </select>
                    <input
                      type="text"
                      value={d.buyHref || '#contact'}
                      onChange={(e) =>
                        onUpdateData(block.id, (prev) => ({ ...prev, buyHref: e.target.value }))
                      }
                      placeholder="#contact or https://..."
                      className="w-1/2 rounded border border-light-outline-variant px-2 py-1 font-mono text-[11px]"
                    />
                  </div>
                </label>
                <label className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded border border-dashed border-light-primary text-light-primary font-body text-label-sm cursor-pointer hover:bg-light-secondary-container/40">
                  <span className="material-symbols-outlined text-[15px]">upload</span>
                  Upload Product Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === 'string') {
                          onUpdateData(block.id, (prev) => ({
                            ...prev,
                            image: { ...(prev.image || { id: nextBlockId('fimg'), alt: prev.name, title: prev.name }), src: reader.result },
                          }));
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
            )}
          </section>
        )}

        {/* 0b. Card Links Manager for 4-Col Color Cards */}
        {block.variant === 'feat-4col-color' && Array.isArray(d.items) && (
          <section className="flex flex-col gap-gutter-sm pb-gutter-lg border-b border-light-outline-variant">
            <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
              Card Button Links
            </span>
            {d.items.map((item: any, idx: number) => (
              <div key={idx} className="flex items-center gap-1.5">
                <span className="w-24 truncate font-body text-[11px] font-medium text-light-on-surface">
                  {item.title}
                </span>
                <select
                  value={pages.some((p) => p.id === item.href) || (item.href || '#contact') === '#contact' ? item.href || '#contact' : '__custom__'}
                  onChange={(e) => {
                    if (e.target.value === '__custom__') return;
                    const next = [...d.items];
                    next[idx] = { ...next[idx], href: e.target.value };
                    onUpdateData(block.id, (prev) => ({ ...prev, items: next }));
                  }}
                  className="flex-1 rounded border border-light-outline-variant bg-white px-2 py-1 font-mono text-[10px]"
                >
                  <option value="#contact">Contact (#contact)</option>
                  {pages.map((pg) => (
                    <option key={pg.id} value={pg.id}>
                      {pg.name} ({pg.id})
                    </option>
                  ))}
                  <option value="__custom__">Custom URL</option>
                </select>
              </div>
            ))}
          </section>
        )}

        {/* 1. Logo Section (for Menu & Footer blocks) */}
        {isMenuOrFooter && (
          <section className="flex flex-col gap-gutter-sm pb-gutter-lg border-b border-light-outline-variant">
            <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
              Brand &amp; Logo
            </span>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Brand Name</span>
              <input
                type="text"
                value={d.brand || ''}
                onChange={(e) => onUpdateData(block.id, (prev) => ({ ...prev, brand: e.target.value }))}
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-body text-body-md text-light-on-surface focus:outline-none focus:border-light-primary"
              />
            </label>

            <div className="flex items-center gap-gutter-sm pt-gutter-xs">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-md hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-[16px]">upload</span>
                {d.logoUrl ? 'Replace Logo' : 'Upload Logo'}
              </button>
              {d.logoUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateData(block.id, (prev) => ({ ...prev, logoUrl: '' }))}
                  className="px-gutter-sm py-gutter-xs rounded border border-light-outline-variant text-light-error font-body text-label-sm hover:bg-light-error-container"
                >
                  Remove
                </button>
              )}
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleLogoUpload}
              />
            </div>

            {d.logoUrl && (
              <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
                <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                  <span>Logo Height</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">{style.logoHeight ?? 28}px</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={64}
                  value={style.logoHeight ?? 28}
                  onChange={(e) => onUpdateStyle(block.id, { logoHeight: Number(e.target.value) })}
                  className="w-full accent-[#EA580C]"
                />
              </div>
            )}
            {block.category === 'Menu' && (
              <div className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant">
                <div className="flex items-center justify-between">
                  <span className="font-body text-label-md text-light-on-surface">
                    Menu Links → Pages
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const list =
                        block.variant === 'menu-centered'
                          ? [...(d.leftLinks || []), ...(d.rightLinks || [])]
                          : [...(d.links || [])];
                      const nextLinks = [...list, 'New Page'];
                      const nextTargets = { ...(d.linkTargets || {}), ['New Page']: pages[0]?.id || 'index.html' };
                      if (block.variant === 'menu-centered') {
                        const mid = Math.ceil(nextLinks.length / 2);
                        onUpdateData(block.id, (prev) => ({
                          ...prev,
                          leftLinks: nextLinks.slice(0, mid),
                          rightLinks: nextLinks.slice(mid),
                          linkTargets: nextTargets,
                        }));
                      } else {
                        onUpdateData(block.id, (prev) => ({
                          ...prev,
                          links: nextLinks,
                          linkTargets: nextTargets,
                        }));
                      }
                    }}
                    className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded bg-light-primary text-white font-body text-[11px] hover:bg-light-primary-container"
                  >
                    + Add Link
                  </button>
                </div>

                <div className="flex flex-col gap-1.5">
                  {(block.variant === 'menu-centered'
                    ? [...(d.leftLinks || []), ...(d.rightLinks || [])]
                    : d.links || []
                  ).map((lnk: string, lidx: number) => {
                    const currentTarget = (d.linkTargets && d.linkTargets[lnk]) || `#${lnk.toLowerCase()}`;
                    return (
                      <div
                        key={lidx}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low p-1.5 flex flex-col gap-1"
                      >
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            value={lnk}
                            onChange={(e) => {
                              const newLabel = e.target.value;
                              const all =
                                block.variant === 'menu-centered'
                                  ? [...(d.leftLinks || []), ...(d.rightLinks || [])]
                                  : [...(d.links || [])];
                              const oldLabel = all[lidx];
                              all[lidx] = newLabel;
                              const nextTargets = { ...(d.linkTargets || {}) };
                              if (nextTargets[oldLabel]) {
                                nextTargets[newLabel] = nextTargets[oldLabel];
                                delete nextTargets[oldLabel];
                              }
                              if (block.variant === 'menu-centered') {
                                const mid = Math.ceil(all.length / 2);
                                onUpdateData(block.id, (prev) => ({
                                  ...prev,
                                  leftLinks: all.slice(0, mid),
                                  rightLinks: all.slice(mid),
                                  linkTargets: nextTargets,
                                }));
                              } else {
                                onUpdateData(block.id, (prev) => ({
                                  ...prev,
                                  links: all,
                                  linkTargets: nextTargets,
                                }));
                              }
                            }}
                            className="flex-1 rounded border border-light-outline-variant bg-white px-2 py-1 font-body text-[12px]"
                          />
                          <button
                            type="button"
                            aria-label="Remove menu link"
                            onClick={() => {
                              const all =
                                block.variant === 'menu-centered'
                                  ? [...(d.leftLinks || []), ...(d.rightLinks || [])]
                                  : [...(d.links || [])];
                              all.splice(lidx, 1);
                              if (block.variant === 'menu-centered') {
                                const mid = Math.ceil(all.length / 2);
                                onUpdateData(block.id, (prev) => ({
                                  ...prev,
                                  leftLinks: all.slice(0, mid),
                                  rightLinks: all.slice(mid),
                                }));
                              } else {
                                onUpdateData(block.id, (prev) => ({ ...prev, links: all }));
                              }
                            }}
                            className="p-1 text-light-on-surface-variant hover:text-light-error"
                          >
                            <span className="material-symbols-outlined text-[15px]">delete</span>
                          </button>
                        </div>
                        <select
                          value={currentTarget}
                          onChange={(e) =>
                            onUpdateData(block.id, (prev) => ({
                              ...prev,
                              linkTargets: { ...(prev.linkTargets || {}), [lnk]: e.target.value },
                            }))
                          }
                          className="w-full rounded border border-light-outline-variant bg-white px-2 py-1 font-mono text-[11px] text-light-on-surface"
                        >
                          <optgroup label="Connect to Site Page">
                            {pages.map((p) => (
                              <option key={p.id} value={p.id}>
                                Page: {p.name} ({p.id})
                              </option>
                            ))}
                          </optgroup>
                          <optgroup label="Page Sections">
                            <option value="#services">Section: #services</option>
                            <option value="#gallery">Section: #gallery</option>
                            <option value="#pricing">Section: #pricing</option>
                            <option value="#contact">Section: #contact</option>
                            <option value="#booking">Section: #booking</option>
                          </optgroup>
                        </select>
                      </div>
                    );
                  })}
                </div>

                <span className="font-body text-body-sm text-light-on-surface-variant pt-1">
                  Mobile 3-Line Menu Style
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(
                    [
                      { id: 'overlay', label: 'Dark Bold' },
                      { id: 'floating', label: 'Floating' },
                      { id: 'slide', label: 'Minimal' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        onUpdateData(block.id, (prev) => ({ ...prev, mobileMenuStyle: opt.id }))
                      }
                      className={`py-1.5 rounded font-body text-[11px] font-semibold border transition-colors ${
                        (d.mobileMenuStyle || 'overlay') === opt.id
                          ? 'bg-light-primary text-white border-light-primary'
                          : 'bg-white text-light-on-surface border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* 1b. Contact Form Email & WhatsApp Delivery (for Form blocks) */}
        {block.category === 'Form' && (
          <section className="flex flex-col gap-gutter-sm pb-gutter-lg border-b border-light-outline-variant">
            <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
              Contact Form Delivery
            </span>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">
                Receive Submissions at Email
              </span>
              <input
                type="email"
                value={d.recipientEmail || d.email || ''}
                onChange={(e) =>
                  onUpdateData(block.id, (prev) => ({
                    ...prev,
                    recipientEmail: e.target.value,
                    email: e.target.value,
                  }))
                }
                placeholder="you@yourdomain.com"
                className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
              />
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Exported HTML routes form submissions directly to this email via FormSubmit.
              </span>
            </label>

            <label className="inline-flex items-center gap-gutter-sm pt-1 cursor-pointer font-body text-body-sm text-light-on-surface">
              <input
                type="checkbox"
                checked={d.showWhatsApp !== false}
                onChange={(e) =>
                  onUpdateData(block.id, (prev) => ({ ...prev, showWhatsApp: e.target.checked }))
                }
                className="rounded border-light-outline-variant text-light-primary"
              />
              <span>Show WhatsApp button next to Send Inquiry</span>
            </label>

            {d.showWhatsApp !== false && (
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  WhatsApp Number
                </span>
                <input
                  type="text"
                  value={d.whatsappPhone || '+15035550194'}
                  onChange={(e) =>
                    onUpdateData(block.id, (prev) => ({ ...prev, whatsappPhone: e.target.value }))
                  }
                  placeholder="+15035550194"
                  className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-gutter-sm py-gutter-xs font-mono text-mono-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                />
              </label>
            )}
          </section>
        )}

        {/* 2. Colors Section */}
        <section className="flex flex-col gap-gutter-sm pb-gutter-lg border-b border-light-outline-variant">
          <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
            Colors &amp; Surface
          </span>
          <div className="grid grid-cols-4 gap-gutter-xs">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                title={preset.name}
                onClick={() =>
                  onUpdateStyle(block.id, {
                    bgColor: preset.bg,
                    textColor: preset.text,
                    accentColor: preset.accent,
                  })
                }
                className="h-8 rounded border border-light-outline-variant flex items-center justify-center text-[11px] font-mono hover:border-light-primary transition-colors"
                style={{ backgroundColor: preset.bg, color: preset.text }}
              >
                Aa
              </button>
            ))}
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm pt-gutter-xs">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Background</span>
              <div className="flex items-center gap-1.5 rounded border border-light-outline-variant p-1 bg-light-surface-container-low">
                <input
                  type="color"
                  value={style.bgColor || '#FFFFFF'}
                  onChange={(e) => onUpdateStyle(block.id, { bgColor: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[10px] text-light-on-surface truncate">
                  {(style.bgColor || '#FFFFFF').toUpperCase()}
                </span>
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Text</span>
              <div className="flex items-center gap-1.5 rounded border border-light-outline-variant p-1 bg-light-surface-container-low">
                <input
                  type="color"
                  value={style.textColor || '#181C1E'}
                  onChange={(e) => onUpdateStyle(block.id, { textColor: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[10px] text-light-on-surface truncate">
                  {(style.textColor || '#181C1E').toUpperCase()}
                </span>
              </div>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Accent</span>
              <div className="flex items-center gap-1.5 rounded border border-light-outline-variant p-1 bg-light-surface-container-low">
                <input
                  type="color"
                  value={style.accentColor || '#EA580C'}
                  onChange={(e) => onUpdateStyle(block.id, { accentColor: e.target.value })}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent p-0"
                />
                <span className="font-mono text-[10px] text-light-on-surface truncate">
                  {(style.accentColor || '#EA580C').toUpperCase()}
                </span>
              </div>
            </label>
          </div>

          {/* Photo Background + Overlay Color & Opacity */}
          <div className="pt-gutter-sm border-t border-light-outline-variant flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-body text-label-md text-light-on-surface">
                Background Photo &amp; Opacity
              </span>
              {style.bgImage && (
                <button
                  type="button"
                  onClick={() => onUpdateStyle(block.id, { bgImage: '', overlayOpacity: 0 })}
                  className="font-body text-[11px] text-light-error hover:underline"
                >
                  Clear Photo
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => bgImgInputRef.current?.click()}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-light-primary text-white font-body text-label-sm hover:bg-light-primary-container"
              >
                <span className="material-symbols-outlined text-[15px]">add_photo_alternate</span>
                {style.bgImage ? 'Change BG Photo' : 'Upload BG Photo'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = WORKSPACE_IMAGES.findIndex((w) => w.src === style.bgImage);
                  const next = WORKSPACE_IMAGES[(idx + 1) % WORKSPACE_IMAGES.length];
                  onUpdateStyle(block.id, {
                    bgImage: next.src,
                    overlayColor: style.overlayColor || '#0F0F10',
                    overlayOpacity: style.overlayOpacity ?? 55,
                    textColor: '#FFFFFF',
                  });
                }}
                className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-white text-light-on-surface font-body text-label-sm hover:border-light-primary"
              >
                Stock BG
              </button>
              <input
                ref={bgImgInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleBgImageUpload}
              />
            </div>

            <div className="grid grid-cols-12 gap-2 items-center">
              <label className="col-span-5 flex flex-col gap-1">
                <span className="font-body text-[11px] text-light-on-surface-variant">Overlay Color</span>
                <div className="flex items-center gap-1.5 rounded border border-light-outline-variant p-1 bg-light-surface-container-low">
                  <input
                    type="color"
                    value={style.overlayColor || '#0F0F10'}
                    onChange={(e) =>
                      onUpdateStyle(block.id, {
                        overlayColor: e.target.value,
                        overlayOpacity: style.overlayOpacity ?? 45,
                      })
                    }
                    className="w-5 h-5 border-0 bg-transparent p-0 cursor-pointer"
                  />
                  <span className="font-mono text-[10px] truncate">
                    {(style.overlayColor || '#0F0F10').toUpperCase()}
                  </span>
                </div>
              </label>

              <label className="col-span-7 flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px] text-light-on-surface-variant">
                  <span>Overlay Opacity</span>
                  <span className="font-mono text-light-on-surface">{style.overlayOpacity ?? 0}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={95}
                  step={5}
                  value={style.overlayOpacity ?? 0}
                  onChange={(e) =>
                    onUpdateStyle(block.id, {
                      overlayColor: style.overlayColor || '#0F0F10',
                      overlayOpacity: Number(e.target.value),
                    })
                  }
                  className="w-full accent-[#EA580C]"
                />
              </label>
            </div>
          </div>
        </section>

        {/* 3. Resizing & Spacing Section */}
        <section className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-light-outline-variant">
          <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
            Resize &amp; Spacing
          </span>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
              <span>Vertical Padding</span>
              <span className="font-mono text-mono-sm text-light-on-surface">{style.paddingY ?? 32}px</span>
            </div>
            <input
              type="range"
              min={8}
              max={96}
              step={4}
              value={style.paddingY ?? 32}
              onChange={(e) => onUpdateStyle(block.id, { paddingY: Number(e.target.value) })}
              className="w-full accent-[#006575]"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
              <span>Text Size Scale</span>
              <span className="font-mono text-mono-sm text-light-on-surface">
                {Math.round((style.fontScale ?? 1) * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0.85}
              max={1.35}
              step={0.05}
              value={style.fontScale ?? 1}
              onChange={(e) => onUpdateStyle(block.id, { fontScale: Number(e.target.value) })}
              className="w-full accent-[#006575]"
            />
          </div>

          {hasImage && (
            <>
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                  <span>Image Height</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">
                    {style.imageHeight ?? 280}px
                  </span>
                </div>
                <input
                  type="range"
                  min={160}
                  max={520}
                  step={10}
                  value={style.imageHeight ?? 280}
                  onChange={(e) => onUpdateStyle(block.id, { imageHeight: Number(e.target.value) })}
                  className="w-full accent-[#EA580C]"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center justify-between text-body-sm text-light-on-surface-variant">
                  <span>Image Corner Radius</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">
                    {style.borderRadius ?? 4}px
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={24}
                  step={2}
                  value={style.borderRadius ?? 4}
                  onChange={(e) => onUpdateStyle(block.id, { borderRadius: Number(e.target.value) })}
                  className="w-full accent-[#EA580C]"
                />
              </div>
            </>
          )}

          {/* Alignment & Width */}
          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Alignment</span>
              <div className="grid grid-cols-3 gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant">
                {(['left', 'center', 'right'] as const).map((align) => (
                  <button
                    key={align}
                    type="button"
                    onClick={() => onUpdateStyle(block.id, { textAlign: align })}
                    className={`py-1 rounded text-center ${
                      (style.textAlign || 'left') === align
                        ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      format_align_{align}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-body-sm text-light-on-surface-variant">Content Width</span>
              <div className="grid grid-cols-3 gap-1 bg-light-surface-container-low p-1 rounded border border-light-outline-variant font-body text-label-sm">
                {(
                  [
                    { id: 'narrow', label: 'S' },
                    { id: 'standard', label: 'M' },
                    { id: 'full', label: 'L' },
                  ] as const
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => onUpdateStyle(block.id, { maxWidth: w.id })}
                    className={`py-1 rounded ${
                      (style.maxWidth || 'full') === w.id
                        ? 'bg-light-surface-container-lowest text-light-primary border border-light-outline-variant'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Swap Left <-> Right Layout Flip */}
          <button
            type="button"
            onClick={() => onUpdateStyle(block.id, { flipLayout: !style.flipLayout })}
            className={`w-full inline-flex items-center justify-center gap-2 py-2 rounded border font-body text-label-md transition-colors ${
              style.flipLayout
                ? 'bg-light-primary text-white border-light-primary'
                : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-light-primary'
            }`}
          >
            <span className="material-symbols-outlined text-[18px]">swap_horiz</span>
            {style.flipLayout ? 'Layout Swapped (Right ↔ Left)' : 'Swap Left ↔ Right Layout'}
          </button>
        </section>

        {/* 4. Buttons Builder Section */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <span className="font-headline text-label-md text-light-on-surface uppercase tracking-wider">
              Buttons ({buttons.length})
            </span>
            <button
              type="button"
              onClick={handleAddButton}
              className="inline-flex items-center gap-1 px-gutter-sm py-gutter-xs rounded bg-light-primary text-light-on-primary font-body text-label-sm hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[14px]">add</span>
              Add Button
            </button>
          </div>

          {buttons.length === 0 ? (
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {supportsButtons
                ? 'Click "Add Button" to insert a customizable action button into this block.'
                : 'You can add custom CTA buttons to this block at any time.'}
            </p>
          ) : (
            <div className="flex flex-col gap-gutter-sm">
              {buttons.map((btn, i) => (
                <div
                  key={btn.id}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low p-gutter-sm flex flex-col gap-gutter-xs"
                >
                  <div className="flex items-center justify-between gap-gutter-xs">
                    <span className="font-mono text-[11px] text-light-on-surface-variant">
                      Button {i + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveButton(btn.id)}
                      aria-label="Remove button"
                      className="text-light-on-surface-variant hover:text-light-error"
                    >
                      <span className="material-symbols-outlined text-[16px]">delete</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-xs">
                    <input
                      type="text"
                      value={btn.label}
                      onChange={(e) => handleUpdateButton(btn.id, { label: e.target.value })}
                      placeholder="Label"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-body text-body-sm text-light-on-surface"
                    />
                    <input
                      type="text"
                      value={btn.href}
                      onChange={(e) => handleUpdateButton(btn.id, { href: e.target.value })}
                      placeholder="#contact or page.html"
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-2 py-1 font-mono text-[11px] text-light-on-surface"
                    />
                  </div>

                  {/* Quick Connect Button to Site Page or Section */}
                  <select
                    aria-label="Connect button to page or section"
                    value={pages.some((p) => p.id === btn.href) ? btn.href : ''}
                    onChange={(e) => {
                      if (e.target.value) handleUpdateButton(btn.id, { href: e.target.value });
                    }}
                    className="w-full rounded border border-light-outline-variant bg-white px-2 py-1 font-body text-[12px] text-light-on-surface"
                  >
                    <option value="">Connect to Page or Section...</option>
                    <optgroup label="Site Pages">
                      {pages.map((p) => (
                        <option key={p.id} value={p.id}>
                          Page: {p.name} ({p.id})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label="Page Sections">
                      <option value="#services">Section: #services</option>
                      <option value="#gallery">Section: #gallery</option>
                      <option value="#pricing">Section: #pricing</option>
                      <option value="#contact">Section: #contact</option>
                      <option value="#booking">Section: #booking</option>
                    </optgroup>
                  </select>

                  <div className="grid grid-cols-3 gap-gutter-xs items-center">
                    <select
                      value={btn.style}
                      onChange={(e) =>
                        handleUpdateButton(btn.id, { style: e.target.value as BlockButton['style'] })
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-1.5 py-1 font-body text-body-sm text-light-on-surface"
                    >
                      <option value="primary">Primary</option>
                      <option value="secondary">Outline</option>
                      <option value="amber">Amber</option>
                      <option value="whatsapp">WhatsApp</option>
                      <option value="ghost">Ghost</option>
                    </select>

                    <select
                      value={btn.size}
                      onChange={(e) =>
                        handleUpdateButton(btn.id, { size: e.target.value as BlockButton['size'] })
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-lowest px-1.5 py-1 font-body text-body-sm text-light-on-surface"
                    >
                      <option value="sm">Small</option>
                      <option value="md">Medium</option>
                      <option value="lg">Large</option>
                    </select>

                    <label className="flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface-container-lowest px-1.5 py-0.5 cursor-pointer">
                      <input
                        type="color"
                        value={btn.bgColor || '#006575'}
                        onChange={(e) => handleUpdateButton(btn.id, { bgColor: e.target.value })}
                        className="w-4 h-4 border-0 p-0 bg-transparent cursor-pointer"
                      />
                      <span className="font-mono text-[10px] text-light-on-surface-variant">Fill</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </aside>
  );
};
