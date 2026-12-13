import { useMemo, useState } from 'react';
import {
  HiOutlineSearch,
  HiOutlineClock,
  HiOutlineShoppingBag,
  HiOutlineIdentification,
  HiOutlineReceiptTax,
  HiOutlineBadgeCheck,
  HiPlus,
  HiMinus,
  HiX,
} from 'react-icons/hi';
import { MdTableBar } from 'react-icons/md';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';
import { formatCurrency } from '../../utils/formatCurrency';
import { SAMPLE_CATEGORIES } from './sampleMenu';

const DISPLAY_FONT = '"Fredoka", "Bricolage Grotesque", sans-serif';

function DietaryBadge({ isVeg, className = '' }) {
  const color = isVeg ? '#0A8A3E' : '#B42318';
  return (
    <span
      style={{ borderColor: color }}
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${className}`.trim()}
      title={isVeg ? 'Veg' : 'Non-Veg'}
    >
      <span
        style={{ backgroundColor: color }}
        className="h-1.5 w-1.5 rounded-full"
      />
    </span>
  );
}

function SundaeAddControl({
  qty,
  onAdd,
  onRemove,
  buttonRadius,
  isOutline,
  compact = false,
}) {
  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        style={{
          backgroundColor: isOutline
            ? 'var(--qr-surface)'
            : 'var(--qr-primary)',
          color: isOutline ? 'var(--qr-primary)' : '#FFFFFF',
          borderColor: 'var(--qr-primary)',
          borderRadius: buttonRadius,
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border-[1.5px] font-bold transition hover:opacity-90 active:scale-95 ${
          compact
            ? 'h-7 px-3 text-[11px]'
            : 'h-8.5 px-4 text-[12px]'
        }`}
      >
        <HiPlus size={compact ? 11 : 12} />
        Add
      </button>
    );
  }

  const iconSize = compact ? 11 : 13;
  const btnCls = compact ? 'h-5 w-5' : 'h-6.5 w-6.5';

  return (
    <div
      style={{
        backgroundColor: 'var(--qr-primary)',
        borderRadius: buttonRadius,
      }}
      className={`inline-flex shrink-0 items-center px-1 text-white shadow-xs ${
        compact ? 'h-7 gap-0.5' : 'h-8.5 gap-1'
      }`}
    >
      <button
        type="button"
        onClick={onRemove}
        className={`flex ${btnCls} items-center justify-center rounded-full hover:bg-black/15`}
        aria-label="Decrease quantity"
      >
        <HiMinus size={iconSize} />
      </button>
      <span
        className={`text-center font-bold tabular-nums ${
          compact ? 'min-w-[16px] text-xs' : 'min-w-[18px] text-xs'
        }`}
      >
        {qty}
      </span>
      <button
        type="button"
        onClick={onAdd}
        className={`flex ${btnCls} items-center justify-center rounded-full hover:bg-black/15`}
        aria-label="Increase quantity"
      >
        <HiPlus size={iconSize} />
      </button>
    </div>
  );
}

