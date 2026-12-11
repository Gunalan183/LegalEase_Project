import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Scale,
  LayoutDashboard,
  Calendar,
  Briefcase,
  FileText,
  FolderOpen,
  Users,
  UserCheck,
  Clock,
  BookOpen,
  Bell,
  LogOut,
  Menu,
  X,
  User
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getNotifications, saveNotifications } from '../data/mockData';

const navByRole = {
  client: [
    { to: '/client/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/client/appointments', label: 'Appointments', icon: Calendar },
    { to: '/client/cases', label: 'My Cases', icon: Briefcase },
    { to: '/client/documents', label: 'Documents', icon: FolderOpen },
    { to: '/client/lawyers', label: 'Find Lawyers', icon: Users },
    { to: '/profile', label: 'Profile', icon: User }
  ],
  lawyer: [
    { to: '/lawyer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/lawyer/appointments', label: 'Appointments', icon: Calendar },
    { to: '/lawyer/cases', label: 'Cases', icon: Briefcase },
    { to: '/lawyer/availability', label: 'Availability', icon: Clock },
    { to: '/lawyer/documents', label: 'Documents', icon: FolderOpen },
    { to: '/lawyer/profile', label: 'My Profile', icon: User },
    { to: '/articles', label: 'Articles', icon: BookOpen }
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/lawyers', label: 'Lawyers', icon: UserCheck },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
    { to: '/admin/articles', label: 'Articles', icon: FileText },
    { to: '/profile', label: 'Profile', icon: User }
  ]
};

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(getNotifications());

  const items = navByRole[user?.role] || navByRole.client;
  const unread = notes.filter((n) => !n.read).length;

  // Get current page title based on route
  const getCurrentPageTitle = () => {
    const path = location.pathname;
    
    // Find matching nav item
    const currentItem = items.find(item => {
      if (item.to === path) return true;
      // Check if current path starts with the nav item path (for nested routes)
      if (path.startsWith(item.to) && item.to !== '/') return true;
      return false;
    });

    if (currentItem) {
      return currentItem.label;
    }

    // Fallback: Extract page name from path
    const segments = path.split('/').filter(Boolean);
    if (segments.length > 1) {
      const pageName = segments[segments.length - 1];
      return pageName.charAt(0).toUpperCase() + pageName.slice(1).replace(/-/g, ' ');
    }

    return 'Dashboard';
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const markAllRead = () => {
    const updated = notes.map((n) => ({ ...n, read: true }));
    setNotes(updated);
    saveNotifications(updated);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {open && (
        <button
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed lg:fixed z-40 inset-y-0 left-0 w-72 bg-navy-900 text-white transform transition-transform lg:translate-x-0 flex flex-col ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 flex-shrink-0">
          <Link to="/" className="flex items-center space-x-2">
            <div className="bg-gold-500 p-2 rounded-lg">
              <Scale className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">LegalEase</span>
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-white/10 flex-shrink-0">
          <p className="text-sm text-gray-300">Signed in as</p>
          <p className="font-semibold truncate">{user?.fullName}</p>
          <p className="text-xs text-gold-400 capitalize mt-1">{user?.role}</p>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto flex-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive ? 'bg-white/15 text-white' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 lg:ml-72">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 sm:px-6">
          <button className="lg:hidden text-navy-800" onClick={() => setOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:block">
            <p className="text-lg font-semibold text-navy-900">{getCurrentPageTitle()}</p>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <div className="relative">
              <button
                onClick={() => setShowNotes((v) => !v)}
                className="relative p-2 rounded-lg hover:bg-gray-100"
              >
                <Bell className="w-5 h-5 text-navy-800" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
              {showNotes && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-20">
                  <div className="flex items-center justify-between px-4 py-3 border-b">
                    <p className="font-semibold text-navy-900">Notifications</p>
                    <button onClick={markAllRead} className="text-xs text-navy-600">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notes.map((n) => (
                      <div key={n.id} className={`px-4 py-3 border-b last:border-0 ${n.read ? '' : 'bg-navy-50'}`}>
                        <p className="text-sm font-medium text-navy-900">{n.title}</p>
                        <p className="text-xs text-gray-600 mt-1">{n.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
