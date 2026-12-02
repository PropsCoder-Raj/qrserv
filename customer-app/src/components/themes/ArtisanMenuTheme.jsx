import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  HiOutlineSearch,
  HiX,
  HiOutlineLocationMarker,
  HiOutlineBell,
  HiOutlineClock,
} from 'react-icons/hi';
import { MdTableBar, MdPeople } from 'react-icons/md';
import ArtisanItemCard from '../ArtisanItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  resolveAssetUrl,
} from '../../utils/designTheme';

function FloatingAction({ onClick, disabled, title, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition active:scale-95 disabled:opacity-50"
    >
      {children}
    </button>
  );
}

export default function ArtisanMenuTheme({
  designConfig,
  restaurantName,
  restaurantLogo,
  restaurantDescription,
  crNumber,
  receiptHeaderNote,
  gstNo,
  vatNo,
  hasTable,
  tableId,
  tableNumber,
  tableCapacity,
  renderOrderTypeToggle,
  waiterCooldown,
  callingWaiter,
  handleCallWaiter,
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
  const safeConfig = useMemo(() => mergeClassicConfig(designConfig), [designConfig]);
  const cssVars = useMemo(() => buildClassicCssVars(safeConfig), [safeConfig]);
  const { layout, shape, branding } = safeConfig;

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
    if (!container || !el) return;
    container.scrollTo({
      left: el.offsetLeft - container.offsetWidth / 2 + el.offsetWidth / 2,
      behavior: 'smooth',
    });
  }, [currentCategory]);

  const handleSelect = (id) => {
    // Ignore scroll-spy updates while the smooth scroll triggered by the tap is running.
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
            .map((cat) => ({ ...cat, items: (cat.items || []).filter((i) => i.isVeg) }))
            .filter((cat) => cat.items.length > 0)
        : filteredMenu,
    [filteredMenu, vegOnly],
  );

  const tagline = receiptHeaderNote || restaurantDescription || '';
  const logoSrc = resolveAssetUrl(branding.logoUrl || restaurantLogo);
  const coverSrc = resolveAssetUrl(branding.backgroundImageUrl);
  const name = restaurantName || 'Menu';
  const showHeaderActions = hasTable || !showOnlyMenuItems;
  const actions = showHeaderActions ? (
    <div
      className={`absolute right-4 flex items-center gap-2 ${
        layout.showBanner ? 'top-4' : 'top-8'
      }`}
    >
      {hasTable && (
        <FloatingAction
          onClick={handleCallWaiter}
          disabled={waiterCooldown || callingWaiter}
          title={waiterCooldown ? 'Waiter has been notified' : 'Call waiter'}
        >
          <HiOutlineBell size={18} />
        </FloatingAction>
      )}
      {!showOnlyMenuItems && (
        <FloatingAction onClick={onNavigateOrders} title="My orders">
          <HiOutlineClock size={18} />
        </FloatingAction>
      )}
    </div>
  ) : null;
  const tableLabel = tableNumber ? `#${tableNumber}` : tableId ? `#${tableId.slice(-4)}` : '';

  return (
    <div
      style={{
        ...cssVars,
        fontFamily: 'var(--qr-font)',
        backgroundColor: 'var(--qr-bg)',
        color: 'var(--qr-text)',
      }}
      className={`min-h-screen ${showOnlyMenuItems ? 'pb-10' : 'pb-28'} transition-colors duration-200`}
    >
      <div
        style={{ backgroundColor: 'var(--qr-bg)' }}
        className="mx-auto min-h-screen w-full max-w-lg sm:shadow-[0_0_80px_rgba(0,0,0,0.12)]"
      >
        <header ref={headerRef}>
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
                  {layout.showLogo && tagline && (
                    <p style={{ color: 'var(--qr-text-muted)' }} className="mt-1 text-sm">
                      {tagline}
                    </p>
                  )}
                </div>
              </div>

              {(tableLabel || !showOnlyMenuItems || crNumber || gstNo || vatNo) && (
                <div
                  style={{ borderColor: 'var(--qr-border)', color: 'var(--qr-text-muted)' }}
                  className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-dashed pt-3.5 text-[12.5px]"
                >
                  {tableLabel ? (
                    <>
                      <span
                        style={{ color: 'var(--qr-text)' }}
                        className="inline-flex items-center gap-1.5 font-medium"
                      >
                        <MdTableBar size={15} />
                        Table {tableLabel}
                      </span>
                      {tableCapacity > 0 && (
                        <span className="inline-flex items-center gap-1.5">
                          <MdPeople size={15} />
                          {tableCapacity} seats
                        </span>
                      )}
                    </>
                  ) : (
                    !showOnlyMenuItems && renderOrderTypeToggle({ tone: 'light' })
                  )}
                  {[
                    crNumber && `CR No.: ${crNumber}`,
                    gstNo && `GST No.: ${gstNo}`,
                    vatNo && `VAT No.: ${vatNo}`,
                  ]
                    .filter(Boolean)
                    .map((text) => (
                      <span key={text} className="inline-flex items-center gap-1.5">
                        <HiOutlineLocationMarker size={13} />
                        {text}
                      </span>
                    ))}
                </div>
              )}
            </div>
          </div>
        </header>

        <div
          style={{
            backgroundColor: 'var(--qr-bg)',
            borderColor: 'var(--qr-border)',
          }}
          className={`sticky top-0 z-40 mt-5 border-b transition-shadow duration-200 ${
            stuck ? 'shadow-[0_8px_20px_-14px_rgba(0,0,0,0.35)]' : ''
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
                  }}
                  className="w-full rounded-full border py-2.5 pl-9 pr-4 text-sm outline-none"
                />
              </div>
              <button
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery('');
                }}
                style={{ color: 'var(--qr-text-muted)' }}
                className="flex h-9 w-9 items-center justify-center rounded-full"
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
                className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pr-8"
              >
                {categories.map((cat) => {
                  const isActive = currentCategory === cat._id;
                  return (
                    <button
                      key={cat._id}
                      ref={isActive ? activeTabRef : null}
                      onClick={() => handleSelect(cat._id)}
                      style={{
                        backgroundColor: isActive ? 'var(--qr-text)' : 'transparent',
                        color: isActive ? 'var(--qr-bg)' : 'var(--qr-text-muted)',
                      }}
                      className="inline-flex h-10 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[13px] font-medium leading-none transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                      backgroundColor: vegOnly ? 'rgba(10,138,62,0.1)' : 'var(--qr-surface)',
                      color: vegOnly ? '#0A8A3E' : 'var(--qr-text)',
                    }}
                    className="flex h-10 items-center gap-1.5 rounded-full border px-3 text-[12px] font-semibold leading-none transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                  className="flex h-10 w-10 items-center justify-center rounded-full border transition active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <HiOutlineSearch size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="px-4 pb-10">
          {searchQuery && visibleMenu.length > 0 && (
            <p style={{ color: 'var(--qr-text-muted)' }} className="pt-4 text-xs">
              {visibleMenu.reduce((n, c) => n + (c.items?.length || 0), 0)} results for “
              {searchQuery}”
            </p>
          )}
          {visibleMenu.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center">
              <span className="text-5xl">🍽️</span>
              <p style={{ color: 'var(--qr-text-muted)' }} className="mt-3 text-sm">
                {searchQuery || vegOnly ? 'No dishes match your filters' : 'Menu is empty'}
              </p>
              {(searchQuery || vegOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setVegOnly(false);
                    setSearchQuery('');
                  }}
                  style={{
                    borderColor: 'var(--qr-border)',
                    backgroundColor: 'var(--qr-surface)',
                    color: 'var(--qr-primary)',
                  }}
                  className="mt-4 rounded-full border px-4 py-2 text-xs font-semibold"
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
                <div className="flex items-baseline justify-between pb-1 pt-2">
                  <h2
                    style={{ fontFamily: 'var(--qr-font-display)' }}
                    className="text-[1.55rem] font-medium"
                  >
                    {category.name}
                  </h2>
                  <span style={{ color: 'var(--qr-text-muted)' }} className="text-xs">
                    {category.items?.length} items
                  </span>
                </div>
                <div>
                  {category.items?.map((item) => (
                    <ArtisanItemCard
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

      {!showOnlyMenuItems && <CartBar buttonStyle={shape.buttonStyle} />}
    </div>
  );
}
