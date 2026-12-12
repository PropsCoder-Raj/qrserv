import { useState } from 'react';
import { motion as Motion } from 'framer-motion';
import { HiPlus, HiMinus, HiOutlineClock, HiOutlineAdjustments } from 'react-icons/hi';
import { useCart } from '../contexts/CartContext';
import ItemCustomizationModal from './ItemCustomizationModal';
import { getMenuItemSalePrice, getMenuItemDiscountLabel } from '../utils/menuItemPricing';
import { formatCurrency } from '../utils/formatCurrency';
import { getButtonStyleProps, mergeClassicConfig } from '../utils/designTheme';

export default function MenuItemCard({ item, designConfig, showOnlyMenuItems = false }) {
  const {
    items,
    addItem,
    updateQuantity,
    getQuantityForMenuItem,
    taxEnabled,
    taxType,
    vatEnabled,
    vatType,
  } = useCart();
  const [customizing, setCustomizing] = useState(false);

  const safeDesign = mergeClassicConfig(designConfig);
  const { layout, shape } = safeDesign;
  const isGrid = layout.itemViewMode === 'grid';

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

  const handleConfirmCustomization = (selection, quantity) => {
    addItem(selection, quantity);
    setCustomizing(false);
  };

  const isLiquor = (item.itemType || 'food') === 'liquor';
  const imageSrc = item.image
    ? item.image.startsWith('http')
      ? item.image
      : `${import.meta.env.VITE_API_URL || ''}${item.image}`
    : '';

  const actionButtonStyle = getButtonStyleProps(shape.buttonStyle);
  const isOutline = shape.buttonStyle === 'outline';

  return (
    <Motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      style={{
        backgroundColor: 'var(--qr-surface, var(--color-surface))',
        borderColor: 'var(--qr-border, var(--color-border))',
        borderRadius: 'var(--qr-radius, 16px)',
      }}
      className={`border p-3 shadow-xs transition ${
        isGrid
          ? 'flex flex-col justify-between gap-2.5'
          : 'flex items-stretch justify-between gap-3'
      }`}
    >
      {isGrid && imageSrc ? (
        <img
          src={imageSrc}
          alt={item.name}
          style={{ borderRadius: 'var(--qr-radius-sm, 10px)' }}
          className="h-24 w-full object-cover"
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start gap-1.5">
            {layout.showDietaryBadges && (
              <span
                className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                  item.isVeg ? 'border-emerald-600' : 'border-red-600'
                }`}
                title={item.isVeg ? 'Veg' : 'Non-Veg'}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    item.isVeg ? 'bg-emerald-600' : 'bg-red-600'
                  }`}
                />
              </span>
            )}
            <h3
              style={{ color: 'var(--qr-text, var(--color-text))' }}
              className="line-clamp-2 text-xs font-semibold leading-snug"
            >
              {item.name}
            </h3>
          </div>
          {layout.showDescriptions && item.description && (
            <p
              style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
              className="mt-1 line-clamp-2 text-[11px] leading-relaxed"
            >
              {item.description}
            </p>
          )}
          {layout.showDescriptions && item.ingredients && !isGrid && (
            <p
              style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
              className="mt-1 line-clamp-2 text-[11px] leading-relaxed"
            >
              <span className="font-medium">Ingredients: </span>
              {item.ingredients}
            </p>
          )}
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div
              style={{ color: 'var(--qr-text, var(--color-text))' }}
              className="flex flex-wrap items-baseline gap-x-1.5 text-xs font-bold"
            >
              <span className={hasPriceDrop ? 'text-green-700' : ''}>
                {formatCurrency(salePrice, 3)}
              </span>
              {hasPriceDrop && (
                <del
                  style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
                  className="text-[11px] font-normal"
                >
                  {formatCurrency(item.price, 3)}
                </del>
              )}
              {hasPriceDrop && (
                <span
                  style={{ borderRadius: shape.borderRadius === 'none' ? '0px' : '4px' }}
                  className="bg-green-100 px-1 py-0.5 text-[10px] font-semibold text-green-700"
                >
                  {getMenuItemDiscountLabel(item)}
                </span>
              )}
              {isLiquor && vatEnabled && vatType === 'inclusive' && (
                <span
                  style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
                  className="text-[10px] font-normal"
                >
                  (incl. VAT)
                </span>
              )}
              {!isLiquor && taxEnabled && taxType === 'inclusive' && (
                <span
                  style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
                  className="text-[10px] font-normal"
                >
                  (incl. tax)
                </span>
              )}
            </div>
            {item.preparationTime > 0 && (
              <div
                style={{ color: 'var(--qr-text-muted, var(--color-text-light))' }}
                className="mt-0.5 flex items-center gap-0.5 text-[10px]"
              >
                <HiOutlineClock size={10} />
                {item.preparationTime}m
              </div>
            )}
          </div>

          {!showOnlyMenuItems && (hasCustomization ? (
            <Motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleAdd}
              style={actionButtonStyle}
              className="flex shrink-0 items-center gap-1 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide transition hover:opacity-90"
            >
              <HiOutlineAdjustments size={12} />
              {qty > 0 ? `(${qty})` : isGrid ? 'Add' : 'Customize'}
            </Motion.button>
          ) : qty === 0 ? (
            <Motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleAdd}
              style={actionButtonStyle}
              className="shrink-0 px-3 py-1 text-[11px] font-bold uppercase tracking-wide transition hover:opacity-90"
            >
              Add
            </Motion.button>
          ) : (
            <div
              style={actionButtonStyle}
              className="inline-flex shrink-0 items-center gap-1 px-1 py-0.5"
            >
              <Motion.button
                whileTap={{ scale: 0.85 }}
                type="button"
                onClick={() => updateQuantity(cartItem.cartItemId, qty - 1)}
                style={{ borderRadius: 'var(--qr-btn-radius, 8px)' }}
                className={`flex h-5 w-5 items-center justify-center ${
                  isOutline ? 'hover:bg-black/5' : 'hover:bg-black/15'
                }`}
              >
                <HiMinus size={11} />
              </Motion.button>
              <span className="min-w-[14px] text-center text-[11px] font-bold">
                {qty}
              </span>
              <Motion.button
                whileTap={{ scale: 0.85 }}
                type="button"
                onClick={handleAdd}
                style={{ borderRadius: 'var(--qr-btn-radius, 8px)' }}
                className={`flex h-5 w-5 items-center justify-center ${
                  isOutline ? 'hover:bg-black/5' : 'hover:bg-black/15'
                }`}
              >
                <HiPlus size={11} />
              </Motion.button>
            </div>
          ))}
        </div>
      </div>

      {!isGrid && imageSrc ? (
        <img
          src={imageSrc}
          alt={item.name}
          style={{ borderRadius: 'var(--qr-radius-sm, 10px)' }}
          className="h-20 w-20 shrink-0 object-cover"
        />
      ) : null}

      {!showOnlyMenuItems && customizing && (
        <ItemCustomizationModal
          item={item}
          buttonStyle={shape.buttonStyle}
          onClose={() => setCustomizing(false)}
          onConfirm={handleConfirmCustomization}
        />
      )}
    </Motion.div>
  );
}
