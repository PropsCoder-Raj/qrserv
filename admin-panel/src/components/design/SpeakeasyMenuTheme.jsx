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

const DISPLAY_FONT = '"Cinzel", "Playfair", Georgia, serif';

function DietaryBadge({ isVeg, className = '' }) {
  const color = isVeg ? '#0A8A3E' : '#B42318';
  return (
    <span
      style={{ borderColor: color }}
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[2px] border-[1.5px] bg-white ${className}`.trim()}
      title={isVeg ? 'Veg' : 'Non-Veg'}
    >
      <span
        style={{ backgroundColor: color }}
        className="h-1.5 w-1.5 rounded-full"
      />
    </span>
  );
}

function SpeakeasyAddControl({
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
          borderColor: 'var(--qr-primary)',
          backgroundColor: isOutline ? 'transparent' : 'var(--qr-primary)',
          color: isOutline ? 'var(--qr-primary)' : '#0E1B17',
          borderRadius: buttonRadius,
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border font-bold uppercase transition hover:opacity-90 ${
          compact
            ? 'h-7 px-3 text-[10.5px] tracking-[0.14em]'
            : 'h-8.5 px-4 text-[11px] tracking-[0.16em]'
        }`}
      >
        Add
      </button>
    );
  }

  const iconSize = compact ? 11 : 13;
  const btnCls = compact ? 'h-5 w-5' : 'h-6.5 w-6.5';

  return (
    <div
      style={{
        borderColor: 'var(--qr-primary)',
        backgroundColor: 'var(--qr-primary)',
        borderRadius: buttonRadius,
        color: '#0E1B17',
      }}
      className={`inline-flex shrink-0 items-center border px-1 font-bold ${
        compact ? 'h-7 gap-0.5' : 'h-8.5 gap-1'
      }`}
    >
      <button
        type="button"
        onClick={onRemove}
        className={`flex ${btnCls} items-center justify-center hover:bg-black/15`}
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
        className={`flex ${btnCls} items-center justify-center hover:bg-black/15`}
        aria-label="Increase quantity"
      >
        <HiPlus size={iconSize} />
      </button>
    </div>
  );
}

function SpeakeasyItemCard({
  item,
  qty,
  onAdd,
  onRemove,
  layout,
  cardRadius,
  buttonRadius,
  isOutline,
  isGrid,
}) {
  const brassHairline = 'color-mix(in srgb, var(--qr-primary) 35%, transparent)';
  const cardStyle = {
    backgroundColor: 'var(--qr-surface)',
    borderColor: brassHairline,
    borderRadius: cardRadius,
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
              backgroundColor: 'var(--qr-secondary)',
              borderColor: brassHairline,
              borderRadius: cardRadius,
            }}
            className="relative flex h-24 w-full items-center justify-center overflow-hidden border text-4xl"
          >
            <div
              style={{
                background: `radial-gradient(circle at 50% 40%, ${item.tint}28 0%, rgba(14,27,23,0.92) 85%)`,
              }}
              className="flex h-full w-full items-center justify-center"
            >
              {item.emoji}
            </div>
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2"
              />
            )}
            {item.prepTime > 0 && (
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="absolute right-2 top-2 inline-flex items-center gap-0.5 text-[9.5px] font-semibold uppercase tracking-widest"
              >
                <HiOutlineClock size={9} />
                {item.prepTime}m
              </span>
            )}
          </div>

          <h3
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-2.5 line-clamp-2 text-[0.95rem] font-semibold uppercase leading-snug tracking-[0.03em]"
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

        <div
          style={{ borderColor: brassHairline }}
          className="mt-3 flex items-center justify-between gap-1.5 border-t pt-2.5"
        >
          <span
            style={{ color: 'var(--qr-primary)' }}
            className="text-sm font-bold tracking-wide tabular-nums"
          >
            {formatCurrency(item.price)}
          </span>

          <SpeakeasyAddControl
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
      className="relative flex gap-3.5 border p-3.5 transition"
    >
      <div className="flex min-w-0 flex-1 flex-col">
        {(layout.showDietaryBadges || item.prepTime > 0) && (
          <div className="flex items-center gap-2">
            {layout.showDietaryBadges && <DietaryBadge isVeg={item.isVeg} />}
            {item.prepTime > 0 && (
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
              >
                <HiOutlineClock size={10} />
                {item.prepTime} min
              </span>
            )}
          </div>
        )}

        <h3
          style={{ fontFamily: DISPLAY_FONT }}
          className="mt-1.5 line-clamp-2 text-[1.02rem] font-semibold uppercase leading-snug tracking-[0.04em]"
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

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <span
            style={{ color: 'var(--qr-primary)' }}
            className="text-[15px] font-bold tracking-wide tabular-nums"
          >
            {formatCurrency(item.price)}
          </span>

          <SpeakeasyAddControl
            qty={qty}
            onAdd={onAdd}
            onRemove={onRemove}
            buttonRadius={buttonRadius}
            isOutline={isOutline}
          />
        </div>
      </div>

      <div
        style={{
          backgroundColor: 'var(--qr-secondary)',
          borderColor: brassHairline,
          borderRadius: cardRadius,
        }}
        className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden border text-4xl"
      >
        <div
          style={{
            background: `radial-gradient(circle at 50% 40%, ${item.tint}2c 0%, rgba(14,27,23,0.92) 85%)`,
          }}
          className="flex h-full w-full items-center justify-center"
        >
          {item.emoji}
        </div>
      </div>
    </article>
  );
}

