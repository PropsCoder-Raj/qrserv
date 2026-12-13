import { useState } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { HiPlus, HiMinus, HiOutlineClock } from 'react-icons/hi';
import { useCart } from '../contexts/CartContext';
import ItemCustomizationModal from './ItemCustomizationModal';
import {
  getMenuItemSalePrice,
  getMenuItemDiscountLabel,
} from '../utils/menuItemPricing';
import { formatCurrency } from '../utils/formatCurrency';
import { mergeClassicConfig, resolveAssetUrl } from '../utils/designTheme';

const DISPLAY_FONT = '"Cormorant Garamond", Georgia, serif';

function DietaryBadge({ isVeg, className = '' }) {
  const color = isVeg ? '#0A8A3E' : '#B42318';
  return (
    <span
      style={{ borderColor: color }}
      className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white ${className}`.trim()}
      title={isVeg ? 'Vegetarian' : 'Non-vegetarian'}
    >
      <span
        style={{ backgroundColor: color }}
        className="h-1.5 w-1.5 rounded-full"
      />
    </span>
  );
}

function DishImage({ imageSrc, name, imageLoaded, imageFailed, onLoad, onError }) {
  if (imageSrc && !imageFailed) {
    return (
      <img
        src={imageSrc}
        alt={name}
        loading="lazy"
        onLoad={onLoad}
        onError={onError}
        style={{ backgroundColor: 'var(--qr-secondary)' }}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }
  return (
    <div
      style={{
        background:
          'radial-gradient(circle at 50% 35%, color-mix(in srgb, var(--qr-primary) 22%, transparent) 0%, rgba(12,12,11,0.95) 80%)',
        color: 'var(--qr-text-muted)',
      }}
      className="flex h-full w-full items-center justify-center text-5xl"
    >
      🍽️
    </div>
  );
}

function NoirAddControl({
  qty,
  hasCustomization,
  onAdd,
  onRemove,
  buttonRadius,
  isOutline,
  compact = false,
}) {
  if (qty === 0 || hasCustomization) {
    return (
      <Motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={onAdd}
        style={{
          borderColor: 'var(--qr-primary)',
          backgroundColor: isOutline ? 'rgba(0,0,0,0.45)' : 'var(--qr-primary)',
          color: isOutline ? 'var(--qr-primary)' : '#0C0C0B',
          borderRadius: buttonRadius,
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border font-bold uppercase backdrop-blur transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          compact
            ? 'h-7 px-3 text-[11px] tracking-[0.06em]'
            : 'h-9 px-5 text-[12px] tracking-[0.08em]'
        }`}
      >
        {hasCustomization && qty > 0 ? `Add (${qty})` : 'Add'}
        {hasCustomization && <HiPlus size={compact ? 11 : 12} />}
      </Motion.button>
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
        className={`flex ${btnCls} items-center justify-center rounded-full hover:bg-black/15 active:bg-black/25`}
        aria-label="Remove one"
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
        className={`flex ${btnCls} items-center justify-center rounded-full hover:bg-black/15 active:bg-black/25`}
        aria-label="Add one"
      >
        <HiPlus size={iconSize} />
      </button>
    </div>
  );
}

