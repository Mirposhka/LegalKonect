import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Briefcase,
  Calendar,
  TrendingUp,
  Star,
  ArrowRight,
  AlertCircle,
  ShieldCheck,
  CreditCard,
} from 'lucide-react';
import adminApi from '../../services/adminApi';

interface DashboardStats {
  total_users: number;
  total_lawyers: number;
  total_appointments: number;
  pending_appointments: number;
  total_revenue: number;
  monthly_revenue: number;
  recent_appointments: any[];
  active_lawyers: number;
  active_users: number;
  average_rating: number;
}

const AdminOverview: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setError(null);
      const response = await adminApi.get('/dashboard/stats');
      setStats(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div>
          <div className="h-3 bg-line rounded w-32 mb-2" />
          <div className="h-8 bg-line rounded w-60 mb-1.5" />
          <div className="h-4 bg-line/70 rounded w-80" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-line p-5 h-28" />
          ))}
        </div>
        <div className="bg-white rounded-xl border border-line p-5 h-72" />
      </div>
    );
  }

  const statusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-chambers-50 text-chambers-800 border-chambers-200';
      case 'completed':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200';
      case 'pending':
        return 'bg-brass-50 text-brass-700 border-brass-200';
      case 'cancelled':
        return 'bg-oxblood-50 text-oxblood-700 border-oxblood-100';
      default:
        return 'bg-canvas text-ink-muted border-line';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {error && (
        <div className="bg-oxblood-50 border border-oxblood-100 text-oxblood-700 px-4 py-3 rounded-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={loadStats}
            className="text-xs font-semibold underline hover:text-oxblood-600"
          >
            Retry
          </button>
        </div>
      )}

      {/* Header + Quick Actions */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-px w-6 bg-brass-500" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-600">
              Directory Operations
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
            Executive Overview
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Live snapshot of registered clients, verified counsel, consultation activity, and settled fees.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/admin/verifications"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-chambers-800 text-white text-xs font-semibold hover:bg-chambers-900 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-brass-300" />
            Credential Queue
          </Link>
          <Link
            to="/admin/payments"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-line hover:border-chambers-700 text-ink text-xs font-semibold transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5 text-brass-600" />
            Transactions
          </Link>
        </div>
      </div>

      {/* 4-Card KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          to="/admin/users"
          className="group bg-white rounded-xl p-5 border border-line hover:border-chambers-700 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Registered Users
            </span>
            <div className="w-8 h-8 rounded-lg bg-chambers-50 border border-chambers-100 flex items-center justify-center text-chambers-800">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-ink tabular-nums tracking-tight">
            {(stats?.total_users || 0).toLocaleString()}
          </p>
          <p className="text-xs text-ink-subtle mt-2 flex items-center justify-between tabular-nums">
            <span>{stats?.active_users || 0} with consultations</span>
            <ArrowRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-chambers-800 transition-colors" />
          </p>
        </Link>

        <Link
          to="/admin/lawyers"
          className="group bg-white rounded-xl p-5 border border-line hover:border-chambers-700 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Listed Counsel
            </span>
            <div className="w-8 h-8 rounded-lg bg-brass-50 border border-brass-100 flex items-center justify-center text-brass-700">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-ink tabular-nums tracking-tight">
            {(stats?.total_lawyers || 0).toLocaleString()}
          </p>
          <p className="text-xs text-ink-subtle mt-2 flex items-center justify-between tabular-nums">
            <span>{stats?.active_lawyers || 0} accepting bookings</span>
            <ArrowRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-chambers-800 transition-colors" />
          </p>
        </Link>

        <Link
          to="/admin/appointments"
          className="group bg-white rounded-xl p-5 border border-line hover:border-chambers-700 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Appointments
            </span>
            <div className="w-8 h-8 rounded-lg bg-chambers-50 border border-chambers-100 flex items-center justify-center text-chambers-800">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-ink tabular-nums tracking-tight">
            {(stats?.total_appointments || 0).toLocaleString()}
          </p>
          <p className="text-xs text-ink-subtle mt-2 flex items-center justify-between tabular-nums">
            <span>{stats?.pending_appointments || 0} awaiting confirmation</span>
            <ArrowRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-chambers-800 transition-colors" />
          </p>
        </Link>

        <Link
          to="/admin/payments"
          className="group bg-white rounded-xl p-5 border border-line hover:border-chambers-700 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Settled Volume
            </span>
            <div className="w-8 h-8 rounded-lg bg-brass-50 border border-brass-100 flex items-center justify-center text-brass-700">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-ink tabular-nums tracking-tight">
            ₱{(stats?.total_revenue || 0).toLocaleString()}
          </p>
          <p className="text-xs text-ink-subtle mt-2 flex items-center justify-between tabular-nums">
            <span>₱{(stats?.monthly_revenue || 0).toLocaleString()} this month</span>
            <ArrowRight className="w-3.5 h-3.5 text-ink-subtle group-hover:text-chambers-800 transition-colors" />
          </p>
        </Link>
      </div>

      {/* Main Lower Grid: Recent Appointments + Platform Health */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white rounded-xl border border-line overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Recent Consultation Bookings</h2>
              <p className="text-xs text-ink-subtle mt-0.5">Latest scheduled sessions across the directory</p>
            </div>
            <Link
              to="/admin/appointments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-chambers-800 hover:text-brass-600 transition-colors"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {stats?.recent_appointments && stats.recent_appointments.length > 0 ? (
            <div className="divide-y divide-line">
              {stats.recent_appointments.map((appointment: any) => (
                <div
                  key={appointment.id}
                  className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-canvas/40 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 bg-chambers-800 text-brass-200 font-display text-sm font-semibold rounded-lg flex items-center justify-center shrink-0">
                      {(appointment.client_name?.charAt(0) || 'C').toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ink truncate">
                        {appointment.client_name || 'Client'}
                      </p>
                      <p className="text-xs text-ink-subtle truncate">
                        Counsel:{' '}
                        <span className="font-medium text-ink-muted">
                          {appointment.lawyer_name || 'Assigned Lawyer'}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3.5 shrink-0">
                    <div className="text-right hidden sm:block">
                      <p className="text-xs font-semibold text-ink tabular-nums">
                        {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                      <p className="text-[11px] text-ink-subtle">
                        {new Date(appointment.appointment_date).toLocaleDateString('en-US', {
                          weekday: 'short',
                        })}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-1 rounded-md border text-xs font-semibold capitalize ${statusBadge(
                        appointment.status
                      )}`}
                    >
                      {appointment.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 px-6">
              <Calendar className="w-8 h-8 text-ink-subtle mx-auto mb-2.5" />
              <p className="text-sm font-semibold text-ink">No recent appointments</p>
              <p className="text-xs text-ink-subtle mt-1">
                New client bookings will appear here automatically.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: Summary & Directory Benchmarks */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-xl border border-line p-5">
            <h3 className="text-base font-semibold text-ink mb-3.5">Queue Snapshot</h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas/60">
                <span className="text-ink-muted">Total Bookings</span>
                <span className="font-semibold text-ink tabular-nums">
                  {stats?.total_appointments || 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas/60">
                <span className="text-ink-muted">Awaiting Action</span>
                <span className="font-semibold text-brass-700 tabular-nums">
                  {stats?.pending_appointments || 0}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas/60">
                <span className="text-ink-muted">Recent Confirmed</span>
                <span className="font-semibold text-chambers-800 tabular-nums">
                  {(stats?.recent_appointments || []).filter((a: any) => a.status === 'confirmed').length}
                </span>
              </div>
              <div className="flex items-center justify-between py-2 px-3 rounded-lg bg-canvas/60">
                <span className="text-ink-muted">Recent Completed</span>
                <span className="font-semibold text-ink tabular-nums">
                  {(stats?.recent_appointments || []).filter((a: any) => a.status === 'completed').length}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-line p-5">
            <h3 className="text-base font-semibold text-ink mb-3.5">Directory Health</h3>
            <div className="space-y-3.5 text-sm">
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <span className="text-ink-muted">Available Counsel</span>
                <span className="font-semibold text-ink tabular-nums">
                  {stats?.active_lawyers || 0}{' '}
                  <span className="text-xs font-normal text-ink-subtle">
                    / {stats?.total_lawyers || 0}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <span className="text-ink-muted">Engaged Clients</span>
                <span className="font-semibold text-ink tabular-nums">
                  {stats?.active_users || 0}{' '}
                  <span className="text-xs font-normal text-ink-subtle">
                    / {stats?.total_users || 0}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-ink-muted">Directory Rating</span>
                <span className="inline-flex items-center gap-1 font-semibold text-ink tabular-nums">
                  <Star className="w-4 h-4 text-brass-500 fill-brass-500" />
                  {stats?.average_rating ? Number(stats.average_rating).toFixed(1) : '—'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
