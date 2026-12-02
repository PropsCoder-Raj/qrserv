import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useMatch } from 'react-router-dom';
import designService from '../services/designService';
import { useCart } from './CartContext';
import { buildClassicCssVars, mergeClassicConfig } from '../utils/designTheme';

const CACHE_PREFIX = 'storeDesign:';
const StoreThemeContext = createContext({ setThemeRestaurantId: () => {} });

function readCache(restaurantId) {
  if (!restaurantId) return null;
  try {
    return JSON.parse(localStorage.getItem(CACHE_PREFIX + restaurantId));
  } catch {
    return null;
  }
}

/**
 * Applies the restaurant's published Design Studio theme to every page (menu, cart, orders, ...)
 * by writing the theme variables onto <html>. The last design is cached per restaurant so
 * pages paint with the right colours immediately.
 */
export function StoreThemeProvider({ children }) {
  const routeMatch = useMatch('/restaurant/:restaurantId/*');
  const { restaurantId: cartRestaurantId } = useCart();
  const [overrideId, setThemeRestaurantId] = useState('');
  const restaurantId = routeMatch?.params.restaurantId || overrideId || cartRestaurantId;

  const [fetched, setFetched] = useState({ id: '', design: null });
  const design = fetched.id === restaurantId ? fetched.design : readCache(restaurantId);

  useEffect(() => {
    if (!restaurantId) return undefined;
    let active = true;
    designService
      .getByRestaurant(restaurantId)
      .then((res) => {
        const data = res.data?.data;
        if (!active || !data) return;
        const next = {
          activeTheme: data.activeTheme || 'classic',
          classicConfig: mergeClassicConfig(data.classicConfig),
        };
        localStorage.setItem(CACHE_PREFIX + restaurantId, JSON.stringify(next));
        setFetched({ id: restaurantId, design: next });
      })
      .catch(() => {
        // keep cached/default colours when the design can't be fetched
      });
    return () => {
      active = false;
    };
  }, [restaurantId]);

  const cssVars = useMemo(
    () => (design ? buildClassicCssVars(design.classicConfig) : null),
    [design],
  );

  useEffect(() => {
    if (!cssVars) return undefined;
    const root = document.documentElement;
    Object.entries(cssVars).forEach(([key, value]) => root.style.setProperty(key, value));
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const previousThemeColor = themeColor?.getAttribute('content');
    themeColor?.setAttribute('content', cssVars['--qr-primary']);
    return () => {
      Object.keys(cssVars).forEach((key) => root.style.removeProperty(key));
      if (themeColor && previousThemeColor) themeColor.setAttribute('content', previousThemeColor);
    };
  }, [cssVars]);

  const value = useMemo(
    () => ({ design, setThemeRestaurantId }),
    [design],
  );

  return <StoreThemeContext.Provider value={value}>{children}</StoreThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export const useStoreTheme = () => useContext(StoreThemeContext);