export default function NoirItemCard({
  item,
  designConfig,
  showOnlyMenuItems = false,
}) {
  const { items, addItem, updateQuantity, getQuantityForMenuItem } = useCart();
  const [customizing, setCustomizing] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const reduceMotion = useReducedMotion();

  const { layout, shape } = mergeClassicConfig(designConfig);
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

  const customization = item.customization || {};
  const hasCustomization =
    (customization.spiceLevels?.length || 0) > 0 ||
    (customization.addOns?.length || 0) > 0;

  const cartItem = items.find(
    (i) =>
      i.menuItemId === item._id &&
      !i.spiceLevel &&
      !i.addOns?.length &&
      !i.specialInstructions &&
      !i.cookingNote,
  );
  const qty = hasCustomization
    ? getQuantityForMenuItem(item._id)
    : cartItem?.quantity || 0;
  const salePrice = getMenuItemSalePrice(item);
  const hasPriceDrop = salePrice < Number(item.price);
  const imageSrc = resolveAssetUrl(item.image);
  const discountLabel = hasPriceDrop ? getMenuItemDiscountLabel(item) : '';

  const handleAdd = () => {
    if (hasCustomization) {
      setCustomizing(true);
      return;
    }
    addItem({
      menuItemId: item._id,
      name: item.name,
      price: salePrice,
      originalPrice: Number(item.price),
      discountType: item.discountType || '',
      discountValue: Number(item.discountValue) || 0,
      itemType: item.itemType || 'food',
      gstRate: Number(item.gstRate) || 0,
      vatRate: Number(item.vatRate) || 0,
    });
  };

  const renderCustomizationModal = () =>
    !showOnlyMenuItems &&
    customizing && (
      <ItemCustomizationModal
        item={item}
        buttonStyle={shape.buttonStyle}
        onClose={() => setCustomizing(false)}
        onConfirm={(selection, quantity) => {
          addItem(selection, quantity);
          setCustomizing(false);
        }}
      />
    );

  if (isGrid) {
    return (
      <Motion.article
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -40px 0px' }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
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
            className="relative aspect-[4/3] w-full overflow-hidden"
          >
            <DishImage
              imageSrc={imageSrc}
              name={item.name}
              imageLoaded={imageLoaded}
              imageFailed={imageFailed}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2"
              />
            )}
            {hasPriceDrop ? (
              <span
                style={{
                  backgroundColor: 'var(--qr-primary)',
                  color: '#0C0C0B',
                }}
                className="absolute right-2 top-2 px-1.5 py-0.5 text-[9.5px] font-bold uppercase leading-none"
              >
                {discountLabel}
              </span>
            ) : (
              item.preparationTime > 0 && (
                <span
                  style={{ color: 'var(--qr-primary)' }}
                  className="absolute right-2 top-2 inline-flex items-center gap-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]"
                >
                  <HiOutlineClock size={10} />
                  {item.prepTime || item.preparationTime}m
                </span>
              )
            )}
            <h3
              style={{ fontFamily: DISPLAY_FONT }}
              className="absolute inset-x-2.5 bottom-2 line-clamp-2 text-[1.15rem] font-semibold leading-[1.05] text-white"
            >
              {item.name}
            </h3>
          </div>

          {layout.showDescriptions && item.description && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="line-clamp-2 px-2.5 pt-2.5 text-[11.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-1.5 px-2.5 pb-2.5 pt-3">
          <div className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 tabular-nums">
            <span
              style={{ color: 'var(--qr-primary)' }}
              className="text-sm font-semibold tracking-wide"
            >
              {formatCurrency(salePrice, 3)}
            </span>
            {hasPriceDrop && (
              <del
                style={{ color: 'var(--qr-text-muted)' }}
                className="text-[10.5px] font-normal"
              >
                {formatCurrency(item.price, 3)}
              </del>
            )}
          </div>

          {!showOnlyMenuItems && (
            <NoirAddControl
              qty={qty}
              hasCustomization={hasCustomization}
              onAdd={handleAdd}
              onRemove={() => updateQuantity(cartItem.cartItemId, qty - 1)}
              buttonRadius={buttonRadius}
              isOutline={isOutline}
              compact
            />
          )}
        </div>

        {renderCustomizationModal()}
      </Motion.article>
    );
  }

  return (
    <Motion.article
      initial={reduceMotion ? false : { opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      <div
        style={{
          backgroundColor: 'var(--qr-secondary)',
          borderRadius: cardRadius,
        }}
        className="relative aspect-[16/10] overflow-hidden"
      >
        <DishImage
          imageSrc={imageSrc}
          name={item.name}
          imageLoaded={imageLoaded}
          imageFailed={imageFailed}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {(hasPriceDrop || item.preparationTime > 0) && (
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-3">
            {hasPriceDrop && (
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="inline-flex items-center whitespace-nowrap text-[10.5px] font-semibold uppercase leading-none tracking-[0.16em]"
              >
                ★ {discountLabel}
              </span>
            )}
            {item.preparationTime > 0 && (
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="inline-flex items-center gap-1 whitespace-nowrap text-[10.5px] font-semibold uppercase leading-none tracking-[0.16em]"
              >
                <HiOutlineClock size={11} />
                {item.preparationTime} min
              </span>
            )}
          </div>
        )}

        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-4">
          <div className="min-w-0 text-white">
            <h3
              style={{ fontFamily: DISPLAY_FONT }}
              className="line-clamp-2 text-[1.6rem] font-semibold leading-[1.05]"
            >
              {item.name}
            </h3>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span
                style={{ color: 'var(--qr-primary)' }}
                className="text-sm font-medium tracking-wide"
              >
                {formatCurrency(salePrice, 3)}
              </span>
              {hasPriceDrop && (
                <del className="text-xs font-normal text-white/60">
                  {formatCurrency(item.price, 3)}
                </del>
              )}
            </div>
          </div>

          {!showOnlyMenuItems && (
            <NoirAddControl
              qty={qty}
              hasCustomization={hasCustomization}
              onAdd={handleAdd}
              onRemove={() => updateQuantity(cartItem.cartItemId, qty - 1)}
              buttonRadius={buttonRadius}
              isOutline={isOutline}
            />
          )}
        </div>
      </div>

      {(layout.showDietaryBadges ||
        (layout.showDescriptions && item.description)) && (
        <div className="flex items-start gap-2 px-1 pb-1 pt-3">
          {layout.showDietaryBadges && (
            <DietaryBadge isVeg={item.isVeg} className="mt-0.5" />
          )}
          {layout.showDescriptions && item.description && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="line-clamp-2 text-[13.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>
      )}

      {renderCustomizationModal()}
    </Motion.article>
  );
}
