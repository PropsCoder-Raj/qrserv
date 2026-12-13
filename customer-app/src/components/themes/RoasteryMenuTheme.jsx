import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HiOutlineSearch,
  HiX,
  HiOutlineClock,
  HiOutlineIdentification,
  HiOutlineReceiptTax,
  HiOutlineBadgeCheck,
} from 'react-icons/hi';
import { MdTableBar, MdPeople } from 'react-icons/md';
import RoasteryItemCard from '../RoasteryItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';

const DISPLAY_FONT = '"Bebas Neue", "Bricolage Grotesque", Impact, sans-serif';
const BODY_FONT = '"Space Grotesk", var(--qr-font), system-ui, sans-serif';

function RoasteryMarquee({ tableLabel, tableCapacity }) {
  const chunks = [
    'Fresh & hot',
    'Order directly from your table',
    tableLabel
      ? `Table ${tableLabel}${tableCapacity > 0 ? ` · ${tableCapacity} seats` : ''}`
      : 'Fast table & takeaway ordering',
  ];

  const track = (
    <span className="flex items-center gap-5">
      {chunks.map((text) => (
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

export default function RoasteryMenuTheme({
  designConfig,
  restaurantName,
  restaurantLogo,
  restaurantDescription,
  crNumber,
  receiptHeaderNote,
  gstNo,
  vatNo,
  tableId,
  tableNumber,
  tableCapacity,
  renderOrderTypeToggle,
  onNavigateOrders,
  searchOpen,
  setSearchOpen,
  searchQuery,
  setSearchQuery,
  categories,
  activeCategory,
  onSelectCategory,
  filteredMenu,
  sectionRefs,
  showOnlyMenuItems = false,
}) {
  const safeConfig = useMemo(
    () => mergeClassicConfig(designConfig),
    [designConfig],
  );
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;
  const isGrid = layout.itemViewMode === 'grid';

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

  const [vegOnly, setVegOnly] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(activeCategory);
  const [stuck, setStuck] = useState(false);
  const activeTabRef = useRef(null);
  const tabsRef = useRef(null);
  const headerRef = useRef(null);
  const scrollLocked = useRef(false);
  const lockTimer = useRef(null);

  useEffect(() => {
    const container = tabsRef.current;
    const el = activeTabRef.current;
    if (!container || !el) return undefined;
    const rafId = requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const left =
        container.scrollLeft +
        (elRect.left - containerRect.left) -
        container.clientWidth / 2 +
        elRect.width / 2;
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      container.scrollTo({
        left: Math.max(0, Math.min(left, maxLeft)),
        behavior: 'smooth',
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [currentCategory]);

  const handleSelect = (id) => {
    scrollLocked.current = true;
    clearTimeout(lockTimer.current);
    lockTimer.current = setTimeout(() => {
      scrollLocked.current = false;
    }, 900);
    setCurrentCategory(id);
    onSelectCategory(id);
  };

  const sectionRefsRef = sectionRefs;
  const onScroll = useCallback(() => {
    setStuck(window.scrollY > (headerRef.current?.offsetHeight || 0) - 8);
    if (scrollLocked.current) return;
    let found = null;
    Object.entries(sectionRefsRef.current || {}).forEach(([id, el]) => {
      if (el && el.getBoundingClientRect().top <= 130) found = id;
    });
    if (found) setCurrentCategory((prev) => (prev === found ? prev : found));
  }, [sectionRefsRef]);

  useEffect(() => {
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(lockTimer.current);
    };
  }, [onScroll]);

  const visibleMenu = useMemo(
    () =>
      vegOnly
        ? filteredMenu
            .map((cat) => ({
              ...cat,
              items: (cat.items || []).filter((i) => i.isVeg),
            }))
            .filter((cat) => cat.items.length > 0)
        : filteredMenu,
    [filteredMenu, vegOnly],
  );

  const tagline = receiptHeaderNote || restaurantDescription || '';
  const logoSrc = resolveAssetUrl(branding.logoUrl || restaurantLogo);
  const coverSrc = resolveAssetUrl(branding.backgroundImageUrl);
  const name = restaurantName || 'Menu';
  const tableLabel = tableNumber
    ? `#${tableNumber}`
    : tableId
      ? `#${tableId.slice(-4)}`
      : '';

  const registrationItems = [
    crNumber && {
      key: 'cr',
      icon: <HiOutlineIdentification size={14} className="shrink-0" />,
      text: `CR No.: ${crNumber}`,
    },
    gstNo && {
      key: 'gst',
      icon: <HiOutlineReceiptTax size={14} className="shrink-0" />,
      text: `GST No.: ${gstNo}`,
    },
    vatNo && {
      key: 'vat',
      icon: <HiOutlineBadgeCheck size={14} className="shrink-0" />,
      text: `VAT No.: ${vatNo}`,
    },
  ].filter(Boolean);

  return (
    <div
      style={{
        ...cssVars,
        fontFamily: BODY_FONT,
        backgroundColor: 'var(--qr-bg)',
        color: 'var(--qr-text)',
      }}
      className={`min-h-screen ${
        showOnlyMenuItems ? 'pb-10' : 'pb-28'
      } transition-colors duration-200`}
    >
      <div
        style={{ backgroundColor: 'var(--qr-bg)' }}
        className="mx-auto min-h-screen w-full max-w-lg sm:shadow-[0_0_80px_rgba(0,0,0,0.12)]"
      >
        <header ref={headerRef}>
          <div
            style={{
              backgroundColor: 'var(--qr-secondary)',
              borderColor: 'var(--qr-text)',
            }}
            className="relative border-b-2 px-4 pb-5 pt-5"
          >
            <div className="flex items-start justify-between gap-3">
              {tableLabel ? (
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
                  Table {tableLabel}
                  {tableCapacity > 0 && (
                    <span className="inline-flex items-center gap-1 opacity-75">
                      · <MdPeople size={13} /> {tableCapacity}
                    </span>
                  )}
                </span>
              ) : !showOnlyMenuItems ? (
                renderOrderTypeToggle({ tone: 'light', pill: shape.buttonStyle === 'pill' })
              ) : (
                <span />
              )}

              {!showOnlyMenuItems && (
                <button
                  type="button"
                  onClick={onNavigateOrders}
                  title="My orders"
                  style={{
                    backgroundColor: 'var(--qr-surface)',
                    borderColor: 'var(--qr-text)',
                    borderRadius: cardRadius,
                    color: 'var(--qr-text)',
                    boxShadow: '2px 2px 0 var(--qr-text)',
                  }}
                  className="inline-flex h-9 items-center gap-1.5 border-2 px-3 text-[12px] font-bold uppercase tracking-wide transition active:translate-x-[1px] active:translate-y-[1px]"
                >
                  <HiOutlineClock size={15} />
                  Orders
                </button>
              )}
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
                  className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden border-2 text-2xl text-white"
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
                className="min-w-0 text-[2.85rem] uppercase leading-[0.88] tracking-[-0.02em]"
              >
                {name}
              </h1>
            </div>

            {layout.showLogo && tagline && (
              <p className="mt-3 max-w-[19rem] text-[14px] font-semibold leading-snug">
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

          <RoasteryMarquee
            tableLabel={tableLabel}
            tableCapacity={tableCapacity}
          />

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

        {/* Sticky Category, Veg & Search Bar */}
        <div
          style={{
            backgroundColor: 'var(--qr-bg)',
            borderColor: 'var(--qr-text)',
          }}
          className={`sticky top-0 z-40 mt-5 border-y-2 backdrop-blur-md transition-shadow duration-200 ${
            stuck ? 'shadow-[0_6px_16px_-10px_rgba(0,0,0,0.28)]' : ''
          }`}
        >
          {searchOpen ? (
            <div className="flex items-center gap-2 px-4 py-2.5">
              <div className="relative flex-1">
                <HiOutlineSearch
                  size={16}
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                    borderColor: 'var(--qr-text)',
                    borderRadius: cardRadius,
                  }}
                  className="w-full border-2 py-2 pl-9 pr-4 text-sm font-medium outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                style={{
                  backgroundColor: 'var(--qr-surface)',
                  borderColor: 'var(--qr-text)',
                  borderRadius: cardRadius,
                  color: 'var(--qr-text)',
                }}
                className="flex h-10 w-10 items-center justify-center border-2"
                aria-label="Close search"
              >
                <HiX size={18} />
              </button>
            </div>
          ) : (
            <div className="flex h-14 items-center gap-2 pl-4">
              <div
                ref={tabsRef}
                style={{
                  scrollbarWidth: 'none',
                  maskImage:
                    'linear-gradient(to right, #000 calc(100% - 2.5rem), transparent)',
                  WebkitMaskImage:
                    'linear-gradient(to right, #000 calc(100% - 2.5rem), transparent)',
                }}
                className="no-scrollbar relative flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pr-8"
              >
                {categories.map((cat) => {
                  const isActive = currentCategory === cat._id;
                  return (
                    <button
                      key={cat._id}
                      type="button"
                      ref={isActive ? activeTabRef : null}
                      onClick={() => handleSelect(cat._id)}
                      style={{
                        fontFamily: DISPLAY_FONT,
                        borderColor: 'var(--qr-text)',
                        borderRadius: cardRadius,
                        backgroundColor: isActive
                          ? 'var(--qr-text)'
                          : 'var(--qr-surface)',
                        color: isActive ? 'var(--qr-bg)' : 'var(--qr-text)',
                        boxShadow: isActive ? 'none' : '2px 2px 0 var(--qr-text)',
                      }}
                      className="inline-flex h-9 shrink-0 items-center whitespace-nowrap border-2 px-3 text-[13px] uppercase leading-none tracking-wide transition active:scale-95"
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
                    aria-pressed={vegOnly}
                    onClick={() => setVegOnly((v) => !v)}
                    style={{
                      borderColor: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
                      borderRadius: cardRadius,
                      backgroundColor: vegOnly
                        ? '#0A8A3E'
                        : 'var(--qr-surface)',
                      color: vegOnly ? '#FFFFFF' : 'var(--qr-text)',
                    }}
                    className="flex h-9 items-center gap-1.5 border-2 px-2.5 text-[12px] font-semibold leading-none transition active:scale-95"
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        vegOnly ? 'bg-white' : 'bg-[#0A8A3E]'
                      }`}
                    />
                    {vegOnly ? 'Veg only' : 'Veg'}
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Search the menu"
                  onClick={() => setSearchOpen(true)}
                  style={{
                    borderColor: 'var(--qr-text)',
                    borderRadius: cardRadius,
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                  }}
                  className="flex h-9 w-9 items-center justify-center border-2 transition active:scale-95"
                >
                  <HiOutlineSearch size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Menu Sections */}
        <div className="px-4 pb-10">
          {searchQuery && visibleMenu.length > 0 && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="pt-4 text-xs font-medium"
            >
              {visibleMenu.reduce((n, c) => n + (c.items?.length || 0), 0)}{' '}
              results for “{searchQuery}”
            </p>
          )}

          {visibleMenu.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--qr-surface)',
                borderColor: 'var(--qr-text)',
                borderRadius: cardRadius,
                boxShadow: '4px 4px 0 var(--qr-text)',
              }}
              className="mt-8 flex flex-col items-center border-2 px-6 py-14 text-center"
            >
              <span className="text-5xl">🍽️</span>
              <p
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-3 text-sm font-semibold"
              >
                {searchQuery || vegOnly
                  ? 'No dishes match your filters'
                  : 'Menu is empty'}
              </p>
              {(searchQuery || vegOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setVegOnly(false);
                    setSearchQuery('');
                  }}
                  style={{
                    borderColor: 'var(--qr-text)',
                    backgroundColor: 'var(--qr-primary)',
                    borderRadius: cardRadius,
                    boxShadow: '3px 3px 0 var(--qr-text)',
                  }}
                  className="mt-4 border-2 px-4 py-2 text-xs font-bold uppercase text-white"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            visibleMenu.map((category) => (
              <section
                key={category._id}
                ref={(el) => {
                  sectionRefs.current[category._id] = el;
                }}
                className="scroll-mt-28 pt-7"
              >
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
                    {category.name}
                  </h2>
                  <span
                    style={{ backgroundColor: 'var(--qr-text)' }}
                    className="h-0.5 flex-1"
                  />
                  <span
                    style={{ color: 'var(--qr-text-muted)' }}
                    className="text-[11px] font-bold uppercase tracking-wider"
                  >
                    {category.items?.length} items
                  </span>
                </div>

                <div className={isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-4'}>
                  {category.items?.map((item) => (
                    <RoasteryItemCard
                      key={item._id}
                      item={item}
                      designConfig={safeConfig}
                      showOnlyMenuItems={showOnlyMenuItems}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      </div>

      {!showOnlyMenuItems && (
        <CartBar
          buttonStyle={shape.buttonStyle}
          decimals={3}
          variant="roastery"
        />
      )}
    </div>
  );
}
