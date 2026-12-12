import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import useSubscription from '../hooks/useSubscription';
import { useNavigate } from 'react-router-dom';
import { HiOutlineMenu, HiOutlineLogout, HiOutlineUser, HiSparkles } from 'react-icons/hi';
import { APP_VERSION } from '../config/version';

export default function Header({ setSidebarOpen }) {
  const { user, logout } = useAuth();
  const { showOnlyMenuItems } = useSubscription();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-stroke bg-card px-4 py-3 shadow-sm sm:px-6">
      <button
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        onClick={() => setSidebarOpen(true)}
      >
        <HiOutlineMenu size={22} />
      </button>

      <div className="hidden lg:block">
        <h1 className="text-lg font-semibold text-slate-800">
          {showOnlyMenuItems ? 'Menu Management' : 'Dashboard'}
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent('qrserv:open-release-notes'))}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs hover:bg-slate-50 hover:text-primary transition cursor-pointer"
          title={`View Release Notes (${APP_VERSION})`}
        >
          <HiSparkles size={14} className="text-amber-500" />
          <span>What's New</span>
          <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[10px] text-slate-500">{APP_VERSION}</span>
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-slate-100 cursor-pointer"
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white text-sm font-medium">
              {user?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-800">{user?.name || 'Admin'}</p>
              <p className="text-xs text-slate-500">{user?.role?.replace('_', ' ')}</p>
            </div>
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 rounded-lg border border-stroke bg-card py-2 shadow-lg">
              <div className="border-b border-stroke px-4 py-2 sm:hidden">
                <p className="text-sm font-medium">{user?.name}</p>
                <p className="text-xs text-slate-500">{user?.role?.replace('_', ' ')}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  window.dispatchEvent(new CustomEvent('qrserv:open-release-notes'));
                }}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <HiSparkles size={18} className="text-amber-500" />
                Release Notes
              </button>
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-slate-100 cursor-pointer"
              >
                <HiOutlineLogout size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
