import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Scale, Menu, X, LogOut, ChevronDown, LayoutDashboard, UserCircle, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import LanguageSwitcher from './LanguageSwitcher';

const Navbar = () => {
  const { t } = useTranslation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    
    const dashboardRoutes = {
      client: '/client/dashboard',
      lawyer: '/lawyer/dashboard',
      admin: '/admin/dashboard'
    };
    
    return dashboardRoutes[user.role] || '/';
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'bg-white/95 backdrop-blur-md shadow-lg' 
        : 'bg-white shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo and Brand - Enhanced */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="absolute inset-0 bg-gold-400 rounded-xl blur opacity-25 group-hover:opacity-40 transition"></div>
                <div className="relative bg-gradient-to-br from-navy-900 to-navy-700 p-2.5 rounded-xl transform group-hover:scale-105 transition-transform">
                  <Scale className="w-6 h-6 text-gold-400" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-navy-900 tracking-tight">
                  LegalEase
                </span>
                <span className="text-xs text-gray-500 -mt-1 hidden sm:block">Your Legal Partner</span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation - Modern Style */}
          <div className="hidden lg:flex items-center gap-1 bg-navy-50 px-2 py-2 rounded-xl border-2 border-navy-100">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive('/') 
                  ? 'text-white bg-navy-900 shadow-md' 
                  : 'text-gray-700 hover:text-navy-900 hover:bg-white'
              }`}
            >
              {t('nav.home')}
            </Link>
            
            <Link
              to="/lawyers"
              className={`px-4 py-2 rounded-lg font-medium transition-all inline-flex items-center gap-1.5 ${
                isActive('/lawyers') 
                  ? 'text-white bg-navy-900 shadow-md' 
                  : 'text-gray-700 hover:text-navy-900 hover:bg-white'
              }`}
            >
              <Search className="w-4 h-4" />
              {t('nav.findLawyers')}
            </Link>
            
            <Link
              to="/articles"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive('/articles') 
                  ? 'text-white bg-navy-900 shadow-md' 
                  : 'text-gray-700 hover:text-navy-900 hover:bg-white'
              }`}
            >
              {t('nav.legalArticles')}
            </Link>

            <Link
              to="/about"
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                isActive('/about') 
                  ? 'text-white bg-navy-900 shadow-md' 
                  : 'text-gray-700 hover:text-navy-900 hover:bg-white'
              }`}
            >
              {t('nav.about')}
            </Link>
          </div>

          {/* Auth Section - Enhanced */}
          <div className="hidden lg:flex items-center gap-3">
            <LanguageSwitcher />
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  className="px-6 py-2.5 text-white bg-navy-700 font-semibold rounded-lg hover:bg-navy-800 transition-all shadow-md hover:shadow-lg"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-6 py-2.5 bg-gradient-to-r from-gold-500 to-gold-600 text-white font-semibold rounded-lg hover:from-gold-600 hover:to-gold-700 transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  {t('nav.getStarted')}
                </Link>
              </>
            ) : (
              <div className="relative">
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-lg hover:bg-gray-50 transition-all group"
                >
                  <div className="w-9 h-9 bg-gradient-to-br from-navy-900 to-navy-700 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                    {user?.fullName?.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:block text-left">
                    <div className="text-sm font-semibold text-navy-900">{user?.fullName}</div>
                    <div className="text-xs text-gray-500 capitalize">{user?.role}</div>
                  </div>
                  <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isProfileOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown - Enhanced */}
                {isProfileOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={() => setIsProfileOpen(false)}
                    ></div>
                    <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-2xl py-2 border border-gray-100 z-20 overflow-hidden">
                      <div className="px-4 py-3 bg-gradient-to-r from-navy-50 to-blue-50 border-b border-gray-100">
                        <div className="font-semibold text-navy-900">{user?.fullName}</div>
                        <div className="text-sm text-gray-600">{user?.email}</div>
                      </div>
                      
                      <div className="py-2">
                        <Link
                          to={getDashboardLink()}
                          className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-navy-50 hover:text-navy-900 transition-colors group"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <LayoutDashboard className="w-4 h-4 text-gray-400 group-hover:text-navy-600" />
                          <span className="font-medium">{t('nav.dashboard')}</span>
                        </Link>
                        
                        <Link
                          to="/profile"
                          className="flex items-center gap-3 px-4 py-2.5 text-gray-700 hover:bg-navy-50 hover:text-navy-900 transition-colors group"
                          onClick={() => setIsProfileOpen(false)}
                        >
                          <UserCircle className="w-4 h-4 text-gray-400 group-hover:text-navy-600" />
                          <span className="font-medium">{t('nav.myProfile')}</span>
                        </Link>
                      </div>
                      
                      <div className="border-t border-gray-100 py-2">
                        <button
                          onClick={() => {
                            setIsProfileOpen(false);
                            handleLogout();
                          }}
                          className="flex items-center gap-3 w-full px-4 py-2.5 text-red-600 hover:bg-red-50 transition-colors group"
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="font-medium">{t('nav.logout')}</span>
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Button - Enhanced */}
          <div className="flex items-center gap-3 lg:hidden">
            <LanguageSwitcher />
            {isAuthenticated && (
              <div className="w-8 h-8 bg-gradient-to-br from-navy-900 to-navy-700 rounded-full flex items-center justify-center text-white font-semibold text-xs">
                {user?.fullName?.charAt(0).toUpperCase()}
              </div>
            )}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 text-gray-700 hover:text-navy-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu - Enhanced */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-gray-100 bg-white">
            <div className="py-4 space-y-1">
              {isAuthenticated && (
                <div className="px-4 py-3 bg-gradient-to-r from-navy-50 to-blue-50 mb-3 rounded-lg mx-4">
                  <div className="font-semibold text-navy-900">{user?.fullName}</div>
                  <div className="text-sm text-gray-600">{user?.email}</div>
                  <div className="text-xs text-gray-500 capitalize mt-1">Role: {user?.role}</div>
                </div>
              )}

              <Link
                to="/"
                className={`block px-4 py-3 font-medium rounded-lg mx-4 transition-colors ${
                  isActive('/') 
                    ? 'text-navy-900 bg-navy-50' 
                    : 'text-gray-700 hover:text-navy-900 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.home')}
              </Link>

              <Link
                to="/lawyers"
                className={`flex items-center gap-2 px-4 py-3 font-medium rounded-lg mx-4 transition-colors ${
                  isActive('/lawyers') 
                    ? 'text-navy-900 bg-navy-50' 
                    : 'text-gray-700 hover:text-navy-900 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                <Search className="w-4 h-4" />
                {t('nav.findLawyers')}
              </Link>

              <Link
                to="/articles"
                className={`block px-4 py-3 font-medium rounded-lg mx-4 transition-colors ${
                  isActive('/articles') 
                    ? 'text-navy-900 bg-navy-50' 
                    : 'text-gray-700 hover:text-navy-900 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.legalArticles')}
              </Link>

              <Link
                to="/about"
                className={`block px-4 py-3 font-medium rounded-lg mx-4 transition-colors ${
                  isActive('/about') 
                    ? 'text-navy-900 bg-navy-50' 
                    : 'text-gray-700 hover:text-navy-900 hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {t('nav.about')}
              </Link>

              <div className="h-px bg-gray-200 my-3 mx-4"></div>

              {!isAuthenticated ? (
                <div className="px-4 space-y-2">
                  <Link
                    to="/login"
                    className="block text-center px-6 py-3 text-navy-900 font-semibold hover:bg-gray-50 rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="block text-center px-6 py-3 bg-gradient-to-r from-navy-900 to-navy-800 text-white font-semibold rounded-lg hover:from-navy-800 hover:to-navy-700 transition-all shadow-md"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {t('nav.getStarted')}
                  </Link>
                </div>
              ) : (
                <div className="px-4 space-y-1">
                  <Link
                    to={getDashboardLink()}
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:text-navy-900 hover:bg-navy-50 font-medium rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    {t('nav.dashboard')}
                  </Link>

                  <Link
                    to="/profile"
                    className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:text-navy-900 hover:bg-navy-50 font-medium rounded-lg transition-colors"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    <UserCircle className="w-4 h-4" />
                    {t('nav.myProfile')}
                  </Link>

                  <div className="h-px bg-gray-200 my-2"></div>

                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    className="flex items-center gap-3 w-full px-4 py-3 text-red-600 hover:bg-red-50 font-medium rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('nav.logout')}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
