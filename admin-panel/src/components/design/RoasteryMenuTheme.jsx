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

const DISPLAY_FONT = '"Bebas Neue", "Bricolage Grotesque", Impact, sans-serif';
const BODY_FONT = '"Space Grotesk", var(--qr-font), system-ui, sans-serif';

const MARQUEE_CHUNKS = [
  'Fresh & hot',
  'Order directly from your table',
  'Table #04 · 4 seats',
];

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

function RoasteryAddControl({
  qty,
  onAdd,
  onRemove,
  buttonRadius,
  isOutline,
  compact = false,
}) {
  const borderStyle = {
    borderColor: isOutline ? 'var(--qr-primary)' : 'var(--qr-text)',
    borderRadius: buttonRadius,
    boxShadow: compact
      ? '2px 2px 0 var(--qr-text)'
      : '3px 3px 0 var(--qr-text)',
  };

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        style={{
          ...borderStyle,
          backgroundColor: isOutline ? 'var(--qr-surface)' : 'var(--qr-primary)',
          color: isOutline ? 'var(--qr-primary)' : '#FFFFFF',
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border-2 font-bold uppercase transition active:translate-x-[1px] active:translate-y-[1px] ${
          compact
            ? 'h-7 px-2.5 text-[11px] tracking-[0.06em]'
            : 'h-9 px-4 text-[12px] tracking-[0.08em]'
        }`}
      >
        Add
        <HiPlus size={compact ? 11 : 12} />
      </button>
    );
  }

  const iconSize = compact ? 11 : 13;
  const btnCls = compact ? 'h-5 w-5' : 'h-7 w-7';

  return (
    <div
      style={{
        ...borderStyle,
        backgroundColor: 'var(--qr-primary)',
      }}
      className={`inline-flex shrink-0 items-center border-2 px-1 text-white ${
        compact ? 'h-7 gap-0.5' : 'h-9 gap-1'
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
          compact ? 'min-w-[16px] text-xs' : 'min-w-[20px] text-sm'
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

function RoasteryMarquee() {
  const track = (
    <span className="flex items-center gap-5">
      {MARQUEE_CHUNKS.map((text) => (
        <span key={text} className="flex items-center gap-5">
          <span>{text}</span>
          <span style={{ color: 'var(--qr-secondary)' }}>✦</span>
        </span>
      ))}
    </span>
  );

  return (
    <div
      style={{
        backgroundColor: 'var(--qr-text)',
        color: 'var(--qr-bg)',
        borderColor: 'var(--qr-text)',
      }}
      className="overflow-hidden border-b-2 py-1.5"
    >
      <div
        style={{ fontFamily: DISPLAY_FONT }}
        className="animate-roastery-marquee flex w-max gap-5 whitespace-nowrap text-[12px] uppercase tracking-[0.14em]"
      >
        {track}
        {track}
        {track}
        {track}
      </div>
    </div>
  );
}

function RoasteryItemCard({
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
    borderColor: 'var(--qr-text)',
    borderRadius: cardRadius,
    boxShadow: '4px 4px 0 var(--qr-text)',
  };

  if (isGrid) {
    return (
      <article
        style={cardStyle}
        className="flex flex-col justify-between border-2 p-2.5 transition"
      >
        <div>
          <div
            style={{
              backgroundColor: item.tint,
              borderColor: 'var(--qr-text)',
              borderRadius: innerRadius,
            }}
            className="relative flex h-24 w-full items-center justify-center overflow-hidden border-2 text-4xl"
          >
            {item.emoji}
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2"
              />
            )}
          </div>

          <h3
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-2.5 line-clamp-2 text-[1.05rem] uppercase leading-[1.06] tracking-tight"
          >
            {item.name}
          </h3>

          {layout.showDescriptions && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="mt-1 line-clamp-2 text-[11.5px] leading-snug"
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-1.5 pt-1">
          <div>
            <p
              style={{ fontFamily: DISPLAY_FONT }}
              className="text-[1.15rem] leading-none tabular-nums"
            >
              {formatCurrency(item.price)}
            </p>
            {item.prepTime > 0 && (
              <span
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold"
              >
                <HiOutlineClock size={10} />
                {item.prepTime}m
              </span>
            )}
          </div>

          <RoasteryAddControl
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
      className="flex gap-3.5 border-2 p-3 transition"
    >
      <div
        style={{
          backgroundColor: item.tint,
          borderColor: 'var(--qr-text)',
          borderRadius: innerRadius,
        }}
        className="relative flex h-[104px] w-[104px] shrink-0 items-center justify-center overflow-hidden border-2 text-4xl"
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
                  borderColor: 'var(--qr-text)',
                  backgroundColor: 'var(--qr-secondary)',
                  color: 'var(--qr-text)',
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap border-2 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide"
              >
                <HiOutlineClock size={10} />
                {item.prepTime} min
              </span>
            )}
          </div>
        )}

        <h3
          style={{ fontFamily: DISPLAY_FONT }}
          className="mt-1.5 line-clamp-2 text-[1.18rem] uppercase leading-[1.06] tracking-tight"
        >
          {item.name}
        </h3>

        {layout.showDescriptions && (
          <p
            style={{ color: 'var(--qr-text-muted)' }}
            className="mt-1 line-clamp-2 text-[12.5px] leading-snug"
          >
            {item.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <span
            style={{ fontFamily: DISPLAY_FONT }}
            className="inline-flex items-baseline gap-1 text-[1.3rem] leading-none tabular-nums"
          >
            {formatCurrency(item.price)}
          </span>

          <RoasteryAddControl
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
 * Ember & Oak ("Roastery") neo-brutalist storefront theme preview for Design Studio.
 * Uses the same preferences, menu items and copy as ArtisanMenuTheme.jsx with bold ink borders,
 * offset block shadows, marquee strip and condensed display headings.
 */
export default function RoasteryMenuTheme({
  config,
  restaurant,
  viewport = 'mobile',
}) {
  const safeConfig = useMemo(() => mergeClassicConfig(config), [config]);
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;

  const isGrid = layout.itemViewMode === 'grid';
  const isPill = shape.buttonStyle === 'pill';
  const isOutline = shape.buttonStyle === 'outline';
  const cardRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'rounded'
        ? '14px'
        : '6px';
  const innerRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'rounded'
        ? '10px'
        : '2px';
  const buttonRadius = isPill ? '9999px' : '0px';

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
      icon: <HiOutlineIdentification size={14} className="shrink-0" />,
      text: `CR No.: ${restaurant.cr_number}`,
    },
    restaurant?.gst_no && {
      key: 'gst',
      icon: <HiOutlineReceiptTax size={14} className="shrink-0" />,
      text: `GST No.: ${restaurant.gst_no}`,
    },
    restaurant?.vat_no && {
      key: 'vat',
      icon: <HiOutlineBadgeCheck size={14} className="shrink-0" />,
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
        fontFamily: BODY_FONT,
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
          <div
            style={{
              backgroundColor: 'var(--qr-secondary)',
              borderColor: 'var(--qr-text)',
            }}
            className="relative border-b-2 px-4 pb-5 pt-5"
          >
            <div className="flex items-start justify-between gap-3">
              <span
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-text)',
                  borderRadius: innerRadius,
                }}
                className="inline-flex items-center gap-1.5 border-2 px-2 py-1 text-[11px] font-bold uppercase tracking-wide"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <MdTableBar size={13} />
                Table #04 · 4 seats
              </span>

              <span
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-text)',
                  borderRadius: cardRadius,
                  color: 'var(--qr-text)',
                }}
                className="inline-flex h-9 items-center gap-1.5 border-2 px-2.5 text-[12px] font-semibold"
                title="Order History"
              >
                <HiOutlineClock size={15} />
              </span>
            </div>

            <div className="mt-4 flex items-center gap-3.5">
              {layout.showLogo && (
                <span
                  style={{
                    backgroundColor: 'var(--qr-primary)',
                    borderColor: 'var(--qr-text)',
                    borderRadius: cardRadius,
                    boxShadow: '3px 3px 0 var(--qr-text)',
                    fontFamily: DISPLAY_FONT,
                  }}
                  className="flex h-13 w-13 shrink-0 items-center justify-center overflow-hidden border-2 text-2xl text-white"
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
                </span>
              )}

              <h1
                style={{ fontFamily: DISPLAY_FONT }}
                className="min-w-0 text-[2.75rem] uppercase leading-[0.88] tracking-[-0.02em]"
              >
                {name}
              </h1>
            </div>

            {layout.showLogo && (
              <p className="mt-3 max-w-[19rem] text-[13.5px] font-semibold leading-snug">
                {tagline}
              </p>
            )}

            {registrationItems.length > 0 && (
              <div
                style={{ borderColor: 'var(--qr-text)' }}
                className="mt-3.5 flex flex-col gap-1 border-t border-dashed pt-3 text-[12px] font-medium"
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

          <RoasteryMarquee />

          {layout.showBanner && (
            <div className="px-4 pt-5">
              <div
                style={{
                  backgroundColor: 'var(--qr-surface-raised)',
                  backgroundImage: coverSrc
                    ? `url("${coverSrc}")`
                    : 'linear-gradient(135deg, var(--qr-primary) 0%, var(--qr-secondary) 100%)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  borderColor: 'var(--qr-text)',
                  borderRadius: cardRadius,
                  boxShadow: '4px 4px 0 var(--qr-text)',
                }}
                className="relative h-36 overflow-hidden border-2"
              >
                {!coverSrc && (
                  <div className="flex h-full items-end justify-between bg-gradient-to-t from-black/35 via-transparent to-transparent p-3.5 text-white">
                    <span
                      style={{ fontFamily: DISPLAY_FONT }}
                      className="text-lg uppercase tracking-wider drop-shadow-xs"
                    >
                      Crafted Fresh Daily
                    </span>
                    <span className="text-2xl">☕</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </header>

        {/* Sticky Category & Filter Bar */}
        <div
          style={{
            backgroundColor: 'var(--qr-bg)',
            borderColor: 'var(--qr-text)',
          }}
          className="sticky top-0 z-20 mt-5 border-y-2 backdrop-blur-md"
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
                      borderColor: 'var(--qr-text)',
                      borderRadius: cardRadius,
                      backgroundColor: active
                        ? 'var(--qr-text)'
                        : 'var(--qr-surface)',
                      color: active ? 'var(--qr-bg)' : 'var(--qr-text)',
                      boxShadow: active ? 'none' : '2px 2px 0 var(--qr-text)',
                    }}
                    className="shrink-0 whitespace-nowrap border-2 px-3 py-1 text-[13px] uppercase tracking-wide transition"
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
                    borderColor: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
                    borderRadius: cardRadius,
                    backgroundColor: vegOnly ? '#0A8A3E' : 'var(--qr-surface)',
                    color: vegOnly ? '#FFFFFF' : 'var(--qr-text)',
                  }}
                  className="flex h-9 items-center gap-1.5 border-2 px-2.5 text-[12px] font-semibold transition"
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      vegOnly ? 'bg-white' : 'bg-[#0A8A3E]'
                    }`}
                  />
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
                  borderColor: 'var(--qr-text)',
                  borderRadius: cardRadius,
                  backgroundColor: searchOpen
                    ? 'var(--qr-text)'
                    : 'var(--qr-surface)',
                  color: searchOpen ? 'var(--qr-bg)' : 'var(--qr-text)',
                }}
                className="flex h-9 w-9 items-center justify-center border-2 transition"
                aria-label="Search the menu"
              >
                {searchOpen ? <HiX size={16} /> : <HiOutlineSearch size={16} />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div
              style={{ borderColor: 'var(--qr-text)' }}
              className="border-t-2 px-4 py-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-text)',
                  borderRadius: cardRadius,
                  color: 'var(--qr-text)',
                }}
                className="w-full border-2 px-3 py-1.5 text-xs font-medium outline-none"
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
                borderColor: 'var(--qr-text)',
                borderRadius: cardRadius,
                boxShadow: '4px 4px 0 var(--qr-text)',
              }}
              className="mt-7 border-2 p-6 text-center"
            >
              <p className="text-sm font-semibold">No dishes match your filter</p>
              <button
                type="button"
                onClick={() => {
                  setVegOnly(false);
                  setSearchQuery('');
                }}
                style={{
                  backgroundColor: 'var(--qr-primary)',
                  borderColor: 'var(--qr-text)',
                  borderRadius: buttonRadius,
                }}
                className="mt-3 border-2 px-4 py-1.5 text-xs font-bold uppercase text-white"
              >
                Reset filters
              </button>
            </div>
          ) : (
            displayedCategories.map((cat) => (
              <section key={cat._id} className="pt-7">
                <div className="mb-4 flex items-center gap-3">
                  <h2
                    style={{
                      fontFamily: DISPLAY_FONT,
                      backgroundColor: 'var(--qr-secondary)',
                      borderColor: 'var(--qr-text)',
                      boxShadow: '3px 3px 0 var(--qr-text)',
                    }}
                    className="inline-block -rotate-1 border-2 px-2.5 py-1 text-[1.45rem] uppercase leading-none tracking-tight"
                  >
                    {cat.name}
                  </h2>
                  <span
                    style={{ backgroundColor: 'var(--qr-text)' }}
                    className="h-0.5 flex-1"
                  />
                  <span
                    style={{ color: 'var(--qr-text-muted)' }}
                    className="text-[11px] font-bold uppercase tracking-wider"
                  >
                    {cat.items.length} items
                  </span>
                </div>

                <div className={isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-4'}>
                  {cat.items.map((item) => (
                    <RoasteryItemCard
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
              borderColor: 'var(--qr-text)',
              borderRadius: isPill ? '9999px' : cardRadius,
              boxShadow: '4px 4px 0 var(--qr-text)',
            }}
            className="mx-auto flex max-w-lg items-center justify-between border-2 px-4 py-3 text-white"
          >
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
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
