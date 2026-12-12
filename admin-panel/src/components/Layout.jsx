import { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import useSubscription from '../hooks/useSubscription';
import ReleaseNotesModal from './ReleaseNotesModal';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, loading } = useAuth();
  const { showOnlyMenuItems } = useSubscription();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-body">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (['captain', 'kitchen', 'manager', 'staff'].includes(user.role)) {
    return (
      <Navigate
        to={showOnlyMenuItems ? '/staff/menu' : '/staff/orders'}
        replace
      />
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
      <ReleaseNotesModal />
    </div>
  );
}