function SundaeItemCard({
  item,
  qty,
  onAdd,
  onRemove,
  layout,
  cardRadius,
  innerRadius,
  buttonRadius,
  isOutline,
  isGrid,
}) {
  const cardStyle = {
    backgroundColor: 'var(--qr-surface)',
    borderColor: 'var(--qr-border)',
    borderRadius: cardRadius,
    boxShadow: '0 10px 26px -16px rgba(219, 39, 119, 0.25)',
  };

  if (isGrid) {
    return (
      <article
        style={cardStyle}
        className="flex flex-col justify-between border p-2.5 transition"
      >
        <div>
          <div
            style={{
              backgroundColor: item.tint,
              borderRadius: innerRadius,
            }}
            className="relative flex h-24 w-full items-center justify-center overflow-hidden text-4xl"
          >
            {item.emoji}
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2 shadow-xs"
              />
            )}
            {item.prepTime > 0 && (
              <span
                style={{
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  color: 'var(--qr-text)',
                }}
                className="absolute right-2 top-2 inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold"
              >
                <HiOutlineClock size={9} />
                {item.prepTime}m
              </span>
            )}
          </div>

          <h3
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-2.5 line-clamp-2 text-[0.98rem] font-semibold leading-snug"
          >
            {item.name}
          </h3>

          {layout.showDescriptions && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-1.5 pt-1">
          <span className="text-[14px] font-bold tabular-nums">
            {formatCurrency(item.price)}
          </span>

          <SundaeAddControl
            qty={qty}
            onAdd={onAdd}
            onRemove={onRemove}
            buttonRadius={buttonRadius}
            isOutline={isOutline}
            compact
          />
        </div>
      </article>
    );
  }

  return (
    <article
      style={cardStyle}
      className="flex gap-3.5 border p-3 transition"
    >
      <div
        style={{
          backgroundColor: item.tint,
          borderRadius: innerRadius,
        }}
        className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden text-4xl"
      >
        {item.emoji}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {(layout.showDietaryBadges || item.prepTime > 0) && (
          <div className="flex items-center gap-2">
            {layout.showDietaryBadges && <DietaryBadge isVeg={item.isVeg} />}
            {item.prepTime > 0 && (
              <span
                style={{
                  backgroundColor: 'var(--qr-secondary-soft)',
                  color: 'var(--qr-primary)',
                }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold leading-none"
              >
                <HiOutlineClock size={10} />
                {item.prepTime} min
              </span>
            )}
          </div>
        )}

        <h3
          style={{ fontFamily: DISPLAY_FONT }}
          className="mt-1.5 line-clamp-2 text-[1.06rem] font-semibold leading-snug"
        >
          {item.name}
        </h3>

        {layout.showDescriptions && (
          <p
            style={{ color: 'var(--qr-text-muted)' }}
            className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed"
          >
            {item.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <span className="text-[15px] font-bold tabular-nums">
            {formatCurrency(item.price)}
          </span>

          <SundaeAddControl
            qty={qty}
            onAdd={onAdd}
            onRemove={onRemove}
            buttonRadius={buttonRadius}
            isOutline={isOutline}
          />
        </div>
      </div>
    </article>
  );
}

/**
 * Playful pastel dessert-parlor "Sundae" storefront preview for Design Studio.
 * Reuses ArtisanMenuTheme preferences and sample menu items with a soft berry-and-cream UI.
 */
export default function SundaeMenuTheme({
  config,
  restaurant,
  viewport = 'mobile',
}) {
  const safeConfig = useMemo(() => mergeClassicConfig(config), [config]);
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;

  const isGrid = layout.itemViewMode === 'grid';
  const isOutline = shape.buttonStyle === 'outline';
  const cardRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'soft'
        ? '14px'
        : '22px';
  const innerRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'soft'
        ? '10px'
        : '16px';
  const buttonRadius =
    shape.buttonStyle === 'none' || shape.borderRadius === 'none'
      ? '0px'
      : '9999px';

  const [activeCategory, setActiveCategory] = useState(SAMPLE_CATEGORIES[0]._id);
  const [vegOnly, setVegOnly] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState({ s1: 1 });

  const name = restaurant?.name || 'Bistro Royale';
  const tagline =
    restaurant?.receipt_header_note ||
    restaurant?.description ||
    'Freshly crafted dishes • Order directly from your table';
  const logoSrc = resolveAssetUrl(branding.logoUrl || restaurant?.logo);
  const coverSrc = resolveAssetUrl(branding.backgroundImageUrl);

  const registrationItems = [
    restaurant?.cr_number && {
      key: 'cr',
      icon: <HiOutlineIdentification size={13} className="shrink-0" />,
      text: `CR No.: ${restaurant.cr_number}`,
    },
    restaurant?.gst_no && {
      key: 'gst',
      icon: <HiOutlineReceiptTax size={13} className="shrink-0" />,
      text: `GST No.: ${restaurant.gst_no}`,
    },
    restaurant?.vat_no && {
      key: 'vat',
      icon: <HiOutlineBadgeCheck size={13} className="shrink-0" />,
      text: `VAT No.: ${restaurant.vat_no}`,
    },
  ].filter(Boolean);

  const categories = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SAMPLE_CATEGORIES.map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          (!vegOnly || item.isVeg) &&
          (!query ||
            item.name.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query)),
      ),
    })).filter((cat) => cat.items.length > 0);
  }, [vegOnly, searchQuery]);

  const displayedCategories = useMemo(() => {
    if (searchQuery.trim()) return categories;
    const selected =
      categories.find((c) => c._id === activeCategory) || categories[0];
    return selected ? [selected] : [];
  }, [categories, activeCategory, searchQuery]);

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
      <div
        className={`w-full ${
          viewport === 'desktop' ? 'mx-auto max-w-lg' : ''
        }`}
      >
        <header>
          {layout.showBanner && (
            <div
              style={{
                backgroundColor: 'var(--qr-secondary)',
                backgroundImage: coverSrc
                  ? `url("${coverSrc}")`
                  : 'linear-gradient(135deg, var(--qr-primary) 0%, var(--qr-secondary) 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
              className="relative h-36 overflow-hidden rounded-b-[28px]"
            >
              <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-800 shadow-xs backdrop-blur">
                  <MdTableBar size={13} />
                  Table #04 · 4 seats
                </span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-xs backdrop-blur">
                  <HiOutlineClock size={16} />
                </span>
              </div>
            </div>
          )}

          <div className={`px-4 ${layout.showBanner ? '-mt-10' : 'pt-4'}`}>
            <div
              style={{
                backgroundColor: 'var(--qr-surface)',
                borderColor: 'var(--qr-border)',
                borderRadius: cardRadius,
                boxShadow: '0 14px 32px -18px rgba(219, 39, 119, 0.28)',
              }}
              className="relative border px-5 pb-5 pt-5 text-center"
            >
              {!layout.showBanner && (
                <div className="mb-3 flex items-center justify-between">
                  <span
                    style={{
                      backgroundColor: 'var(--qr-secondary)',
                      color: 'var(--qr-text)',
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                  >
                    <MdTableBar size={13} />
                    Table #04 · 4 seats
                  </span>
                  <span
                    style={{
                      backgroundColor: 'var(--qr-bg)',
                      borderColor: 'var(--qr-border)',
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full border"
                  >
                    <HiOutlineClock size={15} />
                  </span>
                </div>
              )}

              {layout.showLogo && (
                <div
                  style={{
                    backgroundColor: 'var(--qr-primary)',
                    boxShadow: '0 0 0 5px var(--qr-secondary)',
                    fontFamily: DISPLAY_FONT,
                  }}
                  className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full text-2xl font-bold text-white ${
                    layout.showBanner ? '-mt-12' : ''
                  }`}
                >
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    name.slice(0, 2).toUpperCase()
                  )}
                </div>
              )}

              <h1
                style={{ fontFamily: DISPLAY_FONT }}
                className="text-[1.85rem] font-bold leading-tight"
              >
                {name}
              </h1>

              {layout.showLogo && (
                <p
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="mx-auto mt-1 max-w-[18rem] text-[13px] font-medium"
                >
                  {tagline}
                </p>
              )}

              {registrationItems.length > 0 && (
                <div
                  style={{
                    borderColor: 'var(--qr-border)',
                    color: 'var(--qr-text-muted)',
                  }}
                  className="mt-3.5 flex flex-col items-center gap-1 border-t border-dashed pt-3 text-[11.5px]"
                >
                  {registrationItems.map(({ key, icon, text }) => (
                    <span key={key} className="inline-flex items-center gap-1.5">
                      {icon}
                      {text}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Sticky Pill Category & Filter Bar */}
        <div
          style={{
            backgroundColor: 'color-mix(in srgb, var(--qr-bg) 92%, transparent)',
            borderColor: 'var(--qr-border)',
          }}
          className="sticky top-0 z-20 mt-4 border-b backdrop-blur-md"
        >
          <div className="flex items-center gap-2 py-2.5 pl-4">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pr-2">
              {SAMPLE_CATEGORIES.map((cat) => {
                const active =
                  !searchQuery.trim() &&
                  (categories.find((c) => c._id === activeCategory)?._id ||
                    categories[0]?._id) === cat._id;
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory(cat._id);
                    }}
                    style={{
                      fontFamily: DISPLAY_FONT,
                      backgroundColor: active
                        ? 'var(--qr-primary)'
                        : 'var(--qr-surface)',
                      color: active ? '#FFFFFF' : 'var(--qr-text-muted)',
                      borderColor: active
                        ? 'var(--qr-primary)'
                        : 'var(--qr-border)',
                    }}
                    className="shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition"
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
                    backgroundColor: vegOnly
                      ? 'rgba(10,138,62,0.12)'
                      : 'var(--qr-surface)',
                    color: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
                  }}
                  className="flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold transition"
                >
                  <span className="h-2 w-2 rounded-full bg-[#0A8A3E]" />
                  Veg
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  setSearchOpen((prev) => {
                    if (prev) setSearchQuery('');
                    return !prev;
                  });
                }}
                style={{
                  borderColor: searchOpen
                    ? 'var(--qr-primary)'
                    : 'var(--qr-border)',
                  backgroundColor: 'var(--qr-surface)',
                  color: searchOpen ? 'var(--qr-primary)' : 'var(--qr-text)',
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border transition"
                aria-label="Search the menu"
              >
                {searchOpen ? <HiX size={16} /> : <HiOutlineSearch size={16} />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div className="px-4 pb-2.5">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sweet & savory dishes..."
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-border)',
                  color: 'var(--qr-text)',
                }}
                className="w-full rounded-full border px-4 py-1.5 text-xs outline-none"
              />
            </div>
          )}
        </div>

        {/* Menu Sections */}
        <div className="px-4 pb-8">
          {displayedCategories.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--qr-surface)',
                borderColor: 'var(--qr-border)',
                borderRadius: cardRadius,
              }}
              className="mt-7 border p-8 text-center"
            >
              <p
                style={{ color: 'var(--qr-text-muted)' }}
                className="text-sm font-medium"
              >
                No dishes match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setVegOnly(false);
                  setSearchQuery('');
                }}
                style={{ backgroundColor: 'var(--qr-primary)' }}
                className="mt-3 rounded-full px-4 py-1.5 text-xs font-bold text-white"
              >
                Clear filters
              </button>
            </div>
          ) : (
            displayedCategories.map((cat) => (
              <section key={cat._id} className="pt-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2
                    style={{ fontFamily: DISPLAY_FONT }}
                    className="text-[1.45rem] font-bold"
                  >
                    {cat.name}
                  </h2>
                  <span
                    style={{
                      backgroundColor: 'var(--qr-secondary)',
                      color: 'var(--qr-text)',
                    }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  >
                    {cat.items.length} items
                  </span>
                </div>

                <div className={isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
                  {cat.items.map((item) => (
                    <SundaeItemCard
                      key={item._id}
                      item={item}
                      qty={cart[item._id] || 0}
                      onAdd={() => updateCart(item._id, 1)}
                      onRemove={() => updateCart(item._id, -1)}
                      layout={layout}
                      cardRadius={cardRadius}
                      innerRadius={innerRadius}
                      buttonRadius={buttonRadius}
                      isOutline={isOutline}
                      isGrid={isGrid}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {cartSummary.count > 0 && (
        <div className="sticky bottom-3 z-20 mt-auto px-4">
          <div
            style={{
              backgroundColor: 'var(--qr-primary)',
              borderRadius: '9999px',
            }}
            className="mx-auto flex max-w-lg items-center justify-between px-4 py-3 text-white shadow-xl"
          >
            <span className="flex items-center gap-2 text-xs font-semibold">
              <HiOutlineShoppingBag size={18} />
              {cartSummary.count} {cartSummary.count === 1 ? 'item' : 'items'}
            </span>
            <span className="text-sm font-bold tabular-nums">
              {formatCurrency(cartSummary.total)} · View Cart →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
