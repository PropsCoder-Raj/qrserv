import { useMemo, useState } from 'react';
import {
  HiOutlineSearch,
  HiOutlineBell,
  HiOutlineClock,
  HiOutlineShoppingBag,
  HiPlus,
  HiMinus,
} from 'react-icons/hi';
import { MdTableBar } from 'react-icons/md';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';
import { SAMPLE_CATEGORIES } from './sampleMenu';

export default function ArtisanMenuTheme({ config, restaurant, viewport = 'mobile' }) {
  const safeConfig = useMemo(() => mergeClassicConfig(config), [config]);
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;
  const isPill = shape.buttonStyle === 'pill';
  const buttonRadius = isPill ? '9999px' : 'var(--qr-radius-sm)';

  const [activeCategory, setActiveCategory] = useState(SAMPLE_CATEGORIES[0]._id);
  const [vegOnly, setVegOnly] = useState(false);
  const [cart, setCart] = useState({ s1: 1 });

  const name = restaurant?.name || 'Bistro Royale';
  const tagline =
    restaurant?.receipt_header_note ||
    restaurant?.description ||
    'Freshly crafted dishes • Order directly from your table';
  const logoSrc = resolveAssetUrl(branding.logoUrl || restaurant?.logo);
  const coverSrc = resolveAssetUrl(branding.backgroundImageUrl);

  const categories = useMemo(
    () =>
      SAMPLE_CATEGORIES.map((cat) => ({
        ...cat,
        items: cat.items.filter((i) => !vegOnly || i.isVeg),
      })).filter((cat) => cat.items.length > 0),
    [vegOnly],
  );

  const updateCart = (id, delta) =>
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      const copy = { ...prev };
      if (next <= 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });

  const cartSummary = useMemo(() => {
    const all = SAMPLE_CATEGORIES.flatMap((c) => c.items);
    return Object.entries(cart).reduce(
      (acc, [id, qty]) => {
        const item = all.find((i) => i._id === id);
        return item
          ? { count: acc.count + qty, total: acc.total + item.price * qty }
          : acc;
      },
      { count: 0, total: 0 },
    );
  }, [cart]);

  const actions = (
    <div
      className={`absolute right-4 flex items-center gap-2 ${
        layout.showBanner ? 'top-4' : 'top-8'
      }`}
    >
      {[HiOutlineBell, HiOutlineClock].map((Icon, i) => (
        <span
          key={i}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur"
        >
          <Icon size={17} />
        </span>
      ))}
    </div>
  );

  return (
    <div
      style={{
        ...cssVars,
        fontFamily: 'var(--qr-font)',
        backgroundColor: 'var(--qr-bg)',
        color: 'var(--qr-text)',
      }}
      className="relative flex min-h-full flex-col pb-20 transition-colors duration-200"
    >
      <div className={`w-full ${viewport === 'desktop' ? 'mx-auto max-w-lg' : ''}`}>
        <header>
          {layout.showBanner && (
            <div
              style={{
                backgroundColor: 'var(--qr-surface-raised)',
                backgroundImage: coverSrc
                  ? `url("${coverSrc}")`
                  : 'linear-gradient(135deg, var(--qr-primary) 0%, var(--qr-secondary) 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              className="relative h-44"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent" />
              {actions}
            </div>
          )}
          <div className={`relative px-4 ${layout.showBanner ? '-mt-9' : 'pt-4'}`}>
            {!layout.showBanner && actions}
            <div
              style={{
                backgroundColor: 'var(--qr-surface)',
                borderColor: 'var(--qr-border)',
                borderRadius: 'var(--qr-radius) var(--qr-radius) 0 0',
              }}
              className="border p-5 shadow-[0_18px_40px_-24px_rgba(60,40,20,0.45)]"
            >
              <div className="flex items-start gap-4">
                {layout.showLogo && (
                  <span
                    style={{
                      backgroundColor: 'var(--qr-primary)',
                      fontFamily: 'var(--qr-font-display)',
                      boxShadow: '0 0 0 4px var(--qr-surface)',
                    }}
                    className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full text-xl text-white"
                  >
                    {logoSrc ? (
                      <img src={logoSrc} alt={name} className="h-full w-full object-cover" />
                    ) : (
                      name.slice(0, 2).toUpperCase()
                    )}
                  </span>
                )}
                <div className="min-w-0">
                  <h1
                    style={{ fontFamily: 'var(--qr-font-display)' }}
                    className="text-[1.7rem] font-medium leading-[1.1]"
                  >
                    {name}
                  </h1>
                  {layout.showLogo && (
                    <p style={{ color: 'var(--qr-text-muted)' }} className="mt-1 text-sm">
                      {tagline}
                    </p>
                  )}
                </div>
              </div>
              <div
                style={{ borderColor: 'var(--qr-border)', color: 'var(--qr-text-muted)' }}
                className="mt-4 flex items-center gap-4 border-t border-dashed pt-3.5 text-[12.5px]"
              >
                <span
                  style={{ color: 'var(--qr-text)' }}
                  className="inline-flex items-center gap-1.5 font-medium"
                >
                  <MdTableBar size={15} />
                  Table #04
                </span>
                <span>4 seats</span>
              </div>
            </div>
          </div>
        </header>

        <div
          style={{ backgroundColor: 'var(--qr-bg)', borderColor: 'var(--qr-border)' }}
          className="sticky top-0 z-20 mt-5 flex items-center gap-2 border-b py-2.5 pl-4"
        >
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-4">
            {categories.map((cat) => {
              const active = (categories.find((c) => c._id === activeCategory) || categories[0])?._id === cat._id;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => setActiveCategory(cat._id)}
                  style={{
                    backgroundColor: active ? 'var(--qr-text)' : 'transparent',
                    color: active ? 'var(--qr-bg)' : 'var(--qr-text-muted)',
                  }}
                  className="shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-[13px] font-medium transition"
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
          <div className="flex shrink-0 items-center gap-1.5 pr-4">
            {layout.showDietaryBadges && (
              <button
                type="button"
                onClick={() => setVegOnly((v) => !v)}
                style={{
                  borderColor: vegOnly ? '#0A8A3E' : 'var(--qr-border)',
                  backgroundColor: vegOnly ? 'rgba(10,138,62,0.1)' : 'var(--qr-surface)',
                  color: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
                }}
                className="flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold"
              >
                <span className="h-2 w-2 rounded-full bg-[#0A8A3E]" />
                Veg
              </button>
            )}
            <span
              style={{
                borderColor: 'var(--qr-border)',
                backgroundColor: 'var(--qr-surface)',
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border"
            >
              <HiOutlineSearch size={16} />
            </span>
          </div>
        </div>

        <div className="px-4 pb-6">
          {[categories.find((c) => c._id === activeCategory) || categories[0]]
            .filter(Boolean)
            .map((cat) => (
              <section key={cat._id} className="pt-7">
                <div className="flex items-baseline justify-between pb-1 pt-2">
                  <h2
                    style={{ fontFamily: 'var(--qr-font-display)' }}
                    className="text-[1.55rem] font-medium"
                  >
                    {cat.name}
                  </h2>
                  <span style={{ color: 'var(--qr-text-muted)' }} className="text-xs">
                    {cat.items.length} items
                  </span>
                </div>
                {cat.items.map((item) => {
                  const qty = cart[item._id] || 0;
                  const floating =
                    'absolute -bottom-3.5 left-1/2 -translate-x-1/2 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.18)]';
                  return (
                    <article
                      key={item._id}
                      style={{ borderColor: 'var(--qr-border)' }}
                      className="flex gap-4 border-b py-5 last:border-b-0"
                    >
                      <div className="min-w-0 flex-1">
                        {layout.showDietaryBadges && (
                          <span
                            style={{ borderColor: item.isVeg ? '#0A8A3E' : '#C62828' }}
                            className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-[3px] border-[1.5px] bg-white"
                          >
                            <span
                              style={{ backgroundColor: item.isVeg ? '#0A8A3E' : '#C62828' }}
                              className="h-1.5 w-1.5 rounded-full"
                            />
                          </span>
                        )}
                        <h3
                          style={{ fontFamily: 'var(--qr-font-display)' }}
                          className="mt-2 text-[1.14rem] font-medium leading-snug"
                        >
                          {item.name}
                        </h3>
                        <p className="mt-1 text-[15px] font-semibold">₹{item.price}</p>
                        {layout.showDescriptions && (
                          <p
                            style={{ color: 'var(--qr-text-muted)' }}
                            className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed"
                          >
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="relative mb-3 h-[116px] w-[116px] shrink-0">
                        <div
                          style={{
                            backgroundColor: item.tint,
                            borderRadius: 'var(--qr-radius-sm)',
                          }}
                          className="flex h-full w-full items-center justify-center text-4xl shadow-[0_8px_20px_-10px_rgba(0,0,0,0.35)]"
                        >
                          {item.emoji}
                        </div>
                        {qty === 0 ? (
                          <button
                            type="button"
                            onClick={() => updateCart(item._id, 1)}
                            style={{
                              backgroundColor: 'var(--qr-surface)',
                              color: 'var(--qr-primary)',
                              borderColor: 'var(--qr-border)',
                              borderRadius: buttonRadius,
                            }}
                            className={`${floating} inline-flex h-9 items-center border px-5 text-[12px] font-bold uppercase tracking-[0.08em]`}
                          >
                            Add
                          </button>
                        ) : (
                          <div
                            style={{ backgroundColor: 'var(--qr-primary)', borderRadius: buttonRadius }}
                            className={`${floating} inline-flex h-9 items-center gap-1 px-1 text-white`}
                          >
                            <button
                              type="button"
                              onClick={() => updateCart(item._id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/15"
                            >
                              <HiMinus size={14} />
                            </button>
                            <span className="min-w-[20px] text-center text-sm font-bold">{qty}</span>
                            <button
                              type="button"
                              onClick={() => updateCart(item._id, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-black/15"
                            >
                              <HiPlus size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            ))}
        </div>
      </div>

      {cartSummary.count > 0 && (
        <div className="sticky bottom-3 z-20 mt-auto px-4">
          <div
            style={{
              backgroundColor: 'var(--qr-primary)',
              borderRadius: isPill ? '9999px' : 'var(--qr-radius)',
            }}
            className="mx-auto flex max-w-lg items-center justify-between px-4 py-3 text-white shadow-lg"
          >
            <span className="flex items-center gap-2 text-xs font-medium">
              <HiOutlineShoppingBag size={18} />
              {cartSummary.count} {cartSummary.count === 1 ? 'item' : 'items'}
            </span>
            <span className="text-sm font-bold">
              ₹{cartSummary.total.toFixed(0)} · View Cart →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
