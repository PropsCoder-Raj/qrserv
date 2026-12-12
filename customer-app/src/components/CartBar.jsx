import { motion as Motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HiOutlineShoppingBag } from 'react-icons/hi';
import { useCart } from '../contexts/CartContext';
import { formatCurrency } from '../utils/formatCurrency';

export default function CartBar({ buttonStyle, decimals = 2, variant = 'default' }) {
  const { totalItems, grandTotal, showOnlyMenuItems } = useCart();
  const navigate = useNavigate();
  const isClassic = variant === 'classic';

  if (showOnlyMenuItems) return null;

  return (
    <AnimatePresence>
      {totalItems > 0 && (
        <Motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className={`fixed bottom-0 left-0 right-0 z-50 px-4 pt-2 ${
            isClassic ? 'pb-3' : 'pb-4'
          }`}
        >
          <Motion.button
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={() => navigate('/cart')}
            style={{
              backgroundColor: 'var(--qr-primary, var(--color-primary))',
              borderRadius:
                buttonStyle === 'pill'
                  ? '9999px'
                  : 'var(--qr-radius, 16px)',
            }}
            className={`mx-auto flex w-full items-center justify-between text-white ${
              isClassic
                ? 'max-w-4xl px-4 py-3 shadow-lg'
                : 'max-w-lg px-5 py-4 shadow-xl'
            }`}
          >
            <div className={`flex items-center ${isClassic ? 'gap-2.5' : 'gap-3'}`}>
              <div className="relative">
                <HiOutlineShoppingBag size={isClassic ? 18 : 22} className="text-white" />
                <span
                  style={{
                    backgroundColor: 'var(--qr-secondary, var(--color-accent))',
                  }}
                  className={`absolute -right-1.5 -top-1.5 flex items-center justify-center rounded-full font-bold text-white ${
                    isClassic ? 'h-4 w-4 text-[9px]' : 'h-5 w-5 text-[10px]'
                  }`}
                >
                  {totalItems}
                </span>
              </div>
              <span
                className={`font-medium ${
                  isClassic ? 'text-xs text-white/90' : 'text-sm text-white/85'
                }`}
              >
                {totalItems} {totalItems === 1 ? 'item' : 'items'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-bold text-white ${isClassic ? 'text-sm' : 'text-base'}`}>
                {formatCurrency(grandTotal, decimals)}
              </span>
              <span
                className={
                  isClassic
                    ? 'text-[11px] font-semibold text-white/90'
                    : 'text-xs font-medium text-white/80'
                }
              >
                View Cart →
              </span>
            </div>
          </Motion.button>
        </Motion.div>
      )}
    </AnimatePresence>
  );
}
