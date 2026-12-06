import React, { useEffect, useState } from 'react';
import { useNavigate, Link, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Briefcase,
  ShieldCheck,
  Calendar,
  Users,
  CreditCard,
  BarChart3,
  HelpCircle,
  UserCog,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { adminAuthService, clearAdminCache } from '../../services/adminApi';
import PageTransition from '../../components/PageTransition';

interface Admin {
  id: number;
  name: string;
  email: string;
  role?: string;
  last_login_at: string;
}

const AdminDashboard: React.FC = () => {
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const token = sessionStorage.getItem('admin_token') || localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    clearAdminCache();
    loadAdmin();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAdmin = async () => {
    try {
      const adminData = await adminAuthService.me();
      if (!adminData) {
        await adminAuthService.logout();
        navigate('/login', { replace: true });
        return;
      }
      sessionStorage.setItem('admin', JSON.stringify(adminData));
      setAdmin(adminData);
    } catch {
      await adminAuthService.logout();
      navigate('/login', { replace: true });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await adminAuthService.logout();
    window.location.href = '/login';
  };

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') {
      return location.pathname === '/admin' || location.pathname === '/admin/dashboard';
    }
    return location.pathname === path || location.pathname.startsWith(path + '/');
  };

  const operationsNav = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/verifications', label: 'Verifications', icon: ShieldCheck },
    { to: '/admin/lawyers', label: 'Lawyers', icon: Briefcase },
    { to: '/admin/appointments', label: 'Appointments', icon: Calendar },
    { to: '/admin/users', label: 'Clients & Users', icon: Users },
    { to: '/admin/payments', label: 'Transactions', icon: CreditCard },
  ];

  const superAdminNav = [
    { to: '/admin/analytics', label: 'Analytics & Reports', icon: BarChart3 },
    { to: '/admin/faqs', label: 'FAQ Knowledge Base', icon: HelpCircle },
    { to: '/admin/admins', label: 'Admin Access', icon: UserCog },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas">
        <nav className="bg-white border-t-2 border-t-brass-500 border-b border-line fixed top-0 left-0 right-0 z-50">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-line rounded-md animate-pulse" />
              <div className="space-y-1.5">
                <div className="h-4 bg-line rounded w-36 animate-pulse" />
                <div className="h-3 bg-line/70 rounded w-24 animate-pulse" />
              </div>
            </div>
            <div className="h-8 bg-line rounded-lg w-24 animate-pulse" />
          </div>
        </nav>
        <div className="flex pt-16">
          <aside className="hidden lg:block w-64 bg-white h-[calc(100vh-4rem)] border-r border-line fixed top-16 left-0 p-4 space-y-2">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-9 bg-canvas rounded-lg animate-pulse" />
            ))}
          </aside>
          <main className="lg:ml-64 flex-1 p-6">
            <div className="h-7 bg-line rounded w-52 mb-3 animate-pulse" />
            <div className="h-4 bg-line/70 rounded w-72 animate-pulse" />
          </main>
        </div>
      </div>
    );
  }

  const isSuperAdmin = admin?.role === 'super_admin';

  return (
    <PageTransition>
      <div className="min-h-screen bg-canvas text-ink">
        {/* Top Navigation Bar */}
        <nav
          id="admin-header"
          className="bg-white border-t-2 border-t-brass-500 border-b border-line fixed top-0 left-0 right-0 z-50"
        >
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Toggle sidebar"
                  onClick={() => setSidebarOpen(!sidebarOpen)}
                  className="lg:hidden p-2 rounded-lg text-ink-muted hover:bg-canvas transition-colors"
                >
                  {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>

                <Link to="/admin/dashboard" className="flex items-center gap-2.5">
                  <img
                    src="/legalkonect.png"
                    alt="LegalKonect"
                    className="w-9 h-9 object-contain shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-ink tracking-tight leading-none">
                        LegalKonect
                      </span>
                      <span
                        className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          isSuperAdmin
                            ? 'bg-brass-100 text-brass-700 border border-brass-200'
                            : 'bg-chambers-50 text-chambers-800 border border-chambers-200'
                        }`}
                      >
                        {isSuperAdmin ? 'Super Admin' : 'Admin'}
                      </span>
                    </div>
                    <p className="text-[11px] text-ink-subtle font-medium hidden md:block mt-0.5">
                      Executive Chambers Console
                    </p>
                  </div>
                </Link>
              </div>

              <div className="flex items-center gap-3">
                <div className="text-right hidden md:block">
                  <p className="text-xs font-semibold text-ink leading-tight">
                    {admin?.name || (isSuperAdmin ? 'Super Admin' : 'Administrator')}
                  </p>
                  <p className="text-[11px] text-ink-subtle leading-tight mt-0.5">
                    {admin?.email}
                  </p>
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

        {/* Mobile Sidebar Overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-ink/40 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <div className="flex pt-16">
          {/* Sidebar Navigation */}
          <aside
            className={`fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white border-r border-line overflow-y-auto z-40 transition-transform duration-200 ease-out flex flex-col justify-between ${
              sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            }`}
          >
            <nav className="p-3.5 space-y-5">
              <div>
                <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                  Operations
                </p>
                <div className="space-y-0.5">
                  {operationsNav.map(({ to, label, icon: Icon }) => {
                    const active = isActive(to);
                    return (
                      <Link
                        key={to}
                        to={to}
                        onClick={() => setSidebarOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          active
                            ? 'bg-chambers-800 text-white shadow-xs'
                            : 'text-ink-muted hover:bg-canvas hover:text-ink'
                        }`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            active ? 'text-brass-300' : 'text-ink-subtle'
                          }`}
                        />
                        <span>{label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {isSuperAdmin && (
                <div className="pt-3 border-t border-line">
                  <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-brass-600">
                    Super Admin
                  </p>
                  <div className="space-y-0.5">
                    {superAdminNav.map(({ to, label, icon: Icon }) => {
                      const active = isActive(to);
                      return (
                        <Link
                          key={to}
                          to={to}
                          onClick={() => setSidebarOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                            active
                              ? 'bg-chambers-800 text-white shadow-xs'
                              : 'text-ink-muted hover:bg-canvas hover:text-ink'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-brass-300' : 'text-brass-600'
                            }`}
                          />
                          <span>{label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </nav>

            <div className="p-3.5 border-t border-line bg-canvas/50 md:hidden">
              <p className="text-xs font-semibold text-ink truncate">{admin?.name}</p>
              <p className="text-[11px] text-ink-subtle truncate">{admin?.email}</p>
            </div>
          </aside>

          {/* Main Content Area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 lg:ml-64 min-h-[calc(100vh-4rem)] max-w-full overflow-x-hidden">
            <div className="max-w-7xl mx-auto">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </PageTransition>
  );
};

export default AdminDashboard;
