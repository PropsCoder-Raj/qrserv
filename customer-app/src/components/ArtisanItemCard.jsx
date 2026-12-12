import { useState } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { HiPlus, HiMinus, HiOutlineClock } from 'react-icons/hi';
import { useCart } from '../contexts/CartContext';
import ItemCustomizationModal from './ItemCustomizationModal';
import { getMenuItemSalePrice, getMenuItemDiscountLabel } from '../utils/menuItemPricing';
import { formatCurrency } from '../utils/formatCurrency';
import { mergeClassicConfig, resolveAssetUrl } from '../utils/designTheme';

function DietaryBadge({ isVeg, className = '' }) {
  const color = isVeg ? '#0A8A3E' : '#C62828';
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

function DishImage({ imageSrc, name, imageLoaded, imageFailed, onLoad, onError, shadowClass }) {
  if (imageSrc && !imageFailed) {
    return (
      <img
        src={imageSrc}
        alt={name}
        loading="lazy"
        onLoad={onLoad}
        onError={onError}
        style={{
          backgroundColor: 'var(--qr-surface-raised)',
          borderRadius: 'var(--qr-radius-sm)',
        }}
        className={`h-full w-full object-cover ${shadowClass} transition-opacity duration-300 ${
          imageLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    );
  }
  return (
    <div
      style={{
        backgroundColor: 'var(--qr-surface-raised)',
        color: 'var(--qr-text-muted)',
        borderRadius: 'var(--qr-radius-sm)',
      }}
      className="flex h-full w-full items-center justify-center text-3xl"
    >
      🍽️
    </div>
  );
}

function AddControl({
  qty,
  hasCustomization,
  onAdd,
  onRemove,
  addStyle,
  stepperStyle,
  compact = false,
  className = '',
}) {
  if (qty === 0 || hasCustomization) {
    return (
      <Motion.button
        type="button"
        whileTap={{ scale: 0.94 }}
        onClick={onAdd}
        style={addStyle}
        className={`inline-flex shrink-0 items-center justify-center gap-1 whitespace-nowrap border font-bold uppercase focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${
          compact
            ? 'h-7 px-3 text-[11px] tracking-[0.06em]'
            : 'h-9 px-5 text-[12px] tracking-[0.08em]'
        } ${className}`.trim()}
      >
        {hasCustomization && qty > 0 ? `Add (${qty})` : 'Add'}
        {hasCustomization && <HiPlus size={compact ? 11 : 13} />}
      </Motion.button>
    );
  }

  const iconSize = compact ? 11 : 14;
  const btnCls = compact ? 'h-5 w-5' : 'h-8 w-8';

  return (
    <div
      style={stepperStyle}
      className={`inline-flex shrink-0 items-center px-1 text-white ${
        compact ? 'h-7 gap-0.5' : 'h-9 gap-1'
      } ${className}`.trim()}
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
        className={`text-center font-bold ${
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

export default function ArtisanItemCard({ item, designConfig, showOnlyMenuItems = false }) {
  const { items, addItem, updateQuantity, getQuantityForMenuItem } = useCart();
  const [customizing, setCustomizing] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const reduceMotion = useReducedMotion();

  const { layout, shape } = mergeClassicConfig(designConfig);
  const isGrid = layout.itemViewMode === 'grid';
  const isPill = shape.buttonStyle === 'pill';
  const isOutline = shape.buttonStyle === 'outline';

  const customization = item.customization || {};
  const hasCustomization =
    (customization.spiceLevels?.length || 0) > 0 || (customization.addOns?.length || 0) > 0;

  const cartItem = items.find(
    (i) =>
      i.menuItemId === item._id &&
      !i.spiceLevel &&
      !i.addOns?.length &&
      !i.specialInstructions &&
      !i.cookingNote,
  );
  const qty = hasCustomization ? getQuantityForMenuItem(item._id) : cartItem?.quantity || 0;
  const salePrice = getMenuItemSalePrice(item);
  const hasPriceDrop = salePrice < Number(item.price);
  const imageSrc = resolveAssetUrl(item.image);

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

  const buttonRadius = isPill ? '9999px' : 'var(--qr-radius-sm)';
  const addButtonStyle = {
    backgroundColor: 'var(--qr-surface)',
    color: 'var(--qr-primary)',
    borderColor: isOutline ? 'var(--qr-primary)' : 'var(--qr-border)',
    borderRadius: buttonRadius,
  };
  const stepperStyle = {
    backgroundColor: 'var(--qr-primary)',
    borderRadius: buttonRadius,
  };
  const floatingButton =
    'absolute -bottom-3.5 left-1/2 -translate-x-1/2 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.18)]';

  const discountLabel = hasPriceDrop ? getMenuItemDiscountLabel(item) : '';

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
          borderRadius: 'var(--qr-radius)',
        }}
        className="flex flex-col justify-between border p-2.5 shadow-[0_10px_24px_-18px_rgba(60,40,20,0.35)] transition"
      >
        <div>
          <div
            style={{
              backgroundColor: 'var(--qr-surface-raised)',
              borderRadius: 'var(--qr-radius-sm)',
            }}
            className="relative h-24 w-full overflow-hidden shadow-[0_6px_16px_-10px_rgba(0,0,0,0.28)]"
          >
            <DishImage
              imageSrc={imageSrc}
              name={item.name}
              imageLoaded={imageLoaded}
              imageFailed={imageFailed}
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
              shadowClass=""
            />
            {layout.showDietaryBadges && (
              <DietaryBadge
                isVeg={item.isVeg}
                className="absolute left-2 top-2 shadow-xs"
              />
            )}
            {hasPriceDrop && (
              <span
                style={{
                  backgroundColor: 'var(--qr-primary)',
                  color: '#FFFFFF',
                }}
                className="absolute right-2 top-2 rounded-full px-1.5 py-0.5 text-[9.5px] font-semibold leading-none shadow-xs"
              >
                {discountLabel}
              </span>
            )}
          </div>

          <h3
            style={{ fontFamily: 'var(--qr-font-display)' }}
            className="mt-2.5 line-clamp-2 text-[0.98rem] font-medium leading-snug"
          >
            {item.name}
          </h3>
          {layout.showDescriptions && item.description && (
            <p
              style={{ color: 'var(--qr-text-muted)' }}
              className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
        </div>

        <div
          style={{ borderColor: 'var(--qr-border)' }}
          className="mt-2.5 flex items-center justify-between gap-1.5 border-t border-dashed pt-2.5"
        >
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-1.5 text-[13.5px] font-semibold tabular-nums">
              <span>{formatCurrency(salePrice, 3)}</span>
              {hasPriceDrop && (
                <del
                  style={{ color: 'var(--qr-text-muted)' }}
                  className="text-[11px] font-normal"
                >
                  {formatCurrency(item.price, 3)}
                </del>
              )}
            </div>
            {item.preparationTime > 0 && (
              <span
                style={{ color: 'var(--qr-text-muted)' }}
                className="mt-0.5 inline-flex items-center gap-0.5 text-[10px]"
              >
                <HiOutlineClock size={10} />
                {item.preparationTime}m
              </span>
            )}
          </div>

          {!showOnlyMenuItems && (
            <AddControl
              qty={qty}
              hasCustomization={hasCustomization}
              onAdd={handleAdd}
              onRemove={() => updateQuantity(cartItem.cartItemId, qty - 1)}
              addStyle={addButtonStyle}
              stepperStyle={stepperStyle}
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
      style={{ borderColor: 'var(--qr-border)' }}
      className="flex gap-4 border-b py-5 last:border-b-0"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {layout.showDietaryBadges && <DietaryBadge isVeg={item.isVeg} />}
          {hasPriceDrop && (
            <span
              style={{
                backgroundColor: 'var(--qr-primary-soft)',
                color: 'var(--qr-primary)',
              }}
              className="rounded-full px-2 py-1 text-[10.5px] font-semibold leading-none"
            >
              {discountLabel}
            </span>
          )}
        </div>
        <h3
          style={{ fontFamily: 'var(--qr-font-display)' }}
          className="mt-2 line-clamp-2 text-[1.14rem] font-medium leading-snug"
        >
          {item.name}
        </h3>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[15px] font-semibold tabular-nums">
          <span>{formatCurrency(salePrice, 3)}</span>
          {hasPriceDrop && (
            <del
              style={{ color: 'var(--qr-text-muted)' }}
              className="text-xs font-normal"
            >
              {formatCurrency(item.price, 3)}
            </del>
          )}
          {item.preparationTime > 0 && (
            <span
              style={{ color: 'var(--qr-text-muted)' }}
              className="inline-flex items-center gap-0.5 text-xs font-normal"
            >
              <HiOutlineClock size={11} />
              {item.preparationTime}m
            </span>
          )}
        </div>
        {layout.showDescriptions && item.description && (
          <p
            style={{ color: 'var(--qr-text-muted)' }}
            className="mt-2 line-clamp-2 text-[13.5px] leading-relaxed"
          >
            {item.description}
          </p>
        )}
      </div>

      <div
        style={{
          backgroundColor: 'var(--qr-surface-raised)',
          borderRadius: 'var(--qr-radius-sm)',
        }}
        className={`relative ${showOnlyMenuItems ? 'mb-0' : 'mb-3'} h-[116px] w-[116px] shrink-0`}
      >
        <DishImage
          imageSrc={imageSrc}
          name={item.name}
          imageLoaded={imageLoaded}
          imageFailed={imageFailed}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageFailed(true)}
          shadowClass="shadow-[0_8px_20px_-10px_rgba(0,0,0,0.35)]"
        />

        {!showOnlyMenuItems && (
          <AddControl
            qty={qty}
            hasCustomization={hasCustomization}
            onAdd={handleAdd}
            onRemove={() => updateQuantity(cartItem.cartItemId, qty - 1)}
            addStyle={addButtonStyle}
            stepperStyle={stepperStyle}
            className={floatingButton}
          />
        )}
      </div>

      {renderCustomizationModal()}
    </Motion.article>
  );
}
