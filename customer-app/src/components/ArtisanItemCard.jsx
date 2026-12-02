import { useState } from 'react';
import { motion as Motion, useReducedMotion } from 'framer-motion';
import { HiPlus, HiMinus, HiOutlineClock } from 'react-icons/hi';
import { useCart } from '../contexts/CartContext';
import ItemCustomizationModal from './ItemCustomizationModal';
import { getMenuItemSalePrice, getMenuItemDiscountLabel } from '../utils/menuItemPricing';
import { formatCurrency } from '../utils/formatCurrency';
import { mergeClassicConfig, resolveAssetUrl } from '../utils/designTheme';

export default function ArtisanItemCard({ item, designConfig, showOnlyMenuItems = false }) {
  const { items, addItem, updateQuantity, getQuantityForMenuItem } = useCart();
  const [customizing, setCustomizing] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const reduceMotion = useReducedMotion();

  const { layout, shape } = mergeClassicConfig(designConfig);
  const isPill = shape.buttonStyle === 'pill';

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
  const floatingButton =
    'absolute -bottom-3.5 left-1/2 -translate-x-1/2 shadow-[0_4px_12px_-4px_rgba(0,0,0,0.18)]';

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
          {layout.showDietaryBadges && (
            <span
              style={{ borderColor: item.isVeg ? '#0A8A3E' : '#C62828' }}
              className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-[3px] border-[1.5px] bg-white"
              title={item.isVeg ? 'Vegetarian' : 'Non-vegetarian'}
            >
              <span
                style={{ backgroundColor: item.isVeg ? '#0A8A3E' : '#C62828' }}
                className="h-1.5 w-1.5 rounded-full"
              />
            </span>
          )}
          {hasPriceDrop && (
            <span
              style={{
                backgroundColor: 'var(--qr-primary-soft)',
                color: 'var(--qr-primary)',
              }}
              className="rounded-full px-2 py-1 text-[10.5px] font-semibold leading-none"
            >
              {getMenuItemDiscountLabel(item)}
            </span>
          )}
        </div>
        <h3
          style={{ fontFamily: 'var(--qr-font-display)' }}
          className="mt-2 line-clamp-2 text-[1.14rem] font-medium leading-snug"
        >
          {item.name}
        </h3>
        <span className="mt-1 inline-flex items-baseline gap-1.5 text-[15px] font-semibold">
          <span>{formatCurrency(salePrice)}</span>
          {hasPriceDrop && (
            <del
              style={{ color: 'var(--qr-text-muted)' }}
              className="text-xs font-normal"
            >
              {formatCurrency(item.price)}
            </del>
          )}
          {item.preparationTime > 0 && (
            <span
              style={{ color: 'var(--qr-text-muted)' }}
              className="inline-flex items-center gap-0.5 text-xs font-normal"
            >
              <HiOutlineClock size={12} />
              {item.preparationTime} min
            </span>
          )}
        </span>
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
        {imageSrc && !imageFailed ? (
          <img
            src={imageSrc}
            alt={item.name}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageFailed(true)}
            style={{
              backgroundColor: 'var(--qr-surface-raised)',
              borderRadius: 'var(--qr-radius-sm)',
            }}
            className={`h-full w-full object-cover shadow-[0_8px_20px_-10px_rgba(0,0,0,0.35)] transition-opacity duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ) : (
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
        )}

        {!showOnlyMenuItems && (qty === 0 || hasCustomization ? (
          <Motion.button
            whileTap={{ scale: 0.94 }}
            onClick={handleAdd}
            style={{
              backgroundColor: 'var(--qr-surface)',
              color: 'var(--qr-primary)',
              borderColor: 'var(--qr-border)',
              borderRadius: buttonRadius,
            }}
            className={`${floatingButton} inline-flex h-9 items-center justify-center gap-1 whitespace-nowrap border px-5 text-[12px] font-bold uppercase tracking-[0.08em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2`}
          >
            {hasCustomization && qty > 0 ? `Add (${qty})` : 'Add'}
            {hasCustomization && <HiPlus size={13} />}
          </Motion.button>
        ) : (
          <div
            style={{
              backgroundColor: 'var(--qr-primary)',
              borderRadius: buttonRadius,
            }}
            className={`${floatingButton} inline-flex h-9 items-center gap-1 px-1 text-white`}
          >
            <button
              onClick={() => updateQuantity(cartItem.cartItemId, qty - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/15 active:bg-black/25"
              aria-label="Remove one"
            >
              <HiMinus size={14} />
            </button>
            <span className="min-w-[20px] text-center text-sm font-bold">{qty}</span>
            <button
              onClick={handleAdd}
              className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-black/15 active:bg-black/25"
              aria-label="Add one"
            >
              <HiPlus size={14} />
            </button>
          </div>
        ))}
      </div>

      {!showOnlyMenuItems && customizing && (
        <ItemCustomizationModal
          item={item}
          onClose={() => setCustomizing(false)}
          onConfirm={(selection, quantity) => {
            addItem(selection, quantity);
            setCustomizing(false);
          }}
        />
      )}
    </Motion.article>
  );
}
