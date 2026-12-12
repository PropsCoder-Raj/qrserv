import { useMemo, useRef, useState } from 'react';
import {
  HiOutlineSearch,
  HiX,
  HiOutlineLocationMarker,
  HiOutlineClock,
} from 'react-icons/hi';
import { MdTableBar, MdPeople } from 'react-icons/md';
import CategoryTabs from '../CategoryTabs';
import MenuItemCard from '../MenuItemCard';
import CartBar from '../CartBar';
import {
  buildClassicCssVars,
  mergeClassicConfig,
  buildHeaderBackground,
  resolveAssetUrl,
} from '../../utils/designTheme';

const RUBIK_FONT_STACK = '"Rubik", system-ui, -apple-system, sans-serif';

export default function ClassicMenuTheme({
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
  orderType,
  renderOrderTypeToggle,
  onNavigateOrders,
  searchQuery,
  setSearchQuery,
  categories,
  filteredMenu,
  sectionRefs,
  showOnlyMenuItems = false,
}) {
  const menuTopRef = useRef(null);
  const safeConfig = useMemo(
    () => mergeClassicConfig(designConfig),
    [designConfig],
  );
  const cssVars = useMemo(
    () => buildClassicCssVars(safeConfig),
    [safeConfig],
  );

  const [selectedCategory, setSelectedCategory] = useState('all');

  const { layout, shape, branding } = safeConfig;
  const isGrid = layout.itemViewMode === 'grid';
  const tagline = receiptHeaderNote || restaurantDescription || '';
  const logoSrc = resolveAssetUrl(branding.logoUrl || restaurantLogo);
  const backgroundSrc = resolveAssetUrl(branding.backgroundImageUrl);
  const isOutline = shape.buttonStyle === 'outline';
  const iconButtonStyle = {
    backgroundColor: isOutline ? 'transparent' : 'var(--qr-bg)',
    color: 'var(--qr-text-muted)',
    borderRadius: 'var(--qr-btn-radius)',
    border: '1px solid var(--qr-border)',
  };

  const tabs = useMemo(
    () =>
      categories.length > 0
        ? [{ _id: 'all', name: 'All' }, ...categories]
        : [],
    [categories],
  );

  const effectiveCategory =
    selectedCategory !== 'all' &&
    categories.some((c) => c._id === selectedCategory)
      ? selectedCategory
      : 'all';

  const visibleMenu = useMemo(
    () =>
      effectiveCategory === 'all'
        ? filteredMenu
        : filteredMenu.filter((cat) => cat._id === effectiveCategory),
    [filteredMenu, effectiveCategory],
  );

  const handleTabSelect = (catId) => {
    setSelectedCategory(catId);
    if (catId === 'all') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const menuEl = menuTopRef.current;
    if (menuEl && menuEl.getBoundingClientRect().top < 0) {
      menuEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const registrationLines = [
    crNumber && `CR No.: ${crNumber}`,
    gstNo && `GST No.: ${gstNo}`,
    vatNo && `VAT No.: ${vatNo}`,
  ].filter(Boolean);

  const tableLabel = tableNumber
    ? `#${tableNumber}`
    : tableId
      ? `#${tableId.slice(-4)}`
      : '';

  return (
    <div
      style={{
        ...cssVars,
        '--qr-font': RUBIK_FONT_STACK,
        '--font-sans': RUBIK_FONT_STACK,
        fontFamily: 'var(--qr-font)',
        backgroundColor: 'var(--qr-bg)',
        color: 'var(--qr-text)',
      }}
      className={`relative flex min-h-screen flex-col ${
        showOnlyMenuItems ? 'pb-8' : 'pb-24'
      } transition-colors duration-200`}
    >
      {/* Header / Banner */}
      {restaurantName && layout.showBanner && (
        <header
          style={{
            ...buildHeaderBackground(backgroundSrc, 'banner'),
          }}
          className="relative overflow-hidden px-4 py-4 text-white"
        >
          <div
            className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20"
            style={{ backgroundColor: '#FFFFFF' }}
          />
          <div className="mx-auto max-w-4xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {layout.showLogo && (
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden border border-white/25 bg-white/20 text-base font-bold text-white backdrop-blur-sm"
                    style={{ borderRadius: 'var(--qr-radius-sm)' }}
                  >
                    {logoSrc ? (
                      <img
                        src={logoSrc}
                        alt={restaurantName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      restaurantName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <HiOutlineLocationMarker
                      size={15}
                      className="shrink-0 opacity-90"
                    />
                    <h1 className="truncate text-base font-bold tracking-tight">
                      {restaurantName}
                    </h1>
                  </div>
                  {layout.showLogo && tagline && (
                    <p className="mt-0.5 line-clamp-1 text-xs text-white/85">
                      {tagline}
                    </p>
                  )}
                  {registrationLines.length > 0 && (
                    <div className="mt-0.5 space-y-0.5 text-[11px] text-white/80">
                      {registrationLines.map((line) => (
                        <p key={line} className="truncate">
                          {line}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {(tableNumber || tableId) && (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <span
                    className="inline-flex shrink-0 items-center gap-1 bg-white/20 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                    style={{ borderRadius: 'var(--qr-btn-radius)' }}
                  >
                    <MdTableBar size={13} />
                    Table {tableLabel}
                  </span>
                  {tableCapacity > 0 && (
                    <span
                      className="inline-flex shrink-0 items-center gap-1 bg-white/20 px-2 py-1 text-[11px] font-medium text-white backdrop-blur-sm"
                      style={{ borderRadius: 'var(--qr-btn-radius)' }}
                    >
                      <MdPeople size={13} />
                      {tableCapacity} Seats
                    </span>
                  )}
                </div>
              )}
            </div>

            {!tableId && !showOnlyMenuItems && (
              <div className="mt-3 flex items-center justify-between gap-2">
                {renderOrderTypeToggle()}
              </div>
            )}
          </div>
        </header>
      )}

      {restaurantName && !layout.showBanner && (
        <header
          style={{
            backgroundColor: 'var(--qr-surface)',
            ...buildHeaderBackground(backgroundSrc, 'surface'),
            borderColor: 'var(--qr-border)',
          }}
          className="border-b px-4 py-3"
        >
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              {layout.showLogo && (
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden text-xs font-bold text-white"
                  style={{
                    backgroundColor: 'var(--qr-primary)',
                    borderRadius: 'var(--qr-radius-sm)',
                  }}
                >
                  {logoSrc ? (
                    <img
                      src={logoSrc}
                      alt={restaurantName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    restaurantName.slice(0, 2).toUpperCase()
                  )}
                </div>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-sm font-bold">{restaurantName}</h1>
                {layout.showLogo && tagline && (
                  <p
                    className="truncate text-[11px]"
                    style={{ color: 'var(--qr-text-muted)' }}
                  >
                    {tagline}
                  </p>
                )}
                {registrationLines.length > 0 && (
                  <div
                    className="mt-0.5 space-y-0.5 text-[10px]"
                    style={{ color: 'var(--qr-text-muted)' }}
                  >
                    {registrationLines.map((line) => (
                      <p key={line} className="truncate">
                        {line}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              {(tableNumber || tableId) && (
                <>
                  <span
                    className="inline-flex shrink-0 items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--qr-primary-soft)',
                      color: 'var(--qr-primary)',
                      borderRadius: 'var(--qr-btn-radius)',
                    }}
                  >
                    <MdTableBar size={12} />
                    Table {tableLabel}
                  </span>
                  {tableCapacity > 0 && (
                    <span
                      className="inline-flex shrink-0 items-center gap-1 px-2 py-1 text-[11px] font-semibold"
                      style={{
                        backgroundColor: 'var(--qr-primary-soft)',
                        color: 'var(--qr-primary)',
                        borderRadius: 'var(--qr-btn-radius)',
                      }}
                    >
                      <MdPeople size={12} />
                      {tableCapacity} Seats
                    </span>
                  )}
                </>
              )}
              {!tableId &&
                !showOnlyMenuItems &&
                renderOrderTypeToggle({ tone: 'light' })}
            </div>
          </div>
        </header>
      )}

      {/* Sticky Search & Category Tabs */}
      <div
        style={{
          backgroundColor: 'var(--qr-surface)',
          borderColor: 'var(--qr-border)',
        }}
        className="sticky top-0 z-40 border-b backdrop-blur-md"
      >
        <div className="mx-auto max-w-4xl">
          {!restaurantName && (tableId || !showOnlyMenuItems) && (
            <div className="flex items-center justify-between gap-2 px-4 pt-3">
              <div className="flex items-center gap-2 text-xs">
                {tableId && (
                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold"
                    style={{
                      backgroundColor: 'var(--qr-primary-soft)',
                      color: 'var(--qr-primary)',
                      borderRadius: 'var(--qr-btn-radius)',
                    }}
                  >
                    <MdTableBar size={12} />
                    Table {tableLabel}
                  </span>
                )}
                {!tableId && !showOnlyMenuItems && (
                  <span
                    style={{ color: 'var(--qr-text-muted)' }}
                    className="text-xs font-medium"
                  >
                    {orderType === 'dine_in'
                      ? 'Dine In Order'
                      : 'Takeaway Order'}
                  </span>
                )}
              </div>
              {!tableId &&
                !showOnlyMenuItems &&
                renderOrderTypeToggle({ tone: 'light' })}
            </div>
          )}

          <div
            className={`flex items-center gap-2 px-4 pt-3 ${
              tabs.length === 0 ? 'pb-3' : ''
            }`}
          >
            <div className="relative flex-1">
              <HiOutlineSearch
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: 'var(--qr-text-muted)' }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                style={{
                  backgroundColor: 'var(--qr-bg)',
                  color: 'var(--qr-text)',
                  borderColor: 'var(--qr-border)',
                  borderRadius: 'var(--qr-btn-radius)',
                }}
                className="w-full border py-2 pl-9 pr-8 text-xs outline-none transition focus:ring-1"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--qr-text-muted)' }}
                >
                  <HiX size={14} />
                </button>
              )}
            </div>

            {/* {hasTable && (
              <button
                type="button"
                onClick={handleCallWaiter}
                disabled={waiterCooldown || callingWaiter}
                title={
                  waiterCooldown ? 'Waiter has been notified' : 'Call waiter'
                }
                aria-label="Call waiter"
                style={iconButtonStyle}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center transition disabled:opacity-50"
              >
                <HiOutlineBell size={16} />
              </button>
            )} */}
            {!showOnlyMenuItems && (
              <button
                type="button"
                onClick={onNavigateOrders}
                title="Order history"
                aria-label="Order history"
                style={iconButtonStyle}
                className="flex h-[34px] w-[34px] shrink-0 items-center justify-center transition"
              >
                <HiOutlineClock size={16} />
              </button>
            )}
          </div>

          {tabs.length > 0 && (
            <CategoryTabs
              categories={tabs}
              activeId={effectiveCategory}
              onSelect={handleTabSelect}
            />
          )}
        </div>
      </div>

      {/* Menu Content */}
      <div
        ref={menuTopRef}
        className="mx-auto w-full max-w-4xl flex-1 scroll-mt-28 px-4 pt-4"
      >
        {visibleMenu.length === 0 ? (
          <div className="py-12 text-center">
            <span className="text-4xl">🍽️</span>
            <p
              className="mt-2 text-sm font-medium"
              style={{ color: 'var(--qr-text-muted)' }}
            >
              {searchQuery
                ? `No dishes match "${searchQuery}"`
                : 'Menu is empty'}
            </p>
          </div>
        ) : (
          visibleMenu.map((category) => (
            <section
              key={category._id}
              ref={(el) => {
                sectionRefs.current[category._id] = el;
              }}
              className="mb-5 scroll-mt-28"
            >
              <div className="mb-2.5 flex items-center gap-2">
                <h2 className="text-sm font-bold">{category.name}</h2>
                <span
                  className="px-2 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'var(--qr-primary-soft)',
                    color: 'var(--qr-primary)',
                    borderRadius: 'var(--qr-btn-radius)',
                  }}
                >
                  {category.items?.length || 0}
                </span>
              </div>

              <div
                className={
                  isGrid
                    ? 'grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-3'
                    : 'space-y-2.5 md:grid md:grid-cols-2 md:gap-3 md:space-y-0'
                }
              >
                {category.items?.map((item) => (
                  <MenuItemCard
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

      {/* Floating View Cart Bar */}
      {!showOnlyMenuItems && (
        <CartBar
          buttonStyle={shape.buttonStyle}
          decimals={3}
          variant="classic"
        />
      )}
    </div>
  );
}
