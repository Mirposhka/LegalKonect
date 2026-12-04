import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { resolveStorageUrl } from '../config/api.config';
import {
  Scale,
  Bell,
  Search,
  Calendar,
  Briefcase,
  User,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Clock,
  CreditCard,
  XCircle,
  CheckCircle2,
  LayoutDashboard,
} from 'lucide-react';
import { notificationService, Notification } from '../services/notificationService';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [logoError, setLogoError] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarError(false);
  }, [user?.profile_picture, user?.profile_picture_url, user?.lawyer?.profile_photo]);

  useEffect(() => {
    setShowMobileMenu(false);
    setShowDropdown(false);
    setShowNotifications(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowDropdown(false);
        setShowNotifications(false);
        setShowMobileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    notificationService.start();
    const unsubscribe = notificationService.subscribe((notifs, unread) => {
      setNotifications(notifs);
      setUnreadCount(unread);
    });
    return () => {
      unsubscribe();
    };
  }, [user]);

  const isLawyer = !!user?.lawyer;
  const isApprovedLawyer = user?.lawyer?.status === 'approved';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  const getRoleDisplay = () => {
    if (!user) return 'Guest';
    if (user.role === 'super_admin') return 'Super Admin';
    if (user.role === 'admin') return 'Admin';
    if (isLawyer) return isApprovedLawyer ? 'Verified Counsel' : 'Pending Verification';
    return 'Client';
  };

  const getTimeAgo = (dateString: string) => {
    const seconds = Math.floor((Date.now() - new Date(dateString).getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateString).toLocaleDateString();
  };

  const avatarUrl =
    resolveStorageUrl(user?.profile_picture_url) ||
    resolveStorageUrl(user?.profile_picture) ||
    resolveStorageUrl(user?.lawyer?.profile_photo);

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.read_at) {
      await notificationService.markAsRead(notification.id);
    }
    setShowNotifications(false);

    const type = notification.type.toLowerCase();
    const data = notification.data || {};

    if (type.includes('payment')) {
      navigate(isLawyer ? '/lawyer/appointments?status=confirmed' : '/appointments');
    } else if (type.includes('reschedule')) {
      navigate(isLawyer ? '/lawyer/appointments?status=reschedule' : '/appointments');
    } else if (type.includes('cancel')) {
      navigate(isLawyer ? '/lawyer/appointments?status=cancelled' : '/appointments');
    } else if (type.includes('complete')) {
      navigate(isLawyer ? '/lawyer/appointments?status=completed' : '/appointments');
    } else if (type.includes('case')) {
      navigate(isLawyer ? '/lawyer/cases' : '/cases');
    } else if (type.includes('verification')) {
      if (isAdmin) navigate('/admin/verifications');
      else navigate(isLawyer ? '/lawyer/dashboard' : '/');
    } else if (type.includes('review')) {
      navigate(isLawyer ? '/lawyer/dashboard' : '/appointments');
    } else {
      navigate(isLawyer ? '/lawyer/appointments' : '/appointments');
    }
  };

  const navLinks = [
    { to: '/lawyers', label: 'Directory', icon: Search },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
    { to: '/cases', label: 'Cases', icon: Briefcase },
  ];

  const renderNotifIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes('reschedule')) return <Clock className="w-4 h-4 text-amber-700" />;
    if (t.includes('cancel')) return <XCircle className="w-4 h-4 text-rose-700" />;
    if (t.includes('payment')) return <CreditCard className="w-4 h-4 text-emerald-700" />;
    return <CheckCircle2 className="w-4 h-4 text-primary-700" />;
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/95 backdrop-blur-sm border-t-2 border-t-brass-500 border-b border-line">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          {!logoError ? (
            <img
              src="/legalkonect.png"
              alt="LegalKonect"
              className="w-10 h-10 rounded-md object-cover"
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="w-8 h-8 rounded-md bg-chambers-800 flex items-center justify-center">
              <Scale className="w-4 h-4 text-brass-300" />
            </div>
          )}
          <span className="text-[17px] font-semibold tracking-tight text-chambers-900">
            LegalKonect
          </span>
        </Link>

        {/* Center Nav Links (Desktop) */}
        {user && !isLawyer && !isAdmin && (
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {navLinks.map(({ to, label, icon: Icon }) => {
              const active =
                location.pathname === to ||
                (to === '/lawyers' && location.pathname.startsWith('/lawyers/'));
              return (
                <Link
                  key={to}
                  to={to}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? 'bg-chambers-800 text-white'
                      : 'text-ink-muted hover:text-chambers-800 hover:bg-chambers-50'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {user ? (
            <>
              {/* Quick portal link for lawyer/admin if they land on a public page */}
              {(isLawyer || isAdmin) && (
                <Link
                  to={isAdmin ? '/admin' : '/lawyer/dashboard'}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-chambers-800 text-white hover:bg-chambers-900 transition-colors"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
              )}

              {/* Notifications (visible on BOTH desktop and mobile) */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications((prev) => !prev);
                    setShowDropdown(false);
                  }}
                  aria-label="Notifications"
                  className="relative p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 bg-rose-600 text-white text-[10px] font-semibold rounded-full flex items-center justify-center tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 max-h-[28rem] bg-white rounded-xl shadow-card-hover border border-line overflow-hidden z-50 animate-fade-in">
                    <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-slate-900">Notifications</h3>
                      <div className="flex items-center gap-2">
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={async (e) => {
                              e.stopPropagation();
                              await notificationService.markAllAsRead();
                              setUnreadCount(0);
                              setNotifications((prev) =>
                                prev.map((n) => ({ ...n, read_at: new Date().toISOString() }))
                              );
                            }}
                            className="text-xs font-medium text-primary-700 hover:text-primary-900"
                          >
                            Mark all read
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setShowNotifications(false)}
                          aria-label="Close notifications"
                          className="p-1 text-slate-400 hover:text-slate-600 rounded"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="max-h-[23rem] overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <div className="py-10 px-4 text-center">
                          <Bell className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-sm text-slate-500">You&apos;re all caught up.</p>
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => handleNotificationClick(n)}
                            className={`w-full px-4 py-3 text-left hover:bg-slate-50 transition-colors flex items-start gap-3 ${
                              !n.read_at ? 'bg-primary-50/40' : 'bg-white'
                            }`}
                          >
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                              {renderNotifIcon(n.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {n.title}
                                </p>
                                {!n.read_at && (
                                  <span className="w-2 h-2 rounded-full bg-primary-600 shrink-0" />
                                )}
                              </div>
                              <p className="text-xs text-slate-600 line-clamp-2 mt-0.5">
                                {n.message}
                              </p>
                              <p className="text-[11px] text-slate-400 mt-1">
                                {getTimeAgo(n.created_at)}
                              </p>
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu (Desktop) */}
              <div className="relative hidden md:block" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowDropdown((prev) => !prev);
                    setShowNotifications(false);
                  }}
                  aria-label="Account menu"
                  className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-lg border border-line hover:border-slate-300 bg-white transition-colors"
                >
                  {avatarUrl && !avatarError ? (
                    <img
                      src={avatarUrl}
                      alt={user.name}
                      onError={() => setAvatarError(true)}
                      className="w-7 h-7 rounded-md object-cover"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-md bg-chambers-800 text-white text-xs font-semibold flex items-center justify-center">
                      {initials}
                    </div>
                  )}
                  <span className="text-sm font-medium text-slate-800 max-w-[120px] truncate">
                    {user.name}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-card-hover border border-line py-1.5 z-50 animate-fade-in">
                    <div className="px-3.5 py-2.5 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                      <span className="inline-block mt-1.5 px-2 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 rounded">
                        {getRoleDisplay()}
                      </span>
                    </div>

                    {!isLawyer && !isAdmin && (
                      <Link
                        to="/profile"
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-slate-400" />
                        Profile &amp; Location
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={logout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Menu Toggle */}
              <button
                type="button"
                onClick={() => setShowMobileMenu((prev) => !prev)}
                aria-label="Toggle menu"
                className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              >
                {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/lawyer/register"
                className="hidden sm:inline-flex items-center px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                For Lawyers
              </Link>
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-chambers-800 hover:bg-chambers-900 rounded-lg transition-colors"
              >
                Get started
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {user && showMobileMenu && (
        <div className="md:hidden bg-white border-b border-line px-4 py-3 space-y-1 shadow-card animate-fade-in">
          <div className="px-3 py-2 mb-2 border-b border-slate-100">
            <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
            <p className="text-xs text-slate-500 truncate">{user.email}</p>
          </div>
          {!isLawyer && !isAdmin && (
            <>
              {navLinks.map(({ to, label, icon: Icon }) => {
                const active = location.pathname === to;
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-chambers-800 text-white' : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </Link>
                );
              })}
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <User className="w-4 h-4" />
                Profile &amp; Location
              </Link>
            </>
          )}
          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      )}
    </header>
  );
};

export default Navigation;