/**
 * Vintage 1920s Art-Deco "Speakeasy" lounge theme preview for Design Studio.
 * Velvet emerald ground, antique brass hairlines, Cinzel typography and framed menu cards.
 */
export default function SpeakeasyMenuTheme({
  config,
  restaurant,
  viewport = 'mobile',
}) {
  const safeConfig = useMemo(() => mergeClassicConfig(config), [config]);
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;

  const isGrid = layout.itemViewMode === 'grid';
  const isPill = shape.buttonStyle === 'pill';
  const isOutline = shape.buttonStyle !== 'filled';
  const cardRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'rounded'
        ? '10px'
        : '4px';
  const buttonRadius = isPill ? '9999px' : cardRadius;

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

  const brassHairline = 'color-mix(in srgb, var(--qr-primary) 42%, transparent)';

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
        <header className="p-4 pb-0">
          <div
            style={{
              backgroundColor: 'var(--qr-secondary)',
              borderColor: brassHairline,
              borderRadius: cardRadius,
            }}
            className="relative overflow-hidden border p-2"
          >
            {layout.showBanner && (
              <>
                {coverSrc ? (
                  <img
                    src={coverSrc}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover opacity-30"
                  />
                ) : (
                  <div
                    style={{
                      background:
                        'radial-gradient(circle at top, color-mix(in srgb, var(--qr-primary) 20%, transparent), transparent 65%)',
                    }}
                    className="absolute inset-0"
                  />
                )}
              </>
            )}

            <div
              style={{
                borderColor: brassHairline,
                borderRadius: cardRadius,
              }}
              className="relative border px-4 pb-5 pt-3.5 text-center"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  style={{
                    borderColor: brassHairline,
                    color: 'var(--qr-primary)',
                  }}
                  className="inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
                >
                  <MdTableBar size={12} />
                  Table #04 · 4 seats
                </span>
                <span
                  style={{
                    borderColor: brassHairline,
                    color: 'var(--qr-primary)',
                  }}
                  className="flex h-8 w-8 items-center justify-center border"
                >
                  <HiOutlineClock size={14} />
                </span>
              </div>

              {layout.showLogo && (
                <div
                  style={{
                    borderColor: 'var(--qr-primary)',
                    backgroundColor: 'var(--qr-bg)',
                    fontFamily: DISPLAY_FONT,
                  }}
                  className="mx-auto mt-4 flex h-14 w-14 items-center justify-center overflow-hidden border-2 text-xl font-bold"
                >
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span style={{ color: 'var(--qr-primary)' }}>
                      {name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                </div>
              )}

              <h1
                style={{ fontFamily: DISPLAY_FONT }}
                className="mt-3.5 text-[1.9rem] font-bold uppercase leading-[1.08] tracking-[0.08em]"
              >
                {name}
              </h1>

              <div className="mx-auto mt-2.5 flex items-center justify-center gap-2">
                <span
                  style={{ backgroundColor: brassHairline }}
                  className="h-px w-10"
                />
                <span
                  style={{ color: 'var(--qr-primary)' }}
                  className="text-[10px]"
                >
                  ◆
                </span>
                <span
                  style={{ backgroundColor: brassHairline }}
                  className="h-px w-10"
                />
              </div>

              {layout.showLogo && (
                <p
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="mx-auto mt-2.5 max-w-[18rem] text-[12.5px] leading-relaxed"
                >
                  {tagline}
                </p>
              )}

              {registrationItems.length > 0 && (
                <div
                  style={{
                    borderColor: brassHairline,
                    color: 'var(--qr-text-muted)',
                  }}
                  className="mt-3 flex flex-col items-center gap-0.5 border-t pt-2.5 text-[11px]"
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

        {/* Sticky Brass-Rule Category & Filter Bar */}
        <div
          style={{
            backgroundColor: 'color-mix(in srgb, var(--qr-bg) 95%, transparent)',
            borderColor: brassHairline,
          }}
          className="sticky top-0 z-20 mt-4 border-y backdrop-blur-md"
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
                      borderColor: active ? 'var(--qr-primary)' : brassHairline,
                      borderRadius: buttonRadius,
                      backgroundColor: active
                        ? 'var(--qr-primary)'
                        : 'transparent',
                      color: active ? '#0E1B17' : 'var(--qr-text-muted)',
                    }}
                    className="shrink-0 whitespace-nowrap border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] transition"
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
                    borderColor: vegOnly ? '#0A8A3E' : brassHairline,
                    borderRadius: buttonRadius,
                    backgroundColor: vegOnly
                      ? 'rgba(10,138,62,0.18)'
                      : 'var(--qr-surface)',
                    color: vegOnly ? '#4ADE80' : 'var(--qr-text)',
                  }}
                  className="flex h-8.5 items-center gap-1.5 border px-2.5 text-[11px] font-semibold uppercase tracking-wider transition"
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
                  borderColor: searchOpen ? 'var(--qr-primary)' : brassHairline,
                  borderRadius: buttonRadius,
                  backgroundColor: 'var(--qr-surface)',
                  color: searchOpen ? 'var(--qr-primary)' : 'var(--qr-text)',
                }}
                className="flex h-8.5 w-8.5 items-center justify-center border transition"
                aria-label="Search the menu"
              >
                {searchOpen ? <HiX size={15} /> : <HiOutlineSearch size={15} />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div
              style={{ borderColor: brassHairline }}
              className="border-t px-4 py-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search the lounge menu..."
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: brassHairline,
                  borderRadius: cardRadius,
                  color: 'var(--qr-text)',
                }}
                className="w-full border px-3 py-1.5 text-xs outline-none"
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
                borderColor: brassHairline,
                borderRadius: cardRadius,
              }}
              className="mt-7 border p-7 text-center"
            >
              <p style={{ color: 'var(--qr-text-muted)' }} className="text-sm">
                No dishes match your filters
              </p>
              <button
                type="button"
                onClick={() => {
                  setVegOnly(false);
                  setSearchQuery('');
                }}
                style={{
                  borderColor: 'var(--qr-primary)',
                  color: 'var(--qr-primary)',
                  borderRadius: buttonRadius,
                }}
                className="mt-3 border px-4 py-1.5 text-xs font-bold uppercase tracking-widest"
              >
                Clear filters
              </button>
            </div>
          ) : (
            displayedCategories.map((cat) => (
              <section key={cat._id} className="pt-7">
                <div className="mb-4 flex items-center gap-3">
                  <span
                    style={{ backgroundColor: brassHairline }}
                    className="h-px flex-1"
                  />
                  <h2
                    style={{
                      fontFamily: DISPLAY_FONT,
                      color: 'var(--qr-primary)',
                    }}
                    className="text-center text-[1.15rem] font-bold uppercase tracking-[0.18em]"
                  >
                    ◆ {cat.name} ◆
                  </h2>
                  <span
                    style={{ backgroundColor: brassHairline }}
                    className="h-px flex-1"
                  />
                </div>

                <div
                  className={isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-3.5'}
                >
                  {cat.items.map((item) => (
                    <SpeakeasyItemCard
                      key={item._id}
                      item={item}
                      qty={cart[item._id] || 0}
                      onAdd={() => updateCart(item._id, 1)}
                      onRemove={() => updateCart(item._id, -1)}
                      layout={layout}
                      cardRadius={cardRadius}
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
              backgroundColor: 'var(--qr-secondary)',
              borderColor: 'var(--qr-primary)',
              borderRadius: isPill ? '9999px' : cardRadius,
              color: 'var(--qr-text)',
            }}
            className="mx-auto flex max-w-lg items-center justify-between border px-4 py-3 shadow-2xl"
          >
            <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em]">
              <HiOutlineShoppingBag
                size={18}
                style={{ color: 'var(--qr-primary)' }}
              />
              {cartSummary.count} {cartSummary.count === 1 ? 'item' : 'items'}
            </span>
            <span
              style={{ color: 'var(--qr-primary)' }}
              className="text-sm font-bold tracking-wider tabular-nums"
            >
              {formatCurrency(cartSummary.total)} · View Cart →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
