import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  HiArrowLeft,
  HiOutlineHome,
  HiOutlineClipboardCheck,
  HiOutlineFire,
  HiOutlineBell,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlineDownload,
  HiPlus,
  HiMinus,
} from 'react-icons/hi';
import toast from 'react-hot-toast';
import orderService from '../services/orderService';
import menuService from '../services/menuService';
import Loader from '../components/Loader';
import generateBillPdf from '../utils/generateBillPdf';
import { formatCurrency, roundTo3 } from '../utils/formatCurrency';
import { computeTaxBreakdown } from '../utils/tax';
import BillBreakdown from '../components/BillBreakdown';
import { getOrderBillBreakdown } from '../utils/billCalculator';
import { useStoreTheme } from '../contexts/StoreThemeContext';
import { getButtonStyleProps } from '../utils/designTheme';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: HiOutlineClock, color: '#f59e0b' },
  { key: 'confirmed', label: 'Confirmed', icon: HiOutlineClipboardCheck, color: '#3b82f6' },
  { key: 'ready', label: 'Ready', icon: HiOutlineBell, color: '#10b981' },
  { key: 'completed', label: 'Completed', icon: HiOutlineCheckCircle, color: 'var(--color-primary)' },
];

// Per-line tax is re-derived from the GST and VAT rates stored on each order item. Order-level
// groups come from the persisted snapshot, with a fallback for orders saved before per-item rates.
const buildOrderTax = (order) => {
  const lines = computeTaxBreakdown(
    {
      taxEnabled: order.taxRate > 0,
      taxRate: order.taxRate,
      taxType: order.taxType,
      vatEnabled: order.vatRate > 0,
      vatRate: order.vatRate,
      vatType: order.vatType,
    },
    (order.items || []).map((item) => ({
      menuItemId: item.menuItemId,
      name: item.name,
      price: item.price,
      quantity: Math.max(0, Number(item.quantity || 0) - Number(item.cancelledQuantity || 0)),
      gstRate: item.gstRate,
      vatRate: item.vatRate,
    })),
  ).lines;

  const legacyGst = (order.cgstAmount || 0) + (order.sgstAmount || 0);
  const gstGroups = order.gstBreakdown?.length
    ? order.gstBreakdown
    : legacyGst > 0
      ? [{
        rate: (order.cgstRate || 0) + (order.sgstRate || 0),
        base: order.gstBase ?? order.foodSubtotal ?? 0,
        taxAmount: legacyGst,
      }]
      : [];
  const vatGroups = order.vatBreakdown?.length
    ? order.vatBreakdown
    : (order.vatAmount || 0) > 0
      ? [{
        rate: order.vatRate || 0,
        base: order.vatBase ?? order.liquorSubtotal ?? 0,
        taxAmount: order.vatAmount,
      }]
      : [];

  return {
    lines,
    gstGroups,
    vatGroups,
    gstSubtotal: roundTo3(gstGroups.reduce((sum, g) => sum + (g.base || 0), 0)),
    vatSubtotal: roundTo3(vatGroups.reduce((sum, g) => sum + (g.base || 0), 0)),
  };
};

