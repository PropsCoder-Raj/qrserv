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

const DISPLAY_FONT = '"Cormorant Garamond", Georgia, serif';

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

function NoirAddControl({
  qty,
  onAdd,
  onRemove,
  buttonRadius,
  isOutline,
  compact = false,
}) {
  const outlineStyle = {
    borderColor: 'var(--qr-primary)',
    backgroundColor: isOutline ? 'rgba(0,0,0,0.45)' : 'var(--qr-primary)',
    color: isOutline ? 'var(--qr-primary)' : '#FFFFFF',
    borderRadius: buttonRadius,
  };

  if (qty === 0) {
    return (
      <button
        type="button"
        onClick={onAdd}
        style={outlineStyle}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border font-bold uppercase backdrop-blur transition hover:opacity-90 ${
          compact
            ? 'h-7 px-3 text-[11px] tracking-[0.06em]'
            : 'h-9 px-5 text-[12px] tracking-[0.08em]'
        }`}
      >
        Add
      </button>
    );
  }

  const iconSize = compact ? 11 : 13;
  const btnCls = compact ? 'h-5 w-5' : 'h-7 w-7';

  return (
    <div
      style={{
        borderColor: 'var(--qr-primary)',
        backgroundColor: 'var(--qr-primary)',
        borderRadius: buttonRadius,
        color: '#0C0C0B',
      }}
      className={`inline-flex shrink-0 items-center border px-1 font-bold ${
        compact ? 'h-7 gap-0.5' : 'h-9 gap-1'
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
          compact ? 'min-w-[16px] text-xs' : 'min-w-[20px] text-sm'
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

function NoirItemCard({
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
  if (isGrid) {
    return (
      <article
        style={{
          backgroundColor: 'var(--qr-surface)',
          borderColor: 'var(--qr-border)',
          borderRadius: cardRadius,
        }}
        className="flex flex-col justify-between overflow-hidden border"
      >
        <div>
          <div
            style={{ backgroundColor: 'var(--qr-secondary)' }}
            className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden"
          >
            <div
              style={{
                background: `radial-gradient(circle at 50% 35%, ${item.tint}33 0%, rgba(12,12,11,0.92) 82%)`,
              }}
              className="flex h-full w-full items-center justify-center text-4xl"
            >
              {item.emoji}
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2"
              />
            )}
            {item.prepTime > 0 && (
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="absolute right-2 top-2 inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
              >
                <HiOutlineClock size={10} />
                {item.prepTime}m
              </span>
            )}
            <h3
              style={{ fontFamily: DISPLAY_FONT }}
              className="absolute inset-x-2.5 bottom-2 line-clamp-2 text-[1.15rem] font-semibold leading-[1.05] text-white"
            >
              {item.name}
            </h3>
          </div>

          {layout.showDescriptions && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="line-clamp-2 px-2.5 pt-2.5 text-[11.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-1.5 px-2.5 pb-2.5 pt-3">
          <span
            style={{ color: 'var(--qr-primary)' }}
            className="text-sm font-semibold tracking-wide tabular-nums"
          >
            {formatCurrency(item.price)}
          </span>

          <NoirAddControl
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
    <article className="group">
      <div
        style={{
          backgroundColor: 'var(--qr-secondary)',
          borderRadius: cardRadius,
        }}
        className="relative aspect-[16/10] overflow-hidden"
      >
        <div
          style={{
            background: `radial-gradient(circle at 50% 35%, ${item.tint}38 0%, rgba(12,12,11,0.92) 80%)`,
          }}
          className="flex h-full w-full items-center justify-center text-6xl"
        >
          {item.emoji}
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {item.prepTime > 0 && (
          <div className="absolute left-4 top-4">
            <span
              style={{ color: 'var(--qr-primary)' }}
              className="inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-semibold uppercase leading-none tracking-[0.16em]"
            >
              <HiOutlineClock size={11} />
              {item.prepTime} min
            </span>
          </div>
        )}

        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
          <div className="min-w-0 text-white">
            <h3
              style={{ fontFamily: DISPLAY_FONT }}
              className="line-clamp-2 text-[1.55rem] font-semibold leading-[1.05]"
            >
              {item.name}
            </h3>
            <span
              style={{ color: 'var(--qr-primary)' }}
              className="mt-1.5 inline-flex items-baseline gap-1.5 text-sm font-medium tracking-wide tabular-nums"
            >
              {formatCurrency(item.price)}
            </span>
          </div>

          <NoirAddControl
            qty={qty}
            onAdd={onAdd}
            onRemove={onRemove}
            buttonRadius={buttonRadius}
            isOutline={isOutline}
          />
        </div>
      </div>

      {(layout.showDietaryBadges || layout.showDescriptions) && (
        <div className="flex items-start gap-2 px-1 pb-1 pt-3">
          {layout.showDietaryBadges && (
            <DietaryBadge isVeg={item.isVeg} className="mt-0.5" />
          )}
          {layout.showDescriptions && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="line-clamp-2 text-[13.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>
      )}
    </article>
  );
}

/**
 * Dark & cinematic "Noir" storefront theme preview for Design Studio.
 * Matches Paroso's Noir aesthetic (obsidian ground, gold accents, Cormorant Garamond serif,
 * and full-bleed dish poster cards) while respecting all Design Studio preferences.
 */
export default function NoirMenuTheme({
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
        ? '12px'
        : '4px';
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
        <header className="relative">
          <div
            style={{ backgroundColor: 'var(--qr-secondary)' }}
            className={`relative ${layout.showBanner ? 'h-[19rem]' : 'pt-14 pb-3'}`}
          >
            {layout.showBanner && (
              <>
                {coverSrc ? (
                  <img
                    src={coverSrc}
                    alt=""
                    className="h-full w-full object-cover opacity-70"
                  />
                ) : (
                  <div
                    style={{
                      background:
                        'radial-gradient(ellipse at top, color-mix(in srgb, var(--qr-primary) 26%, transparent), transparent 65%), linear-gradient(135deg, var(--qr-secondary) 0%, var(--qr-bg) 100%)',
                    }}
                    className="h-full w-full"
                  />
                )}
                <div
                  style={{
                    background:
                      'linear-gradient(to top, var(--qr-bg) 0%, color-mix(in srgb, var(--qr-bg) 55%, transparent) 55%, rgba(0,0,0,0.3) 100%)',
                  }}
                  className="absolute inset-0"
                />
              </>
            )}

            <div className="absolute right-4 top-4">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur">
                <HiOutlineClock size={16} />
              </span>
            </div>

            <div
              className={`${
                layout.showBanner ? 'absolute inset-x-0 bottom-0' : ''
              } px-6 pb-2 text-center`}
            >
              {layout.showLogo && logoSrc && (
                <div
                  style={{ borderColor: 'var(--qr-primary)' }}
                  className="mx-auto mb-2.5 h-12 w-12 overflow-hidden rounded-full border"
                >
                  <img
                    src={logoSrc}
                    alt={name}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <p
                style={{ color: 'var(--qr-primary)' }}
                className="text-[10.5px] font-medium uppercase tracking-[0.32em]"
              >
                Table #04
              </p>

              <h1
                style={{ fontFamily: DISPLAY_FONT }}
                className="mt-2.5 text-[2.95rem] font-semibold leading-[0.95]"
              >
                {name}
              </h1>

              <div
                style={{ backgroundColor: 'var(--qr-primary)' }}
                className="mx-auto mt-3.5 h-px w-12"
              />

              {layout.showLogo && (
                <p
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="mt-3.5 text-[13.5px]"
                >
                  {tagline}
                </p>
              )}

              {registrationItems.length > 0 && (
                <div
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="mt-2.5 flex flex-col items-center gap-0.5 text-[11px]"
                >
                  {registrationItems.map(({ key, icon, text }) => (
                    <span
                      key={key}
                      className="inline-flex items-center gap-1.5"
                    >
                      {icon}
                      {text}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div
            style={{ color: 'var(--qr-text-muted)' }}
            className="flex items-center justify-center gap-4 px-6 pt-4 text-[11px] uppercase tracking-[0.16em]"
          >
            <span className="inline-flex items-center gap-1.5">
              <span
                style={{ backgroundColor: 'var(--qr-primary)' }}
                className="h-1.5 w-1.5 rounded-full"
              />
              <MdTableBar size={13} />
              Table #04
            </span>
            <span
              style={{ backgroundColor: 'var(--qr-border)' }}
              className="h-3 w-px"
            />
            <span>4 seats</span>
          </div>
        </header>

        {/* Sticky Underline Tabs + Veg + Search */}
        <div
          style={{
            backgroundColor: 'color-mix(in srgb, var(--qr-bg) 95%, transparent)',
            borderColor: 'var(--qr-border)',
          }}
          className="sticky top-0 z-20 mt-6 border-b backdrop-blur-md"
        >
          <div className="flex items-center gap-2 py-2.5 pl-4">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-6 overflow-x-auto pr-4">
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
                      borderColor: active ? 'var(--qr-primary)' : 'transparent',
                      color: active
                        ? 'var(--qr-primary)'
                        : 'var(--qr-text-muted)',
                    }}
                    className="shrink-0 whitespace-nowrap border-b px-1 pb-2 pt-1 text-[11px] font-medium uppercase tracking-[0.2em] transition"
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
                      ? 'rgba(10,138,62,0.18)'
                      : 'var(--qr-surface)',
                    color: vegOnly ? '#4ADE80' : 'var(--qr-text)',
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
                {searchOpen ? <HiX size={15} /> : <HiOutlineSearch size={15} />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <div
              style={{ borderColor: 'var(--qr-border)' }}
              className="border-t px-4 py-2"
            >
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-border)',
                  borderRadius: cardRadius,
                  color: 'var(--qr-text)',
                }}
                className="w-full border px-3 py-1.5 text-xs outline-none"
              />
            </div>
          )}
        </div>

        {/* Menu Sections */}
        <div className="px-5 pb-10">
          {displayedCategories.length === 0 ? (
            <div className="py-14 text-center">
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
                }}
                className="mt-3 border px-4 py-1.5 text-xs font-bold uppercase tracking-wider"
              >
                Clear filters
              </button>
            </div>
          ) : (
            displayedCategories.map((cat) => {
              const catIndex =
                SAMPLE_CATEGORIES.findIndex((c) => c._id === cat._id) + 1;
              return (
                <section key={cat._id} className="pt-9">
                  <div className="pb-5 text-center">
                    <p
                      style={{ color: 'var(--qr-text-muted)' }}
                      className="text-[10px] uppercase tracking-[0.3em]"
                    >
                      {String(Math.max(1, catIndex)).padStart(2, '0')}
                    </p>
                    <h2
                      style={{ fontFamily: DISPLAY_FONT }}
                      className="mt-1.5 text-[2.05rem] font-semibold italic leading-none"
                    >
                      {cat.name}
                    </h2>
                  </div>

                  <div
                    className={
                      isGrid ? 'grid grid-cols-2 gap-3.5' : 'space-y-7'
                    }
                  >
                    {cat.items.map((item) => (
                      <NoirItemCard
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
              );
            })
          )}
        </div>
      </div>

      {/* Floating Cart Bar */}
      {cartSummary.count > 0 && (
        <div className="sticky bottom-3 z-20 mt-auto px-4">
          <div
            style={{
              backgroundColor: 'var(--qr-surface)',
              borderColor: 'var(--qr-primary)',
              borderRadius: isPill ? '9999px' : cardRadius,
              color: 'var(--qr-text)',
            }}
            className="mx-auto flex max-w-lg items-center justify-between border px-4 py-3 shadow-2xl"
          >
            <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider">
              <HiOutlineShoppingBag
                size={18}
                style={{ color: 'var(--qr-primary)' }}
              />
              {cartSummary.count} {cartSummary.count === 1 ? 'item' : 'items'}
            </span>
            <span
              style={{ color: 'var(--qr-primary)' }}
              className="text-sm font-bold tracking-wide tabular-nums"
            >
              {formatCurrency(cartSummary.total)} · View Cart →
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
