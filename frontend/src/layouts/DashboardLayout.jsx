import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Scale,
  LayoutDashboard,
  Calendar,
  CalendarDays,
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
  User,
  Sparkles,
  HandHeart,
  MessageSquare
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { getNotifications, saveNotifications } from '../data/mockData';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { connectSocket } from '../services/socket';
import toast from 'react-hot-toast';

const navByRole = {
  client: [
    { to: '/client/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/client/appointments', labelKey: 'nav.appointments', icon: Calendar },
    { to: '/client/cases', labelKey: 'nav.myCases', icon: Briefcase },
    { to: '/client/documents', labelKey: 'nav.documents', icon: FolderOpen },
    { to: '/client/lawyers', labelKey: 'nav.findLawyers', icon: Users },
    { to: '/client/match', labelKey: 'nav.smartMatch', icon: Sparkles },
    { to: '/client/assistant', labelKey: 'nav.aiAssistant', icon: Sparkles },
    { to: '/client/messages', labelKey: 'nav.messages', icon: MessageSquare },
    { to: '/client/legal-aid', labelKey: 'nav.legalAid', icon: HandHeart },
    { to: '/profile', labelKey: 'nav.profile', icon: User }
  ],
  lawyer: [
    { to: '/lawyer/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/lawyer/appointments', labelKey: 'nav.appointments', icon: Calendar },
    { to: '/lawyer/calendar', labelKey: 'nav.calendar', icon: CalendarDays },
    { to: '/lawyer/cases', labelKey: 'nav.cases', icon: Briefcase },
    { to: '/lawyer/availability', labelKey: 'nav.availability', icon: Clock },
    { to: '/lawyer/documents', labelKey: 'nav.documents', icon: FolderOpen },
    { to: '/lawyer/profile', labelKey: 'nav.myProfile', icon: User },
    { to: '/lawyer/assistant', labelKey: 'nav.aiAssistant', icon: Sparkles },
    { to: '/lawyer/messages', labelKey: 'nav.messages', icon: MessageSquare },
    { to: '/articles', labelKey: 'nav.articles', icon: BookOpen }
  ],
  admin: [
    { to: '/admin/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard },
    { to: '/admin/users', labelKey: 'nav.users', icon: Users },
    { to: '/admin/lawyers', labelKey: 'nav.lawyers', icon: UserCheck },
    { to: '/admin/appointments', labelKey: 'nav.appointments', icon: Calendar },
    { to: '/admin/articles', labelKey: 'nav.articles', icon: FileText },
    { to: '/profile', labelKey: 'nav.profile', icon: User }
  ]
};

const DashboardLayout = () => {
  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState(getNotifications());

  const items = navByRole[user?.role] || navByRole.client;
  const unread = notes.filter((n) => !n.read).length;
  const isAdmin = user?.role === 'admin';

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
      return t(currentItem.labelKey);
    }

    // Fallback: Extract page name from path
    const segments = path.split('/').filter(Boolean);
    if (segments.length > 1) {
      const pageName = segments[segments.length - 1];
      return pageName.charAt(0).toUpperCase() + pageName.slice(1).replace(/-/g, ' ');
    }

    return 'Dashboard';
  };

  // Subtitle shown under the page title for select pages
  const getCurrentPageSubtitle = () => {
    if (location.pathname.endsWith('/assistant')) {
      return t('assistant.subtitle');
    }
    return null;
  };

  const getCurrentPageDisplayTitle = () => {
    if (location.pathname.endsWith('/assistant')) {
      return t('assistant.title');
    }
    return getCurrentPageTitle();
  };

  // Real-time notifications via Socket.IO
  useEffect(() => {
    if (!user) return;
    const socket = connectSocket();
    if (!socket) return;

    const onNotification = (n) => {
      setNotes((prev) => [{ ...n }, ...prev.filter((x) => x.id !== n.id)]);
      if (n.title) toast.success(`${n.title}: ${n.message}`, { duration: 4000 });
    };

    socket.on('notification', onNotification);
    return () => socket.off('notification', onNotification);
  }, [user]);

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
    <div className={`min-h-screen flex ${isAdmin ? 'bg-[#07070d]' : 'bg-gray-50'}`}>
      {open && (
        <button
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`fixed lg:fixed z-40 inset-y-0 left-0 ${isAdmin ? 'w-[76px]' : 'w-72'} ${isAdmin ? 'bg-[#0b0b13] border-r border-purple-500/20' : 'bg-navy-900'} text-white transform transition-transform lg:translate-x-0 flex flex-col ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className={`h-16 px-5 flex items-center ${isAdmin ? 'justify-center' : 'justify-between'} border-b ${isAdmin ? 'border-purple-500/15' : 'border-white/10'} flex-shrink-0`}>
          <Link to="/" className={`flex items-center ${isAdmin ? '' : 'space-x-2'}`} title="LegalEase">
            <div className={`${isAdmin ? 'bg-purple-600 shadow-[0_0_18px_rgba(147,51,234,0.55)]' : 'bg-gold-500'} p-2 rounded-lg`}>
              <Scale className="w-5 h-5 text-white" />
            </div>
            {!isAdmin && <span className="text-xl font-bold">LegalEase</span>}
          </Link>
          <button className="lg:hidden" onClick={() => setOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {isAdmin ? (
          <div className="py-4 border-b border-purple-500/15 flex-shrink-0 flex flex-col items-center gap-1">
            <div className="w-9 h-9 rounded-full bg-purple-600/20 border border-purple-500/40 flex items-center justify-center">
              <span className="text-sm font-bold text-purple-300">{user?.fullName?.charAt(0)?.toUpperCase() || 'A'}</span>
            </div>
            <p className="text-[10px] font-semibold text-purple-300 uppercase tracking-wider mt-1">Admin</p>
          </div>
        ) : (
          <div className="px-5 py-4 border-b border-white/10 flex-shrink-0">
            <p className="text-sm text-gray-300">{t('common.signedInAs')}</p>
            <p className="font-semibold truncate">{user?.fullName}</p>
            <p className="text-xs text-gold-400 capitalize mt-1">{user?.role}</p>
          </div>
        )}

        <nav className={`p-3 space-y-1.5 overflow-y-auto flex-1 ${isAdmin ? 'flex flex-col items-center' : ''}`}>
          {items.map(({ to, labelKey, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setOpen(false)}
              title={isAdmin ? t(labelKey) : undefined}
              className={({ isActive }) =>
                `flex items-center ${isAdmin ? 'justify-center w-11 h-11' : 'gap-3 px-3 py-2.5'} rounded-xl text-sm font-medium transition ${
                  isAdmin
                    ? isActive
                      ? 'bg-purple-600/20 text-purple-300 border border-purple-500/50 shadow-[0_0_14px_rgba(147,51,234,0.35)]'
                      : 'text-slate-400 hover:bg-white/5 hover:text-purple-200 border border-transparent'
                    : isActive
                      ? 'bg-white/15 text-white'
                      : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {!isAdmin && t(labelKey)}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className={`flex-1 flex flex-col min-w-0 ${isAdmin ? 'lg:ml-[76px]' : 'lg:ml-72'}`}>
        <header className={`h-16 flex items-center justify-between px-4 sm:px-6 border-b backdrop-blur-md sticky top-0 z-20 ${isAdmin ? 'bg-[#0b0b13]/85 border-purple-500/20' : 'bg-white border-gray-200'}`}>
          <button className={`lg:hidden ${isAdmin ? 'text-purple-300' : 'text-navy-800'}`} onClick={() => setOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
          <div className="hidden sm:flex items-center gap-3">
            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] px-2 py-0.5 rounded border ${isAdmin ? 'text-purple-300 border-purple-500/40 bg-purple-500/10' : 'hidden'}`}>
              Admin Console
            </span>
            <div>
              <p className={`text-lg font-semibold leading-tight ${isAdmin ? 'text-white' : 'text-navy-900'}`}>{getCurrentPageDisplayTitle()}</p>
              {getCurrentPageSubtitle() && (
                <p className={`text-xs mt-0.5 ${isAdmin ? 'text-purple-300/70' : 'text-slate-500'}`}>{getCurrentPageSubtitle()}</p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 ml-auto">
            <LanguageSwitcher dark={isAdmin} />
            <div className="relative">
              <button
                onClick={() => setShowNotes((v) => !v)}
                className={`relative p-2 rounded-lg transition ${isAdmin ? 'hover:bg-white/5 text-slate-300' : 'hover:bg-gray-100 text-navy-800'}`}
              >
                <Bell className="w-5 h-5" />
                {unread > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center">
                    {unread}
                  </span>
                )}
              </button>
              {showNotes && (
                <div className={`absolute right-0 mt-2 w-80 rounded-xl shadow-2xl border z-20 ${isAdmin ? 'bg-[#12121c] border-purple-500/25' : 'bg-white border-gray-200'}`}>
                  <div className={`flex items-center justify-between px-4 py-3 border-b ${isAdmin ? 'border-purple-500/15' : ''}`}>
                    <p className={`font-semibold ${isAdmin ? 'text-white' : 'text-navy-900'}`}>{t('common.notifications')}</p>
                    <button onClick={markAllRead} className={`text-xs ${isAdmin ? 'text-purple-400' : 'text-navy-600'}`}>
                      {t('common.markAllRead')}
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notes.map((n) => {
                      const inner = (
                        <>
                          <p className={`text-sm font-medium ${isAdmin ? 'text-white' : 'text-navy-900'}`}>{n.title}</p>
                          <p className={`text-xs mt-1 ${isAdmin ? 'text-slate-400' : 'text-gray-600'}`}>{n.message}</p>
                        </>
                      );
                      const cls = `px-4 py-3 border-b last:border-0 ${isAdmin ? 'border-purple-500/10' : ''} ${n.read ? '' : isAdmin ? 'bg-purple-500/10' : 'bg-navy-50'}`;
                      return n.link ? (
                        <Link key={n.id} to={n.link} onClick={() => setShowNotes(false)} className={`${cls} block hover:bg-navy-100/60 transition`}>
                          {inner}
                        </Link>
                      ) : (
                        <div key={n.id} className={cls}>{inner}</div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
            <button
              onClick={handleLogout}
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg transition ${isAdmin ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
            >
              <LogOut className="w-4 h-4" />
              {t('nav.logout')}
            </button>
          </div>
        </header>

        <main className={`flex-1 p-4 sm:p-6 overflow-auto ${isAdmin ? 'bg-[radial-gradient(ellipse_at_top,_rgba(124,58,237,0.08),_transparent_60%)]' : ''}`}>
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
