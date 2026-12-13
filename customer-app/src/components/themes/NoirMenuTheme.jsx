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
import NoirItemCard from '../NoirItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';

const DISPLAY_FONT = '"Cormorant Garamond", Georgia, serif';

export default function NoirMenuTheme({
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
        ? '12px'
        : '4px';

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
        <header ref={headerRef} className="relative">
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

            {!showOnlyMenuItems && (
              <div className="absolute right-4 top-4">
                <button
                  type="button"
                  onClick={onNavigateOrders}
                  title="My orders"
                  className="inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/55 px-3 text-[12px] font-semibold text-white backdrop-blur transition active:scale-95"
                >
                  <HiOutlineClock size={14} />
                  Orders
                </button>
              </div>
            )}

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

              {tableLabel && (
                <p
                  style={{ color: 'var(--qr-primary)' }}
                  className="text-[10.5px] font-medium uppercase tracking-[0.32em]"
                >
                  Table {tableLabel}
                </p>
              )}

              <h1
                style={{ fontFamily: DISPLAY_FONT }}
                className="mt-2.5 text-[3.15rem] font-semibold leading-[0.95]"
              >
                {name}
              </h1>

              <div
                style={{ backgroundColor: 'var(--qr-primary)' }}
                className="mx-auto mt-3.5 h-px w-12"
              />

              {layout.showLogo && tagline && (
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
            className="flex flex-wrap items-center justify-center gap-4 px-6 pt-4 text-[11px] uppercase tracking-[0.16em]"
          >
            {tableLabel ? (
              <>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    style={{ backgroundColor: 'var(--qr-primary)' }}
                    className="h-1.5 w-1.5 rounded-full"
                  />
                  <MdTableBar size={13} />
                  Table {tableLabel}
                </span>
                {tableCapacity > 0 && (
                  <>
                    <span
                      style={{ backgroundColor: 'var(--qr-border)' }}
                      className="h-3 w-px"
                    />
                    <span className="inline-flex items-center gap-1.5">
                      <MdPeople size={13} />
                      {tableCapacity} seats
                    </span>
                  </>
                )}
              </>
            ) : !showOnlyMenuItems ? (
              renderOrderTypeToggle({
                tone: 'dark',
                pill: shape.buttonStyle === 'pill',
              })
            ) : null}
          </div>
        </header>

        {/* Sticky Underline Tabs + Veg + Search */}
        <div
          style={{
            backgroundColor: 'color-mix(in srgb, var(--qr-bg) 95%, transparent)',
            borderColor: 'var(--qr-border)',
          }}
          className={`sticky top-0 z-40 mt-6 border-b backdrop-blur-md transition-shadow duration-200 ${
            stuck ? 'shadow-[0_10px_28px_-14px_rgba(0,0,0,0.8)]' : ''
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
                    borderColor: 'var(--qr-border)',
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
                  borderColor: 'var(--qr-border)',
                  color: 'var(--qr-text)',
                }}
                className="flex h-9 w-9 items-center justify-center rounded-full border"
                aria-label="Close search"
              >
                <HiX size={16} />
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
                className="no-scrollbar relative flex min-w-0 flex-1 items-center gap-6 overflow-x-auto pr-8"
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
                        borderColor: isActive
                          ? 'var(--qr-primary)'
                          : 'transparent',
                        color: isActive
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
                    aria-pressed={vegOnly}
                    onClick={() => setVegOnly((v) => !v)}
                    style={{
                      borderColor: vegOnly ? '#0A8A3E' : 'var(--qr-border)',
                      backgroundColor: vegOnly
                        ? 'rgba(10,138,62,0.18)'
                        : 'var(--qr-surface)',
                      color: vegOnly ? '#4ADE80' : 'var(--qr-text)',
                    }}
                    className="flex h-9 items-center gap-1.5 rounded-full border px-2.5 text-[12px] font-semibold leading-none transition active:scale-95"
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
                    borderColor: 'var(--qr-border)',
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                  }}
                  className="flex h-9 w-9 items-center justify-center rounded-full border transition active:scale-95"
                >
                  <HiOutlineSearch size={15} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Menu Sections */}
        <div className="px-5 pb-10">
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
            <div className="flex flex-col items-center py-20 text-center">
              <span className="text-5xl">🍽️</span>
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
                  }}
                  className="mt-4 border px-4 py-2 text-xs font-bold uppercase tracking-wider"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            visibleMenu.map((category, idx) => (
              <section
                key={category._id}
                ref={(el) => {
                  sectionRefs.current[category._id] = el;
                }}
                className="scroll-mt-28 pt-10"
              >
                <div className="pb-5 text-center">
                  <p
                    style={{ color: 'var(--qr-text-muted)' }}
                    className="text-[10px] uppercase tracking-[0.3em]"
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h2
                    style={{ fontFamily: DISPLAY_FONT }}
                    className="mt-1.5 text-[2.1rem] font-semibold italic leading-none"
                  >
                    {category.name}
                  </h2>
                </div>

                <div
                  className={isGrid ? 'grid grid-cols-2 gap-3.5' : 'space-y-7'}
                >
                  {category.items?.map((item) => (
                    <NoirItemCard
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
          variant="noir"
        />
      )}
    </div>
  );
}
