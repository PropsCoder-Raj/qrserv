import { useAuth } from '../contexts/AuthContext';

export default function useSubscription() {
  const { user, subscription } = useAuth();
  const isSuperAdmin = user?.role === 'super_admin';
  const showOnlyMenuItems = !isSuperAdmin && Boolean(subscription?.showOnlyMenuItems);

  // super_admin and org_admin see tables/customer data; menu-only mode still hides ordering for org_admin.
  if (isSuperAdmin || user?.role === 'org_admin') {
    return {
      hasTables: true,
      maxTables: 999999,
      hasCustomerData: true,
      customerDataIncluded: true,
      showOnlyMenuItems,
      planName: isSuperAdmin ? 'Super Admin' : (subscription?.name || 'Org Admin'),
    };
  }

  return {
    hasTables: subscription?.maxTables > 0,
    maxTables: subscription?.maxTables || 0,
    hasCustomerData: subscription?.customerDataAccess !== 'none',
    customerDataIncluded: subscription?.customerDataAccess === 'included',
    showOnlyMenuItems,
    planName: subscription?.name || 'No Plan',
  };
}
