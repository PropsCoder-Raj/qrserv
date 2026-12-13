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
import SundaeItemCard from '../SundaeItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';

const DISPLAY_FONT = '"Fredoka", "Bricolage Grotesque", sans-serif';

export default function SundaeMenuTheme({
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
      : shape.borderRadius === 'soft'
        ? '14px'
        : '22px';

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
        className="mx-auto min-h-screen w-full max-w-lg sm:shadow-[0_0_80px_rgba(219,39,119,0.12)]"
      >
        <header ref={headerRef}>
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
              <div className="absolute inset-x-4 top-4 flex items-center justify-between gap-2">
                {tableLabel ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-slate-800 shadow-xs backdrop-blur">
                    <MdTableBar size={13} />
                    Table {tableLabel}
                    {tableCapacity > 0 && (
                      <span className="inline-flex items-center gap-1 opacity-75">
                        · <MdPeople size={13} /> {tableCapacity}
                      </span>
                    )}
                  </span>
                ) : !showOnlyMenuItems ? (
                  renderOrderTypeToggle({ tone: 'dark', pill: true })
                ) : (
                  <span />
                )}

                {!showOnlyMenuItems && (
                  <button
                    type="button"
                    onClick={onNavigateOrders}
                    title="My orders"
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/90 px-3 text-[12px] font-bold text-slate-800 shadow-xs backdrop-blur transition active:scale-95"
                  >
                    <HiOutlineClock size={15} />
                    Orders
                  </button>
                )}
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
                <div className="mb-3 flex items-center justify-between gap-2">
                  {tableLabel ? (
                    <span
                      style={{
                        backgroundColor: 'var(--qr-secondary)',
                        color: 'var(--qr-text)',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
                    >
                      <MdTableBar size={13} />
                      Table {tableLabel}
                      {tableCapacity > 0 && (
                        <span className="inline-flex items-center gap-1 opacity-75">
                          · {tableCapacity}
                        </span>
                      )}
                    </span>
                  ) : !showOnlyMenuItems ? (
                    renderOrderTypeToggle({ tone: 'light', pill: true })
                  ) : (
                    <span />
                  )}

                  {!showOnlyMenuItems && (
                    <button
                      type="button"
                      onClick={onNavigateOrders}
                      title="My orders"
                      style={{
                        backgroundColor: 'var(--qr-bg)',
                        borderColor: 'var(--qr-border)',
                      }}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11px] font-bold transition active:scale-95"
                    >
                      <HiOutlineClock size={14} />
                      Orders
                    </button>
                  )}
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
                className="text-[1.95rem] font-bold leading-tight"
              >
                {name}
              </h1>

              {layout.showLogo && tagline && (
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
          className={`sticky top-0 z-40 mt-4 border-b backdrop-blur-md transition-shadow duration-200 ${
            stuck ? 'shadow-[0_10px_24px_-16px_rgba(219,39,119,0.28)]' : ''
          }`}
        >
          {searchOpen ? (
            <div className="flex items-center gap-2 px-4 py-2.5">
              <div className="relative flex-1">
                <HiOutlineSearch
                  size={16}
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2"
                />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search sweet & savory dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-text)',
                    borderColor: 'var(--qr-border)',
                  }}
                  className="w-full rounded-full border py-2 pl-9 pr-4 text-sm outline-none"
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
                        backgroundColor: isActive
                          ? 'var(--qr-primary)'
                          : 'var(--qr-surface)',
                        color: isActive ? '#FFFFFF' : 'var(--qr-text-muted)',
                        borderColor: isActive
                          ? 'var(--qr-primary)'
                          : 'var(--qr-border)',
                      }}
                      className="inline-flex h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-[12.5px] font-semibold leading-none transition active:scale-95"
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
                        ? 'rgba(10,138,62,0.12)'
                        : 'var(--qr-surface)',
                      color: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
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
                borderColor: 'var(--qr-border)',
                borderRadius: cardRadius,
              }}
              className="mt-8 flex flex-col items-center border px-6 py-14 text-center"
            >
              <span className="text-5xl">🍨</span>
              <p
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-3 text-sm font-medium"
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
                  style={{ backgroundColor: 'var(--qr-primary)' }}
                  className="mt-4 rounded-full px-5 py-2 text-xs font-bold text-white"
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
                className="scroll-mt-28 pt-6"
              >
                <div className="mb-3 flex items-center justify-between">
                  <h2
                    style={{ fontFamily: DISPLAY_FONT }}
                    className="text-[1.45rem] font-bold"
                  >
                    {category.name}
                  </h2>
                  <span
                    style={{
                      backgroundColor: 'var(--qr-secondary)',
                      color: 'var(--qr-text)',
                    }}
                    className="rounded-full px-2.5 py-0.5 text-[11px] font-bold"
                  >
                    {category.items?.length} items
                  </span>
                </div>

                <div className={isGrid ? 'grid grid-cols-2 gap-3' : 'space-y-3'}>
                  {category.items?.map((item) => (
                    <SundaeItemCard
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

      {!showOnlyMenuItems && <CartBar buttonStyle="pill" decimals={3} />}
    </div>
  );
}
