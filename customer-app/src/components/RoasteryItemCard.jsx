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

const DISPLAY_FONT = '"Bebas Neue", "Bricolage Grotesque", Impact, sans-serif';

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

function DishImage({
  imageSrc,
  name,
  imageLoaded,
  imageFailed,
  onLoad,
  onError,
}) {
  if (imageSrc && !imageFailed) {
    return (
      <img
        src={imageSrc}
        alt={name}
        loading="lazy"
        onLoad={onLoad}
        onError={onError}
        style={{ backgroundColor: 'var(--qr-secondary-soft)' }}
        className={`h-full w-full object-cover transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }
  return (
    <div
      style={{
        backgroundColor: 'var(--qr-secondary-soft)',
        color: 'var(--qr-text-muted)',
      }}
      className="flex h-full w-full items-center justify-center text-3xl"
    >
      🍽️
    </div>
  );
}

function RoasteryAddControl({
  qty,
  hasCustomization,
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

  if (qty === 0 || hasCustomization) {
    return (
      <Motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={onAdd}
        style={{
          ...borderStyle,
          backgroundColor: isOutline
            ? 'var(--qr-surface)'
            : 'var(--qr-primary)',
          color: isOutline ? 'var(--qr-primary)' : '#FFFFFF',
        }}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border-2 font-bold uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          compact
            ? 'h-7 px-2.5 text-[11px] tracking-[0.06em]'
            : 'h-9 px-4 text-[12px] tracking-[0.08em]'
        }`}
      >
        {hasCustomization && qty > 0 ? `Add (${qty})` : 'Add'}
        <HiPlus size={compact ? 11 : 12} />
      </Motion.button>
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
        className={`flex ${btnCls} items-center justify-center hover:bg-black/15 active:bg-black/25`}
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
        className={`flex ${btnCls} items-center justify-center hover:bg-black/15 active:bg-black/25`}
        aria-label="Add one"
      >
        <HiPlus size={iconSize} />
      </button>
    </div>
  );
}

export default function RoasteryItemCard({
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

  const cardStyle = {
    backgroundColor: 'var(--qr-surface)',
    borderColor: 'var(--qr-text)',
    borderRadius: cardRadius,
    boxShadow: '4px 4px 0 var(--qr-text)',
  };

  if (isGrid) {
    return (
      <Motion.article
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '0px 0px -40px 0px' }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
        style={cardStyle}
        className="flex flex-col justify-between border-2 p-2.5 transition"
      >
        <div>
          <div
            style={{
              backgroundColor: 'var(--qr-secondary-soft)',
              borderColor: 'var(--qr-text)',
              borderRadius: innerRadius,
            }}
            className="relative h-24 w-full overflow-hidden border-2"
          >
            <DishImage
              imageSrc={imageSrc}
              name={item.name}
              imageLoaded={imageLoaded}
              imageFailed={imageFailed}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
            />
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2"
              />
            )}
            {hasPriceDrop && (
              <span
                style={{
                  backgroundColor: 'var(--qr-primary)',
                  borderColor: 'var(--qr-text)',
                  color: '#FFFFFF',
                }}
                className="absolute right-1.5 top-1.5 border px-1.5 py-0.5 text-[9.5px] font-bold uppercase leading-none"
              >
                {discountLabel}
              </span>
            )}
          </div>

          <h3
            style={{ fontFamily: DISPLAY_FONT }}
            className="mt-2.5 line-clamp-2 text-[1.05rem] uppercase leading-[1.06] tracking-tight"
          >
            {item.name}
          </h3>
          {layout.showDescriptions && item.description && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="mt-1 line-clamp-2 text-[11.5px] leading-snug"
            >
              {item.description}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center justify-between gap-1.5 pt-1">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
              <span
                style={{ fontFamily: DISPLAY_FONT }}
                className="text-[1.15rem] leading-none"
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
            {item.preparationTime > 0 && (
              <span
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-0.5 inline-flex items-center gap-0.5 text-[10px] font-semibold"
              >
                <HiOutlineClock size={10} />
                {item.preparationTime}m
              </span>
            )}
          </div>

          {!showOnlyMenuItems && (
            <RoasteryAddControl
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
      transition={{ duration: 0.32, ease: 'easeOut' }}
      style={cardStyle}
      className="flex gap-3.5 border-2 p-3 transition"
    >
      <div
        style={{
          backgroundColor: 'var(--qr-secondary-soft)',
          borderColor: 'var(--qr-text)',
          borderRadius: innerRadius,
        }}
        className="relative h-[104px] w-[104px] shrink-0 overflow-hidden border-2"
      >
        <DishImage
          imageSrc={imageSrc}
          name={item.name}
          imageLoaded={imageLoaded}
          imageFailed={imageFailed}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {(layout.showDietaryBadges ||
          hasPriceDrop ||
          item.preparationTime > 0) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {layout.showDietaryBadges && <DietaryBadge isVeg={item.isVeg} />}
            {hasPriceDrop && (
              <span
                style={{
                  borderColor: 'var(--qr-text)',
                  backgroundColor: 'var(--qr-primary)',
                  color: '#FFFFFF',
                }}
                className="inline-flex items-center whitespace-nowrap border-2 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide"
              >
                {discountLabel}
              </span>
            )}
            {item.preparationTime > 0 && (
              <span
                style={{
                  borderColor: 'var(--qr-text)',
                  backgroundColor: 'var(--qr-secondary)',
                  color: 'var(--qr-text)',
                }}
                className="inline-flex items-center gap-1 whitespace-nowrap border-2 px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none tracking-wide"
              >
                <HiOutlineClock size={10} />
                {item.preparationTime} min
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

        {layout.showDescriptions && item.description && (
          <p
            style={{ color: 'var(--qr-text-muted)' }}
            className="mt-1 line-clamp-2 text-[12.5px] leading-snug"
          >
            {item.description}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
            <span
              style={{ fontFamily: DISPLAY_FONT }}
              className="text-[1.3rem] leading-none"
            >
              {formatCurrency(salePrice, 3)}
            </span>
            {hasPriceDrop && (
              <del
                style={{ color: 'var(--qr-text-muted)' }}
                className="text-xs font-normal"
              >
                {formatCurrency(item.price, 3)}
              </del>
            )}
          </div>

          {!showOnlyMenuItems && (
            <RoasteryAddControl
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

      {renderCustomizationModal()}
    </Motion.article>
  );
}
