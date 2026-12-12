import { createContext, useContext, useState, useEffect } from 'react';
import authService from '../services/authService';
import userService from '../services/userService';
import restaurantService from '../services/restaurantService';
import organizationService from '../services/organizationService';
import { unregisterPushForStaff } from '../services/notificationService';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [notificationSettingsLoading, setNotificationSettingsLoading] =
    useState(false);

  const fetchNotificationSettings = async (userData) => {
    if (!['captain', 'kitchen', 'manager', 'staff'].includes(userData?.role)) return;
    setNotificationSettingsLoading(true);
    try {
      const res = await userService.getNotificationSettings();
      setNotificationsEnabled(res.data.data.enabled);
    } catch {
      setNotificationsEnabled(true);
    } finally {
      setNotificationSettingsLoading(false);
    }
  };

  const updateNotificationSettings = async (enabled) => {
    const res = await userService.updateNotificationSettings(enabled);
    setNotificationsEnabled(res.data.data.enabled);
  };

  const fetchOrgData = async (userData) => {
    if (!userData?.organizationId || !['super_admin', 'org_admin'].includes(userData?.role)) return;
    try {
      const res = await organizationService.getOne(userData.organizationId);
      const org = res.data.data;
      setOrganization(org);
      setSubscription(org.subscriptionPlan || null);
    } catch {
      // silently fail
    }
  };

  const fetchRestaurantData = async (userData) => {
    if (!userData?.restaurantId) return;
    try {
      const res = await restaurantService.getOne(userData.restaurantId);
      const rest = res.data.data;
      setRestaurant(rest);
      // Use the populated organization & subscriptionPlan returned on the restaurant when available.
      if (rest.organizationId && typeof rest.organizationId === 'object') {
        setOrganization(rest.organizationId);
        if (rest.organizationId.subscriptionPlan) {
          setSubscription(rest.organizationId.subscriptionPlan);
          return;
        }
      }
      if (
        rest.organizationId &&
        ['super_admin', 'org_admin'].includes(userData?.role)
      ) {
        const orgId = rest.organizationId?._id || rest.organizationId;
        try {
          const orgRes = await organizationService.getOne(orgId);
          const org = orgRes.data.data;
          setOrganization(org);
          setSubscription(org.subscriptionPlan || null);
        } catch {
          // ignore
        }
      }
    } catch {
      // silently fail - subscription data is optional
    }
  };

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('accessToken');
      const savedUser = localStorage.getItem('user');
      if (token && savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          setUser(parsed);
          await Promise.all([
            fetchNotificationSettings(parsed),
            fetchOrgData(parsed),
            fetchRestaurantData(parsed),
          ]);
        } catch {
          localStorage.clear();
        }
      }
      setLoading(false);
    };
    initAuth();
  }, []);

  const login = async (email, password) => {
    const { data } = await authService.login({ email, password });
    const result = data.data;
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setUser(result.user);
    await fetchNotificationSettings(result.user);
    await fetchOrgData(result.user);
    await fetchRestaurantData(result.user);
    return result;
  };

  const loginCaptain = async (passcode, restaurantId) => {
    const fn = authService.loginCaptain || authService.loginManager;
    const { data } = await fn({ passcode, restaurantId });
    const result = data.data;
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setUser(result.user);
    await fetchNotificationSettings(result.user);
    await fetchOrgData(result.user);
    await fetchRestaurantData(result.user);
    return result;
  };

  const loginKitchen = async (passcode, restaurantId) => {
    const fn = authService.loginKitchen || authService.loginStaff;
    const { data } = await fn({ passcode, restaurantId });
    const result = data.data;
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setUser(result.user);
    await fetchNotificationSettings(result.user);
    await fetchOrgData(result.user);
    await fetchRestaurantData(result.user);
    return result;
  };

  const loginManager = async (passcode, restaurantId) => {
    const fn = authService.loginCaptain || authService.loginManager;
    const { data } = await fn({ passcode, restaurantId });
    const result = data.data;
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setUser(result.user);
    await fetchNotificationSettings(result.user);
    await fetchOrgData(result.user);
    await fetchRestaurantData(result.user);
    return result;
  };

  const loginStaff = async (passcode, restaurantId) => {
    const fn = authService.loginKitchen || authService.loginStaff;
    const { data } = await fn({ passcode, restaurantId });
    const result = data.data;
    localStorage.setItem('accessToken', result.accessToken);
    localStorage.setItem('refreshToken', result.refreshToken);
    localStorage.setItem('user', JSON.stringify(result.user));
    setUser(result.user);
    await fetchNotificationSettings(result.user);
    await fetchOrgData(result.user);
    await fetchRestaurantData(result.user);
    return result;
  };

  const refreshOrgData = async () => {
    const currentUser = user || JSON.parse(localStorage.getItem('user'));
    if (currentUser) {
      await fetchOrgData(currentUser);
    }
  };

  const logout = async () => {
    // Detach this browser's push token while the access token is still stored.
    if (localStorage.getItem('accessToken')) {
      await unregisterPushForStaff();
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    setUser(null);
    setNotificationsEnabled(true);
    setNotificationSettingsLoading(false);
    setOrganization(null);
    setRestaurant(null);
    setSubscription(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        restaurant,
        subscription,
        notificationsEnabled,
        notificationSettingsLoading,
        updateNotificationSettings,
        login,
        loginCaptain,
        loginKitchen,
        loginManager,
        loginStaff,
        logout,
        refreshOrgData,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