export default function OrderStatus() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { design, setThemeRestaurantId } = useStoreTheme();
  const buttonStyle = design?.classicConfig?.shape?.buttonStyle;
  const actionButtonStyle = getButtonStyleProps(buttonStyle);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [menuCategories, setMenuCategories] = useState([]);
  const [itemSearch, setItemSearch] = useState('');
  const [editingItems, setEditingItems] = useState(false);
  const [draftItems, setDraftItems] = useState([]);
  const [updatingItems, setUpdatingItems] = useState(false);

  useEffect(() => {
    loadStatus();
    const interval = setInterval(loadStatus, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  const loadStatus = async () => {
    try {
      const res = await orderService.getStatus(orderId);
      const nextOrder = res.data.data;
      setOrder(nextOrder);
      const orderRestId = nextOrder?.restaurantId?._id || nextOrder?.restaurantId;
      if (orderRestId) {
        setThemeRestaurantId(String(orderRestId));
      }
      if (!editingItems && nextOrder?.items) {
        setDraftItems(toDraftItems(nextOrder.items));
      }
    } catch {
      toast.error('Failed to load order status');
    } finally {
      setLoading(false);
    }
  };

  const toDraftItems = (items = []) =>
    items
      .map((item) => {
        const quantity =
          Number(item.quantity || 0) - Number(item.cancelledQuantity || 0);
        return {
          menuItemId: item.menuItemId?._id || item.menuItemId,
          name: item.name,
          price: Number(item.price || 0),
          quantity: Math.max(0, quantity),
          itemType: item.itemType || 'food',
          spiceLevel: item.spiceLevel || undefined,
          addOns: item.addOns?.length ? item.addOns : undefined,
          specialInstructions: item.specialInstructions || undefined,
        };
      })
      .filter((item) => item.quantity > 0);

  const loadMenuItems = async (restaurantId) => {
    if (!restaurantId || menuCategories.length > 0) return;
    try {
      const res = await menuService.getFullMenu(restaurantId);
      const categories = res.data?.data || [];
      setMenuCategories(
        categories.map((category) => ({
          _id: category._id,
          name: category.name,
          items: (category.items || []).map((item) => ({
            menuItemId: item._id,
            name: item.name,
            price: Number(item.price || 0),
            itemType: item.itemType || 'food',
          })),
        })),
      );
    } catch {
      toast.error('Failed to load menu items');
    }
  };

  if (loading) return <Loader />;
  if (!order) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface-warm">
        <div className="text-center">
          <span className="text-5xl">😕</span>
          <p className="mt-3 text-sm text-text-light">Order not found</p>
        </div>
      </div>
    );
  }

  const isCancelled = order.status === 'cancelled';
  const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
  const canEditItems =
    Boolean(order.tableId) &&
    order.paymentStatus !== 'paid' &&
    !['cancelled', 'completed'].includes(order.status);
  const restaurantId = order.restaurantId?._id || order.restaurantId;
  const draftTotal = draftItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0,
  );
  const normalizedItemSearch = itemSearch.trim().toLowerCase();
  const filteredMenuCategories = menuCategories
    .map((category) => {
      if (!normalizedItemSearch) return category;
      const categoryMatches = category.name
        ?.toLowerCase()
        .includes(normalizedItemSearch);
      const items = categoryMatches
        ? category.items
        : category.items.filter((item) =>
            item.name?.toLowerCase().includes(normalizedItemSearch),
          );
      return { ...category, items };
    })
    .filter((category) => category.items.length > 0);

  const getDraftQuantity = (menuItemId) =>
    draftItems.find((item) => item.menuItemId === menuItemId)?.quantity || 0;

  const updateDraftQuantity = (menuItem, quantity) => {
    const nextQuantity = Math.max(0, Number(quantity || 0));
    setDraftItems((prev) => {
      const exists = prev.some((item) => item.menuItemId === menuItem.menuItemId);
      if (!exists && nextQuantity > 0) {
        return [...prev, { ...menuItem, quantity: nextQuantity }];
      }
      return prev
        .map((item) =>
          item.menuItemId === menuItem.menuItemId
            ? { ...item, quantity: nextQuantity }
            : item,
        )
        .filter((item) => item.quantity > 0);
    });
  };

  const openItemEditor = async () => {
    setDraftItems(toDraftItems(order.items || []));
    setItemSearch('');
    await loadMenuItems(restaurantId);
    setEditingItems(true);
  };

  const handleUpdateItems = async () => {
    if (!draftItems.length) {
      toast.error('Order must contain at least one item');
      return;
    }

    setUpdatingItems(true);
    try {
      const res = await orderService.updateCustomerItems(order._id, draftItems);
      setOrder(res.data.data);
      setDraftItems(toDraftItems(res.data.data?.items || []));
      setEditingItems(false);
      toast.success('Order updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update order');
    } finally {
      setUpdatingItems(false);
    }
  };

  const billBreakdown = order ? getOrderBillBreakdown(order) : null;
  const orderTax = order ? buildOrderTax(order) : null;

  return (
    <div className="min-h-screen bg-surface-warm">
      {/* Header */}
      <div className="bg-primary px-4 pb-16 pt-4 text-center text-white">
        <div className="mx-auto flex max-w-lg items-center justify-between mb-4">
          <button
            onClick={() => navigate(-1)}
            style={{ borderRadius: 'var(--qr-btn-radius, 9999px)' }}
            className="flex h-9 w-9 items-center justify-center bg-white/20 text-white"
          >
            <HiArrowLeft size={18} />
          </button>
          <button
            onClick={() => navigate('/')}
            style={{ borderRadius: 'var(--qr-btn-radius, 9999px)' }}
            className="flex h-9 w-9 items-center justify-center bg-white/20 text-white"
          >
            <HiOutlineHome size={18} />
          </button>
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="mb-4"
        >
          {isCancelled ? (
            <HiOutlineXCircle size={64} className="mx-auto text-red-300" />
          ) : currentStepIndex >= 3 ? (
            <HiOutlineCheckCircle size={64} className="mx-auto text-green-300" />
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/20">
              <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-white/30 border-t-white" />
            </div>
          )}
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-xl font-bold"
        >
          {isCancelled
            ? 'Order Cancelled'
            : currentStepIndex >= 3
            ? 'Order Complete!'
            : 'Order in Progress'}
        </motion.h1>
        <p className="mt-1 text-sm text-white/70">
          #{order.orderNumber}
        </p>
        {order.orderType && (
          <span className={`mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-medium ${order.orderType === 'takeaway' ? 'bg-orange-400/20 text-orange-100' : 'bg-white/20 text-white'}`}>
            {order.orderType === 'takeaway' ? 'Takeaway' : 'Dine In'}
          </span>
        )}
      </div>

      {/* Status Card */}
      <div className="mx-auto -mt-10 max-w-lg px-4">
        <div
          style={{ borderRadius: 'var(--qr-radius, 16px)' }}
          className="bg-surface p-6 shadow-lg border border-border"
        >
          {isCancelled ? (
            <div className="text-center py-4">
              <HiOutlineXCircle size={48} className="mx-auto text-danger" />
              <p className="mt-3 text-sm text-text-secondary">
                This order has been cancelled
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {STATUS_STEPS.map((step, index) => {
                const isCompleted = index <= currentStepIndex;
                const isCurrent = index === currentStepIndex;
                const Icon = step.icon;

                return (
                  <div key={step.key} className="flex gap-4">
                    {/* Timeline */}
                    <div className="flex flex-col items-center">
                      <motion.div
                        initial={isCurrent ? { scale: 0 } : {}}
                        animate={isCurrent ? { scale: 1 } : {}}
                        transition={{ delay: 0.3, type: 'spring' }}
                        className={`flex h-10 w-10 items-center justify-center rounded-full ${
                          isCompleted
                            ? 'shadow-md'
                            : 'border-2 border-border bg-surface'
                        }`}
                        style={
                          isCompleted
                            ? { backgroundColor: step.color }
                            : {}
                        }
                      >
                        <Icon
                          size={20}
                          className={
                            isCompleted ? 'text-white' : 'text-text-light'
                          }
                        />
                      </motion.div>
                      {index < STATUS_STEPS.length - 1 && (
                        <div
                          className={`h-8 w-0.5 ${
                            index < currentStepIndex
                              ? 'bg-primary'
                              : 'bg-border'
                          }`}
                        />
                      )}
                    </div>

                    {/* Label */}
                    <div className="flex items-start pb-8">
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            isCompleted ? 'text-text' : 'text-text-light'
                          }`}
                        >
                          {step.label}
                        </p>
                        {isCurrent && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="mt-0.5 text-xs text-primary font-medium"
                          >
                            Current status
                          </motion.p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items & Price Distribution */}
          {order.items && order.items.length > 0 && (
            <div
              style={{ borderRadius: 'var(--qr-radius-sm, 12px)' }}
              className="mt-4 bg-surface-cool p-4"
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-text">Order Items</h3>
                {canEditItems && (
                  <button
                    type="button"
                    onClick={openItemEditor}
                    style={actionButtonStyle}
                    className="px-3 py-1.5 text-xs font-bold"
                  >
                    Edit Items
                  </button>
                )}
              </div>
              <div className="space-y-2">
                {order.items.map((item, i) => {
                  const totalQty = Number(item.quantity || 0);
                  const cancelledQty = Number(item.cancelledQuantity || 0);
                  const remainingQty = Math.max(0, totalQty - cancelledQty);
                  const lineTotal = item.price * remainingQty;
                  const taxLine = orderTax?.lines[i];
                  const hasItemTax = !!taxLine && taxLine.taxAmount > 0;
                  return (
                    <div key={i} className="flex items-start justify-between">
                      <div>
                        <span className="text-sm text-text">
                          {item.name} x {remainingQty}
                          {cancelledQty > 0 && (
                            <span className="ml-1 text-[11px] text-danger">
                              (cancelled {cancelledQty}/{totalQty})
                            </span>
                          )}
                        </span>
                        {(item.spiceLevel?.name || item.addOns?.length > 0 || item.cookingNote || item.specialInstructions) && (
                          <div className="text-[11px] text-text-light space-y-0.5">
                            {item.spiceLevel?.name && (
                              <div>{item.spiceLevel.emoji} {item.spiceLevel.name}</div>
                            )}
                            {item.addOns?.length > 0 && (
                              <div>
                                {item.addOns.map((a) => `${a.emoji || ''} ${a.name}`.trim()).join(', ')}
                              </div>
                            )}
                            {(item.cookingNote || item.specialInstructions) && (
                              <div className="mt-0.5 inline-block rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-900">
                                📝 Note: {item.cookingNote || item.specialInstructions}
                              </div>
                            )}
                          </div>
                        )}
                        {cancelledQty > 0 && item.cancelReason && (
                          <div className="text-[11px] text-danger mt-0.5">
                            Reason: {item.cancelReason}
                          </div>
                        )}
                        {hasItemTax && (
                          <div className="text-[11px] text-text-light space-x-2">
                            <span>Base: {formatCurrency(taxLine.taxableBase)}</span>
                            {taxLine.gstRate > 0 && (
                              <span>GST {taxLine.gstRate}%: {formatCurrency(taxLine.gstAmount)}</span>
                            )}
                            {taxLine.vatRate > 0 && (
                              <span>VAT {taxLine.vatRate}%: {formatCurrency(taxLine.vatAmount)}</span>
                            )}
                          </div>
                        )}
                      </div>
                      <span className="text-sm font-medium text-text">{formatCurrency(lineTotal)}</span>
                    </div>
                  );
                })}
              </div>

              {(order.order_instructions || order.orderInstructions || order.notes) && (
                <div className="mt-4 rounded-xl border border-dashed border-amber-300 bg-amber-50/90 p-3 text-xs text-amber-950">
                  <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-800">
                    <span>🔔</span>
                    <span>Order Note / Instructions</span>
                  </div>
                  <p className="mt-1 font-medium break-words">
                    {order.order_instructions || order.orderInstructions || order.notes}
                  </p>
                </div>
              )}
            </div>
          )}

          {editingItems && (
            <div
              style={{ borderRadius: 'var(--qr-radius-sm, 12px)' }}
              className="mt-3 bg-surface-cool p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-text">
                  Update Items
                </h3>
                <button
                  type="button"
                  onClick={() => setEditingItems(false)}
                  className="text-xs font-medium text-text-light"
                >
                  Cancel
                </button>
              </div>
              <input
                type="text"
                value={itemSearch}
                onChange={(event) => setItemSearch(event.target.value)}
                placeholder="Search category or menu item..."
                style={{ borderRadius: 'var(--qr-radius-sm, 12px)' }}
                className="mb-3 w-full border border-border bg-surface px-3 py-2.5 text-sm outline-none placeholder:text-text-light focus:border-primary focus:ring-2 focus:ring-primary/10"
              />
              <div className="max-h-80 space-y-4 overflow-y-auto pr-1">
                {filteredMenuCategories.length === 0 ? (
                  <p className="rounded-xl bg-surface px-3 py-6 text-center text-sm text-text-light">
                    No menu items found
                  </p>
                ) : (
                  filteredMenuCategories.map((category) => (
                    <div key={category._id} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="text-xs font-bold uppercase tracking-wide text-text-secondary">
                          {category.name}
                        </h4>
                        <span className="rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold text-primary">
                          {category.items.length}
                        </span>
                      </div>
                      {category.items.map((item) => {
                        const qty = getDraftQuantity(item.menuItemId);
                        return (
                          <div
                            key={item.menuItemId}
                            className="flex items-center justify-between gap-3 rounded-xl bg-surface p-3"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-text">
                                {item.name}
                              </p>
                              <p className="text-xs text-text-light">
                               {formatCurrency(item.price)}
                              </p>
                            </div>
                            <div className="flex items-center gap-1 rounded-lg bg-primary px-1 py-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraftQuantity(item, qty - 1)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                              >
                                <HiMinus size={14} />
                              </button>
                              <span className="min-w-[22px] text-center text-sm font-bold text-white">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateDraftQuantity(item, qty + 1)
                                }
                                className="flex h-7 w-7 items-center justify-center rounded-md text-white"
                              >
                                <HiPlus size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))
                )}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-surface px-3 py-2">
                <span className="text-sm font-semibold text-text">
                  New item total
                </span>
                <span className="text-sm font-bold text-primary">
                 {draftTotal}
                </span>
              </div>
              <button
                type="button"
                onClick={handleUpdateItems}
                disabled={updatingItems}
                style={actionButtonStyle}
                className="mt-3 w-full px-4 py-3 text-sm font-bold disabled:opacity-60"
              >
                {updatingItems ? 'Updating...' : 'Update Order'}
              </button>
            </div>
          )}

          {/* Bill & Payment Breakdown */}
          {billBreakdown && (
            <div className="mt-4">
              <BillBreakdown
                breakdown={billBreakdown}
                title="Bill & Payment Summary"
                isReceipt={true}
                vatNo={order.restaurantId?.vat_no || order.vat_no || ''}
                gstNo={order.restaurantId?.gst_no || order.gst_no || ''}
                paymentMethod={order.paymentMethod}
                paymentStatus={order.paymentStatus}
              />
            </div>
          )}

          {order.status === 'completed' && (
            <button
              type="button"
              onClick={() => generateBillPdf(order)}
              style={actionButtonStyle}
              className="mt-3 flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-bold"
            >
              <HiOutlineDownload size={18} />
              Download PDF
            </button>
          )}
        </div>

        {/* Auto-refresh note */}
        {!isCancelled && currentStepIndex < 3 && (
          <p className="mt-4 text-center text-xs text-text-light">
            Auto-refreshing every 10 seconds
          </p>
        )}
      </div>

      <div className="h-8" />
    </div>
  );
}
