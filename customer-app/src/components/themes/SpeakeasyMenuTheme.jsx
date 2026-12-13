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
import SpeakeasyItemCard from '../SpeakeasyItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';

const DISPLAY_FONT = '"Cinzel", "Playfair", Georgia, serif';

export default function SpeakeasyMenuTheme({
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

  const isPill = shape.buttonStyle === 'pill';
  const cardRadius =
    shape.borderRadius === 'none'
      ? '0px'
      : shape.borderRadius === 'rounded'
        ? '10px'
        : '4px';
  const buttonRadius = isPill ? '9999px' : cardRadius;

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
      icon: <HiOutlineIdentification size={13} className="shrink-0" />,
      text: `CR No.: ${crNumber}`,
    },
    gstNo && {
      key: 'gst',
      icon: <HiOutlineReceiptTax size={13} className="shrink-0" />,
      text: `GST No.: ${gstNo}`,
    },
    vatNo && {
      key: 'vat',
      icon: <HiOutlineBadgeCheck size={13} className="shrink-0" />,
      text: `VAT No.: ${vatNo}`,
    },
  ].filter(Boolean);

  const brassHairline = 'color-mix(in srgb, var(--qr-primary) 42%, transparent)';

  return (
    <div
      style={{
        ...cssVars,
        fontFamily: 'var(--qr-font)',
        backgroundColor: 'var(--qr-bg)',
        color: 'var(--qr-text)',
      }}
      className={`min-h-screen ${
        showOnlyMenuItems ? 'pb-10' : 'pb-28'
      } transition-colors duration-200`}
    >
      <div
        style={{ backgroundColor: 'var(--qr-bg)' }}
        className="mx-auto min-h-screen w-full max-w-lg sm:shadow-[0_0_80px_rgba(0,0,0,0.45)]"
      >
        <header ref={headerRef} className="p-4 pb-0">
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
                {tableLabel ? (
                  <span
                    style={{
                      borderColor: brassHairline,
                      color: 'var(--qr-primary)',
                    }}
                    className="inline-flex items-center gap-1.5 border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
                  >
                    <MdTableBar size={12} />
                    Table {tableLabel}
                    {tableCapacity > 0 && (
                      <span className="inline-flex items-center gap-1 opacity-80">
                        · <MdPeople size={12} /> {tableCapacity}
                      </span>
                    )}
                  </span>
                ) : !showOnlyMenuItems ? (
                  renderOrderTypeToggle({ tone: 'dark', pill: isPill })
                ) : (
                  <span />
                )}

                {!showOnlyMenuItems && (
                  <button
                    type="button"
                    onClick={onNavigateOrders}
                    title="My orders"
                    style={{
                      borderColor: brassHairline,
                      color: 'var(--qr-primary)',
                      borderRadius: buttonRadius,
                    }}
                    className="inline-flex h-8 items-center gap-1.5 border px-2.5 text-[10.5px] font-bold uppercase tracking-[0.16em] transition active:scale-95"
                  >
                    <HiOutlineClock size={13} />
                    Orders
                  </button>
                )}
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
                className="mt-3.5 text-[1.95rem] font-bold uppercase leading-[1.08] tracking-[0.08em]"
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

              {layout.showLogo && tagline && (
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
          className={`sticky top-0 z-40 mt-4 border-y backdrop-blur-md transition-shadow duration-200 ${
            stuck ? 'shadow-[0_10px_28px_-14px_rgba(0,0,0,0.8)]' : ''
          }`}
        >
          {searchOpen ? (
            <div className="flex items-center gap-2 px-4 py-2.5">
              <div className="relative flex-1">
                <HiOutlineSearch
                  size={15}
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search the lounge menu..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                    borderColor: brassHairline,
                    borderRadius: cardRadius,
                  }}
                  className="w-full border py-2 pl-9 pr-4 text-sm outline-none"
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
                  borderColor: brassHairline,
                  borderRadius: buttonRadius,
                  color: 'var(--qr-text)',
                }}
                className="flex h-9 w-9 items-center justify-center border"
                aria-label="Close search"
              >
                <HiX size={15} />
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
                        borderColor: isActive
                          ? 'var(--qr-primary)'
                          : brassHairline,
                        borderRadius: buttonRadius,
                        backgroundColor: isActive
                          ? 'var(--qr-primary)'
                          : 'transparent',
                        color: isActive ? '#0E1B17' : 'var(--qr-text-muted)',
                      }}
                      className="inline-flex h-8.5 shrink-0 items-center whitespace-nowrap border px-3 text-[11px] font-bold uppercase leading-none tracking-[0.14em] transition active:scale-95"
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
                      borderColor: vegOnly ? '#0A8A3E' : brassHairline,
                      borderRadius: buttonRadius,
                      backgroundColor: vegOnly
                        ? 'rgba(10,138,62,0.18)'
                        : 'var(--qr-surface)',
                      color: vegOnly ? '#4ADE80' : 'var(--qr-text)',
                    }}
                    className="flex h-8.5 items-center gap-1.5 border px-2.5 text-[11px] font-semibold uppercase leading-none tracking-wider transition active:scale-95"
                  >
                    <span className="h-2 w-2 rounded-full bg-[#0A8A3E]" />
                    {vegOnly ? 'Veg only' : 'Veg'}
                  </button>
                )}

                <button
                  type="button"
                  aria-label="Search the menu"
                  onClick={() => setSearchOpen(true)}
                  style={{
                    borderColor: brassHairline,
                    borderRadius: buttonRadius,
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                  }}
                  className="flex h-8.5 w-8.5 items-center justify-center border transition active:scale-95"
                >
                  <HiOutlineSearch size={15} />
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
              className="pt-4 text-xs"
            >
              {visibleMenu.reduce((n, c) => n + (c.items?.length || 0), 0)}{' '}
              results for “{searchQuery}”
            </p>
          )}

          {visibleMenu.length === 0 ? (
            <div
              style={{
                backgroundColor: 'var(--qr-surface)',
                borderColor: brassHairline,
                borderRadius: cardRadius,
              }}
              className="mt-8 flex flex-col items-center border px-6 py-14 text-center"
            >
              <span className="text-5xl">🍸</span>
              <p
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-3 text-sm"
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
                    borderColor: 'var(--qr-primary)',
                    color: 'var(--qr-primary)',
                    borderRadius: buttonRadius,
                  }}
                  className="mt-4 border px-4 py-2 text-xs font-bold uppercase tracking-widest"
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
                    ◆ {category.name} ◆
                  </h2>
                  <span
                    style={{ backgroundColor: brassHairline }}
                    className="h-px flex-1"
                  />
                </div>

                <div
                  className={
                    isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-3.5'
                  }
                >
                  {category.items?.map((item) => (
                    <SpeakeasyItemCard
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
          variant="speakeasy"
        />
      )}
    </div>
  );
}
