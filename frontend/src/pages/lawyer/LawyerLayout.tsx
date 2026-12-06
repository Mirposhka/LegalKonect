import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  LayoutDashboard,
  Calendar,
  Briefcase,
  CalendarDays,
  Clock,
  CreditCard,
  UserCog,
  LogOut,
  Menu,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { lawyerApi } from '../../services/lawyerApi';
import LawyerRejected from './LawyerRejected';
import { notificationService, Notification } from '../../services/notificationService';

interface LawyerStatus {
  verification_status: 'pending' | 'verified' | 'rejected';
  status?: 'suspended' | 'approved' | 'pending';
  first_name: string;
  last_name: string;
  verification_notes?: string;
}

const LawyerLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [lawyerStatus, setLawyerStatus] = useState<LawyerStatus | null>(null);
  const [loading, setLoading] = useState(true);

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };

    if (showNotifications) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [showNotifications]);

  useEffect(() => {
    notificationService.start();
    const unsubscribe = notificationService.subscribe((newNotifications) => {
      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter((n) => !n.read_at).length);
    });
    return () => {
      unsubscribe();
    };
  }, []);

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

  const handleNotificationClick = async (notification: Notification) => {
    await notificationService.markAsRead(notification.id);
    setShowNotifications(false);

    const data = notification.data;
    if (
      data?.type === 'payment' ||
      notification.type === 'payment_submitted' ||
      notification.type === 'payment_approved' ||
      data?.type === 'reschedule' ||
      notification.type.includes('reschedule') ||
      notification.type.includes('appointment_')
    ) {
      navigate('/lawyer/appointments');
    } else if (
      data?.type === 'case' ||
      notification.type === 'case_created' ||
      notification.type === 'case_updated'
    ) {
      navigate('/lawyer/cases');
    } else {
      navigate('/lawyer/dashboard');
    }
  };

  useEffect(() => {
    checkLawyerStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const checkLawyerStatus = async () => {
    try {
      const response = await lawyerApi.getProfileFresh();
      const lawyer = response.lawyer || response;
      if (lawyer.verification_status === 'rejected') {
        setLawyerStatus({
          verification_status: 'rejected',
          status: lawyer.status,
          first_name: lawyer.first_name,
          last_name: lawyer.last_name,
          verification_notes: lawyer.verification_notes,
        });
        return;
      }
      if (lawyer.status === 'pending') {
        navigate('/pending-approval', { replace: true });
        return;
      }
      setLawyerStatus({
        verification_status: lawyer.verification_status,
        status: lawyer.status,
        first_name: lawyer.first_name,
        last_name: lawyer.last_name,
        verification_notes: lawyer.verification_notes,
      });
    } catch (error: any) {
      const errorData = error.response?.data;
      if (errorData?.suspended === true || errorData?.status === 'suspended') {
        setLawyerStatus({
          verification_status: 'verified',
          status: 'suspended',
          first_name: 'Lawyer',
          last_name: '',
        });
      } else if (errorData?.rejected === true || errorData?.verification_status === 'rejected') {
        setLawyerStatus({
          verification_status: 'rejected',
          first_name: errorData.first_name || 'Lawyer',
          last_name: errorData.last_name || '',
          verification_notes: errorData.verification_notes,
        });
      } else if (error.response?.status === 403 && errorData?.message?.includes('rejected')) {
        setLawyerStatus({
          verification_status: 'rejected',
          first_name: errorData.first_name || 'Lawyer',
          last_name: errorData.last_name || '',
          verification_notes: errorData.verification_notes,
        });
      } else if (error.response?.status === 403 && errorData?.message?.includes('pending')) {
        navigate('/pending-approval', { replace: true });
      } else {
        navigate('/lawyers', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    sessionStorage.removeItem('admin_token');
    sessionStorage.removeItem('admin');
    window.location.href = '/login';
  };

  const isActive = (path: string) => {
    if (path === '/lawyer/transactions') {
      return location.pathname === '/lawyer/transactions' || location.pathname === '/lawyer/earnings';
    }
    return location.pathname === path;
  };

  const practiceNav = [
    { to: '/lawyer/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/lawyer/appointments', label: 'Appointments', icon: Calendar },
    { to: '/lawyer/cases', label: 'Active Cases', icon: Briefcase },
    { to: '/lawyer/transactions', label: 'Transactions', icon: CreditCard },
  ];

  const scheduleNav = [
    { to: '/lawyer/schedule', label: 'Weekly Schedule', icon: Clock },
    { to: '/lawyer/calendar', label: 'Google Calendar', icon: CalendarDays },
    { to: '/lawyer/profile', label: 'Chambers Profile', icon: UserCog },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="flex flex-col items-center gap-2.5">
          <div className="w-7 h-7 border-2 border-line border-t-chambers-800 rounded-full animate-spin" />
          <p className="text-ink-subtle text-xs font-medium">Loading chambers workspace...</p>
        </div>
      </div>
    );
  }

  if (lawyerStatus?.status === 'suspended') {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white rounded-xl border border-line shadow-card overflow-hidden">
          <div className="bg-oxblood-700 px-7 py-8 text-white border-b-2 border-brass-500">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-oxblood-100 mb-1">
              Directory Access Restricted
            </p>
            <h1 className="font-display text-2xl font-medium text-white">Counsel Account Suspended</h1>
          </div>
          <div className="p-7 space-y-5">
            <p className="text-sm text-ink-muted leading-relaxed">
              Your practitioner profile has been temporarily suspended by an administrator. Please contact directory support for review details.
            </p>
            <div className="bg-canvas border border-line rounded-lg p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-chambers-900 mb-2">
                Recommended Steps
              </p>
              <ul className="text-sm text-ink-muted space-y-1 ml-4 list-disc">
                <li>Email <a href="mailto:support@legalkonect.com" className="font-semibold text-chambers-800 underline">support@legalkonect.com</a> for account review</li>
                <li>Provide any updated IBP or Roll credentials requested by our team</li>
              </ul>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => (window.location.href = '/')}
                className="flex-1 px-4 py-2.5 bg-canvas hover:bg-line/70 text-ink text-sm font-semibold rounded-lg transition-colors"
              >
                Homepage
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 bg-oxblood-600 hover:bg-oxblood-700 text-white text-sm font-semibold rounded-lg transition-colors"
              >
                Sign out
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (lawyerStatus?.verification_status === 'rejected') {
    return (
      <LawyerRejected
        lawyerName={`${lawyerStatus.first_name} ${lawyerStatus.last_name}`}
        rejectionNotes={lawyerStatus.verification_notes}
      />
    );
  }

  const renderSidebarLinks = (onNavigate?: () => void) => (
    <nav className="p-3.5 space-y-5">
      <div>
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
          Practice
        </p>
        <div className="space-y-0.5">
          {practiceNav.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-chambers-800 text-white shadow-xs'
                    : 'text-ink-muted hover:bg-canvas hover:text-ink'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-brass-300' : 'text-ink-subtle'}`} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="pt-3 border-t border-line">
        <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-600">
          Schedule &amp; Settings
        </p>
        <div className="space-y-0.5">
          {scheduleNav.map(({ to, label, icon: Icon }) => {
            const active = isActive(to);
            return (
              <Link
                key={to}
                to={to}
                onClick={onNavigate}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-chambers-800 text-white shadow-xs'
                    : 'text-ink-muted hover:bg-canvas hover:text-ink'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-brass-300' : 'text-ink-subtle'}`} />
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink overflow-x-hidden">
      {/* Top Navigation */}
      <nav className="bg-white border-t-2 border-t-brass-500 border-b border-line fixed top-0 left-0 right-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                aria-label="Toggle menu"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 rounded-lg text-ink-muted hover:bg-canvas transition-colors shrink-0"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <Link to="/lawyer/dashboard" className="flex items-center gap-2.5 min-w-0">
                <img
                  src="/legalkonect.png"
                  alt="LegalKonect"
                  className="w-9 h-9 object-contain shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-base font-semibold text-ink tracking-tight leading-none">
                      LegalKonect
                    </span>
                    <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-chambers-50 text-chambers-800 border border-chambers-200">
                      Counsel Portal
                    </span>
                  </div>
                  {lawyerStatus?.first_name && (
                    <p className="text-[11px] text-ink-subtle font-medium hidden md:block mt-0.5 truncate">
                      Atty. {lawyerStatus.first_name} {lawyerStatus.last_name}
                    </p>
                  )}
                </div>
              </Link>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {/* Notification Bell */}
              <div className="relative" ref={notificationRef}>
                <button
                  type="button"
                  aria-label="Notifications"
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="relative p-2 text-ink-muted hover:text-ink hover:bg-canvas rounded-lg transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-oxblood-600 rounded-full border-2 border-white tabular-nums">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-card border border-line z-50 overflow-hidden">
                    <div className="px-4 py-3 border-b border-line flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-semibold text-ink">Notifications</h3>
                        {unreadCount > 0 && (
                          <p className="text-xs text-ink-subtle tabular-nums">{unreadCount} unread</p>
                        )}
                      </div>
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
                          className="text-xs text-chambers-800 hover:text-brass-700 font-semibold transition-colors"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <Bell className="w-8 h-8 mx-auto mb-2 text-ink-subtle/60" />
                          <p className="text-xs font-medium text-ink-subtle">No notifications yet</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-line">
                          {notifications.map((notification) => (
                            <button
                              key={notification.id}
                              type="button"
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full text-left p-3.5 hover:bg-canvas/60 transition-colors ${
                                !notification.read_at ? 'bg-chambers-50/50' : 'bg-white'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-canvas border border-line flex items-center justify-center shrink-0 mt-0.5">
                                  {notification.type.includes('cancel') ? (
                                    <XCircle className="w-4 h-4 text-oxblood-600" />
                                  ) : notification.type.includes('payment') ? (
                                    <CheckCircle2 className="w-4 h-4 text-chambers-800" />
                                  ) : notification.type.includes('reschedule') ? (
                                    <Clock className="w-4 h-4 text-brass-600" />
                                  ) : (
                                    <AlertCircle className="w-4 h-4 text-chambers-700" />
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs font-semibold text-ink mb-0.5">
                                    {notification.title || notification.data?.title || 'Notification'}
                                  </p>
                                  <p className="text-xs text-ink-muted line-clamp-2">
                                    {notification.message || notification.data?.message || notification.data?.body}
                                  </p>
                                  <p className="text-[11px] text-brass-700 font-medium mt-1">
                                    {getTimeAgo(notification.created_at)}
                                  </p>
                                </div>
                                {!notification.read_at && (
                                  <span className="w-2 h-2 bg-chambers-800 rounded-full shrink-0 mt-1.5" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-line bg-white hover:bg-oxblood-50 hover:text-oxblood-700 hover:border-oxblood-100 text-ink-muted rounded-lg text-xs font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex pt-16">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 bg-white border-r border-line fixed left-0 top-16 bottom-0 overflow-y-auto">
          {renderSidebarLinks()}
        </aside>

        {/* Mobile Sidebar */}
        {mobileMenuOpen && (
          <>
            <div
              className="lg:hidden fixed inset-0 top-16 bg-ink/40 z-30"
              onClick={() => setMobileMenuOpen(false)}
            />
            <aside className="lg:hidden fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-line z-40 overflow-y-auto">
              {renderSidebarLinks(() => setMobileMenuOpen(false))}
            </aside>
          </>
        )}

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 p-4 sm:p-6 lg:p-8 max-w-full overflow-x-hidden min-h-[calc(100vh-4rem)]">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default LawyerLayout;
