import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Download,
  RefreshCw,
  Star,
  CheckCircle2,
  AlertCircle,
  Clock,
  TrendingUp,
  Users,
  Scale,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import adminApi from '../../services/adminApi';

interface SpecializationSupplyItem {
  id: number;
  name: string;
  lawyer_count: number;
  avg_hourly_rate: number | null;
}

interface TopLawyerItem {
  id: number;
  first_name: string;
  last_name: string;
  rating: number | string | null;
  total_appointments: number;
  completed_appointments: number;
  revenue?: number | string;
}

interface DescriptiveAnalytics {
  top_specializations: { id?: number; name: string; appointment_count: number }[];
  specialization_supply?: SpecializationSupplyItem[];
  appointment_trends: {
    date: string;
    total: number;
    confirmed: number;
    completed: number;
    cancelled: number;
  }[];
  peak_hours: { hour: number; count: number }[];
  top_lawyers: TopLawyerItem[];
  meeting_types: { meeting_type: string; count: number }[];
  avg_fee_by_specialization: {
    id?: number;
    name: string;
    avg_fee: number | string;
    min_fee: number | string;
    max_fee: number | string;
  }[];
  retention_rate: number;
  total_clients: number;
  total_lawyers: number;
  repeat_clients: number;
  cancellation_reasons: { cancellation_reason: string; count: number }[];
  avg_response_time_minutes: number;
  period_days: number;
  total_appointments: number;
}

interface CoreAnalytics {
  revenue: {
    daily: { date: string; amount: number | string }[];
    total: number | string;
  };
  appointments: {
    total: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    pending: number;
  };
  lawyers: {
    total: number;
    active: number;
    approved: number;
    pending: number;
  };
  users: {
    total: number;
    new_this_month: number;
  };
  period_days: number;
}

const PERIOD_OPTIONS = [
  { value: 7, short: '7D', label: 'Last 7 days' },
  { value: 30, short: '30D', label: 'Last 30 days' },
  { value: 90, short: '90D', label: 'Last 90 days' },
  { value: 365, short: '1Y', label: 'Last 12 months' },
] as const;

const formatPeso = (val: number) =>
  `₱${Math.round(val).toLocaleString('en-PH')}`;

const formatHour = (hour: number) => {
  if (hour === 0) return '12 AM';
  if (hour === 12) return '12 PM';
  return hour > 12 ? `${hour - 12} PM` : `${hour} AM`;
};

const formatResponseDuration = (minutes: number) => {
  if (!minutes || minutes <= 0) return '—';
  if (minutes < 60) return `${Math.round(minutes)}m`;
  const hrs = minutes / 60;
  if (hrs < 24) return `${hrs.toFixed(1)}h`;
  return `${(hrs / 24).toFixed(1)}d`;
};

const ChartTooltip = ({ active, payload, label, isCurrency = false }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-white border border-line rounded-lg shadow-card px-3.5 py-2.5 text-xs">
      <p className="font-semibold text-ink mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry: any) => (
          <div key={entry.dataKey} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-ink-muted">
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-ink tabular-nums">
              {isCurrency ? formatPeso(Number(entry.value || 0)) : Number(entry.value || 0).toLocaleString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

const AdminAnalytics: React.FC = () => {
  const [descriptive, setDescriptive] = useState<DescriptiveAnalytics | null>(null);
  const [core, setCore] = useState<CoreAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState<number>(30);
  const [chartMode, setChartMode] = useState<'volume' | 'revenue'>('volume');

  const fetchAllAnalytics = useCallback(async (days: number, isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      else setRefreshing(true);
      setError(null);

      const [descRes, coreRes] = await Promise.all([
        adminApi.get(`/descriptive-analytics?days=${days}`),
        adminApi.get(`/analytics?days=${days}`),
      ]);

      setDescriptive(descRes.data);
      setCore(coreRes.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to load analytics metrics.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAllAnalytics(period, !descriptive);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period, fetchAllAnalytics]);

  // Build continuous zero-filled time series (daily up to 90d, weekly buckets for 365d)
  const timeSeries = useMemo(() => {
    const trendMap = new Map<
      string,
      { total: number; confirmed: number; completed: number; cancelled: number }
    >();
    (descriptive?.appointment_trends || []).forEach((row) => {
      const key = String(row.date).slice(0, 10);
      trendMap.set(key, {
        total: Number(row.total || 0),
        confirmed: Number(row.confirmed || 0),
        completed: Number(row.completed || 0),
        cancelled: Number(row.cancelled || 0),
      });
    });

    const revMap = new Map<string, number>();
    (core?.revenue?.daily || []).forEach((row) => {
      const key = String(row.date).slice(0, 10);
      revMap.set(key, Number(row.amount || 0));
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyRows: {
      iso: string;
      label: string;
      total: number;
      confirmed: number;
      completed: number;
      cancelled: number;
      revenue: number;
    }[] = [];

    for (let i = period - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const iso = `${yyyy}-${mm}-${dd}`;
      const counts = trendMap.get(iso);

      dailyRows.push({
        iso,
        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        total: counts?.total || 0,
        confirmed: counts?.confirmed || 0,
        completed: counts?.completed || 0,
        cancelled: counts?.cancelled || 0,
        revenue: revMap.get(iso) || 0,
      });
    }

    if (period <= 90) return dailyRows;

    // Aggregate 365 days into 12 monthly buckets for crisp legibility
    const monthBuckets = new Map<
      string,
      {
        iso: string;
        label: string;
        total: number;
        confirmed: number;
        completed: number;
        cancelled: number;
        revenue: number;
      }
    >();

    dailyRows.forEach((r) => {
      const monthKey = r.iso.slice(0, 7);
      const d = new Date(`${monthKey}-01T00:00:00`);
      const existing = monthBuckets.get(monthKey) || {
        iso: monthKey,
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
        total: 0,
        confirmed: 0,
        completed: 0,
        cancelled: 0,
        revenue: 0,
      };
      existing.total += r.total;
      existing.confirmed += r.confirmed;
      existing.completed += r.completed;
      existing.cancelled += r.cancelled;
      existing.revenue += r.revenue;
      monthBuckets.set(monthKey, existing);
    });

    return Array.from(monthBuckets.values());
  }, [descriptive?.appointment_trends, core?.revenue?.daily, period]);

  // Hourly distribution (08:00 through 18:00 + any active off-hours)
  const hourlySeries = useMemo(() => {
    const map = new Map<number, number>();
    for (let h = 8; h <= 18; h++) map.set(h, 0);
    (descriptive?.peak_hours || []).forEach((p) => {
      const hr = Number(p.hour);
      if (!Number.isNaN(hr)) map.set(hr, Number(p.count || 0));
    });
    const sorted = Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([hour, count]) => ({
        hour,
        label: formatHour(hour),
        count,
      }));
    const maxCount = Math.max(0, ...sorted.map((s) => s.count));
    return sorted.map((s) => ({
      ...s,
      isPeak: maxCount > 0 && s.count === maxCount,
    }));
  }, [descriptive?.peak_hours]);

  // Unified Practice Area Intelligence (Demand + Supply + Fee Benchmarks)
  const practiceAreaRows = useMemo(() => {
    const demandMap = new Map<string, number>();
    (descriptive?.top_specializations || []).forEach((s) => {
      demandMap.set(s.name, Number(s.appointment_count || 0));
    });

    const feeMap = new Map<string, { avg: number; min: number; max: number }>();
    (descriptive?.avg_fee_by_specialization || []).forEach((f) => {
      feeMap.set(f.name, {
        avg: Number(f.avg_fee || 0),
        min: Number(f.min_fee || 0),
        max: Number(f.max_fee || 0),
      });
    });

    const names = new Set<string>();
    (descriptive?.specialization_supply || []).forEach((s) => names.add(s.name));
    (descriptive?.top_specializations || []).forEach((s) => names.add(s.name));

    const supplyMap = new Map<string, SpecializationSupplyItem>();
    (descriptive?.specialization_supply || []).forEach((s) => supplyMap.set(s.name, s));

    const rows = Array.from(names).map((name) => {
      const supply = supplyMap.get(name);
      const fee = feeMap.get(name);
      const bookings = demandMap.get(name) || 0;
      const counselors = Number(supply?.lawyer_count || 0);
      const rate = fee?.avg || Number(supply?.avg_hourly_rate || 0);
      return {
        name,
        bookings,
        counselors,
        rate,
        minFee: fee?.min || 0,
        maxFee: fee?.max || 0,
      };
    });

    return rows
      .sort((a, b) => b.bookings - a.bookings || b.counselors - a.counselors || a.name.localeCompare(b.name))
      .slice(0, 8);
  }, [
    descriptive?.specialization_supply,
    descriptive?.top_specializations,
    descriptive?.avg_fee_by_specialization,
  ]);

  const totalRevenue = Number(core?.revenue?.total || 0);
  const totalBookings = Number(core?.appointments?.total ?? descriptive?.total_appointments ?? 0);
  const completedCount = Number(core?.appointments?.completed || 0);
  const confirmedCount = Number(core?.appointments?.confirmed || 0);
  const pendingCount = Number(core?.appointments?.pending || 0);
  const cancelledCount = Number(core?.appointments?.cancelled || 0);

  const completionRate =
    totalBookings > 0 ? Math.round((completedCount / totalBookings) * 1000) / 10 : 0;
  const cancellationRate =
    totalBookings > 0 ? Math.round((cancelledCount / totalBookings) * 1000) / 10 : 0;

  const peakWindow = useMemo(() => {
    const top = [...(descriptive?.peak_hours || [])].sort((a, b) => b.count - a.count)[0];
    if (!top || top.count <= 0) return null;
    return { label: `${formatHour(top.hour)} – ${formatHour((top.hour + 1) % 24)}`, count: top.count };
  }, [descriptive?.peak_hours]);

  const handleExportCsv = () => {
    const lines: string[] = [];
    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;

    lines.push(`LegalKonect Practice Intelligence Report (${period} Days)`);
    lines.push(`Generated,${esc(new Date().toISOString())}`);
    lines.push('');
    lines.push('KPI,Value');
    lines.push(`Paid Revenue (PHP),${totalRevenue}`);
    lines.push(`Total Consultations,${totalBookings}`);
    lines.push(`Completed Consultations,${completedCount}`);
    lines.push(`Completion Rate (%),${completionRate}`);
    lines.push(`Client Retention Rate (%),${descriptive?.retention_rate ?? 0}`);
    lines.push(`Avg Counsel Response (mins),${descriptive?.avg_response_time_minutes ?? 0}`);
    lines.push(`Approved Counsel,${core?.lawyers?.approved ?? descriptive?.total_lawyers ?? 0}`);
    lines.push('');
    lines.push('Date,Total Bookings,Completed,Confirmed,Cancelled,Paid Revenue (PHP)');
    timeSeries.forEach((r) => {
      lines.push(`${r.iso},${r.total},${r.completed},${r.confirmed},${r.cancelled},${r.revenue}`);
    });
    lines.push('');
    lines.push('Practice Area,Period Bookings,Verified Counsel,Benchmark Rate (PHP)');
    practiceAreaRows.forEach((p) => {
      lines.push(`${esc(p.name)},${p.bookings},${p.counselors},${Math.round(p.rate)}`);
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `legalkonect-analytics-${period}d-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (loading && !descriptive) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="h-3 bg-line rounded w-40 mb-2.5" />
            <div className="h-8 bg-line rounded w-72 mb-2" />
            <div className="h-4 bg-line/70 rounded w-96 max-w-full" />
          </div>
          <div className="h-10 bg-line rounded-lg w-64" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white border border-line rounded-xl p-4 h-28" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-line rounded-xl h-80" />
          <div className="lg:col-span-5 bg-white border border-line rounded-xl h-80" />
        </div>
      </div>
    );
  }

  const maxSpecBookings = Math.max(1, ...practiceAreaRows.map((r) => r.bookings));
  const totalMeetingTypes = (descriptive?.meeting_types || []).reduce(
    (sum, m) => sum + Number(m.count || 0),
    0
  );
  const totalCancelReasons = (descriptive?.cancellation_reasons || []).reduce(
    (sum, c) => sum + Number(c.count || 0),
    0
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-line">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="h-px w-6 bg-brass-500" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brass-600">
              Super Admin · Practice Intelligence
            </span>
            {refreshing && (
              <span className="inline-flex items-center gap-1 text-[11px] text-ink-subtle ml-2">
                <RefreshCw className="w-3 h-3 animate-spin text-chambers-700" />
                Updating
              </span>
            )}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-medium text-ink tracking-tight">
            Analytics &amp; Performance
          </h1>
          <p className="text-sm text-ink-muted mt-1">
            Revenue velocity, consultation lifecycle, practice-area coverage, and verified counsel benchmarks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Segmented Period Selector */}
          <div
            role="group"
            aria-label="Reporting window"
            className="inline-flex items-center bg-white border border-line rounded-lg p-1"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setPeriod(opt.value)}
                  title={opt.label}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors tabular-nums ${
                    active
                      ? 'bg-chambers-800 text-white shadow-xs'
                      : 'text-ink-muted hover:text-ink hover:bg-canvas/70'
                  }`}
                >
                  {opt.short}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-line hover:border-chambers-700 text-ink text-xs font-semibold rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-brass-600" />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-oxblood-50 border border-oxblood-100 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-oxblood-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchAllAnalytics(period)}
            className="text-xs font-semibold text-oxblood-700 underline hover:text-oxblood-600"
          >
            Retry
          </button>
        </div>
      )}

      {/* 6-Card Executive KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Paid Revenue</span>
            <TrendingUp className="w-3.5 h-3.5 text-brass-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {formatPeso(totalRevenue)}
            </p>
            <p className="text-xs text-ink-subtle mt-1 tabular-nums">
              {PERIOD_OPTIONS.find((p) => p.value === period)?.label}
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Consultations</span>
            <Scale className="w-3.5 h-3.5 text-chambers-700" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {totalBookings.toLocaleString()}
            </p>
            <p className="text-xs text-ink-subtle mt-1 tabular-nums">
              {confirmedCount} confirmed · {pendingCount} pending
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Completion</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-chambers-700" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {completionRate}%
            </p>
            <p className="text-xs text-ink-subtle mt-1 tabular-nums">
              {completedCount} completed · {cancellationRate}% cancelled
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Client Retention</span>
            <Users className="w-3.5 h-3.5 text-chambers-700" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {descriptive?.retention_rate ?? 0}%
            </p>
            <p className="text-xs text-ink-subtle mt-1 tabular-nums">
              {descriptive?.repeat_clients ?? 0} of {descriptive?.total_clients ?? 0} returning
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Avg Response</span>
            <Clock className="w-3.5 h-3.5 text-brass-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {formatResponseDuration(descriptive?.avg_response_time_minutes || 0)}
            </p>
            <p className="text-xs text-ink-subtle mt-1">
              Booking to counsel action
            </p>
          </div>
        </div>

        <div className="bg-white border border-line rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-ink-subtle mb-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Active Roster</span>
            <Star className="w-3.5 h-3.5 text-brass-500" />
          </div>
          <div>
            <p className="text-2xl font-bold text-ink tabular-nums tracking-tight">
              {(core?.lawyers?.approved ?? descriptive?.total_lawyers ?? 0).toLocaleString()}
            </p>
            <p className="text-xs text-ink-subtle mt-1 tabular-nums">
              {core?.lawyers?.active ?? 0} open · {core?.users?.new_this_month ?? 0} new users/mo
            </p>
          </div>
        </div>
      </div>

      {/* Primary Row: Trajectory Chart + Lifecycle & Format Mix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Time-Series Trajectory */}
        <div className="lg:col-span-7 bg-white border border-line rounded-xl p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-ink">
                {chartMode === 'volume' ? 'Consultation Volume Trajectory' : 'Settled Revenue Trajectory'}
              </h2>
              <p className="text-xs text-ink-subtle mt-0.5">
                {period <= 90 ? 'Daily activity across the selected window' : 'Monthly aggregated performance over 12 months'}
              </p>
            </div>

            <div className="inline-flex items-center bg-canvas border border-line rounded-lg p-0.5 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setChartMode('volume')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  chartMode === 'volume' ? 'bg-white text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
                }`}
              >
                Bookings
              </button>
              <button
                type="button"
                onClick={() => setChartMode('revenue')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  chartMode === 'revenue' ? 'bg-white text-ink shadow-xs' : 'text-ink-subtle hover:text-ink'
                }`}
              >
                Revenue (₱)
              </button>
            </div>
          </div>

          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartMode === 'volume' ? (
                <AreaChart data={timeSeries} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="chambersFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#133A29" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#133A29" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="brassFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#AE8034" stopOpacity={0.18} />
                      <stop offset="95%" stopColor="#AE8034" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DBD0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#68746D' }}
                    tickLine={false}
                    axisLine={{ stroke: '#E2DBD0' }}
                    minTickGap={24}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#68746D' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip content={<ChartTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="completed"
                    stroke="#133A29"
                    strokeWidth={2}
                    fill="url(#chambersFill)"
                    name="Completed"
                  />
                  <Area
                    type="monotone"
                    dataKey="confirmed"
                    stroke="#AE8034"
                    strokeWidth={1.75}
                    fill="url(#brassFill)"
                    name="Confirmed"
                  />
                  <Area
                    type="monotone"
                    dataKey="cancelled"
                    stroke="#9B2226"
                    strokeWidth={1.5}
                    fill="none"
                    strokeDasharray="4 3"
                    name="Cancelled"
                  />
                </AreaChart>
              ) : (
                <AreaChart data={timeSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#133A29" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#133A29" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2DBD0" vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 11, fill: '#68746D' }}
                    tickLine={false}
                    axisLine={{ stroke: '#E2DBD0' }}
                    minTickGap={24}
                  />
                  <YAxis
                    tickFormatter={(v) => (v >= 1000 ? `₱${(v / 1000).toFixed(0)}k` : `₱${v}`)}
                    tick={{ fontSize: 11, fill: '#68746D' }}
                    tickLine={false}
                    axisLine={false}
                    width={48}
                  />
                  <Tooltip content={<ChartTooltip isCurrency />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#133A29"
                    strokeWidth={2}
                    fill="url(#revFill)"
                    name="Paid Revenue"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          {chartMode === 'volume' && (
            <div className="mt-3 pt-3 border-t border-line flex flex-wrap items-center gap-5 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-chambers-800" />
                Completed ({completedCount})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-brass-500" />
                Confirmed ({confirmedCount})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-0.5 bg-oxblood-600" />
                Cancelled ({cancelledCount})
              </span>
            </div>
          )}
        </div>

        {/* Right: Consultation Lifecycle Funnel & Format Mix */}
        <div className="lg:col-span-5 bg-white border border-line rounded-xl p-5 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Lifecycle Distribution</h2>
                <p className="text-xs text-ink-subtle mt-0.5">Status breakdown of period bookings</p>
              </div>
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                {totalBookings} total
              </span>
            </div>

            <div className="space-y-3">
              {[
                { label: 'Completed', count: completedCount, bar: 'bg-chambers-800' },
                { label: 'Confirmed', count: confirmedCount, bar: 'bg-brass-500' },
                { label: 'Awaiting Action', count: pendingCount, bar: 'bg-chambers-400' },
                { label: 'Cancelled', count: cancelledCount, bar: 'bg-oxblood-600' },
              ].map((item) => {
                const pct = totalBookings > 0 ? Math.round((item.count / totalBookings) * 100) : 0;
                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-ink">{item.label}</span>
                      <span className="text-ink-muted tabular-nums">
                        <strong className="text-ink font-semibold">{item.count}</strong> ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-canvas rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${item.bar}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-5 border-t border-line">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-ink">Consultation Format</h3>
              <span className="text-xs text-ink-subtle">By channel</span>
            </div>

            {totalMeetingTypes > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {(descriptive?.meeting_types || []).map((mt) => {
                  const pct = Math.round((Number(mt.count || 0) / totalMeetingTypes) * 100);
                  const label =
                    mt.meeting_type === 'in_person' || mt.meeting_type === 'in-person'
                      ? 'In-Person'
                      : mt.meeting_type === 'video' || mt.meeting_type === 'online'
                        ? 'Video / Online'
                        : String(mt.meeting_type || 'Other').replace(/_/g, ' ');
                  return (
                    <div
                      key={mt.meeting_type}
                      className="p-3 rounded-lg bg-canvas border border-line/80"
                    >
                      <p className="text-[11px] font-medium text-ink-subtle capitalize truncate">
                        {label}
                      </p>
                      <div className="flex items-baseline justify-between mt-1">
                        <span className="text-lg font-bold text-ink tabular-nums">{mt.count}</span>
                        <span className="text-xs font-semibold text-chambers-800 tabular-nums">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-3.5 rounded-lg bg-canvas border border-line/80 text-xs text-ink-subtle">
                Channel mix will populate once consultations are booked in this window.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Secondary Row: Practice Area Intelligence + Hourly Schedule Demand */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Practice Area Demand, Counsel Supply & Rate Benchmarks */}
        <div className="lg:col-span-7 bg-white border border-line rounded-xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">
                Practice Area Demand &amp; Directory Coverage
              </h2>
              <p className="text-xs text-ink-subtle mt-0.5">
                Period bookings paired with verified counsel supply and average consultation rates
              </p>
            </div>
          </div>

          {practiceAreaRows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    <th className="py-2.5 px-5">Practice Area</th>
                    <th className="py-2.5 px-3 text-right">Counsel</th>
                    <th className="py-2.5 px-4">Period Demand</th>
                    <th className="py-2.5 px-5 text-right">Avg Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {practiceAreaRows.map((row) => {
                    const widthPct =
                      row.bookings > 0 ? Math.max(8, Math.round((row.bookings / maxSpecBookings) * 100)) : 0;
                    return (
                      <tr key={row.name} className="hover:bg-canvas/40 transition-colors">
                        <td className="py-3 px-5 font-medium text-ink">{row.name}</td>
                        <td className="py-3 px-3 text-right tabular-nums text-ink-muted">
                          {row.counselors}
                        </td>
                        <td className="py-3 px-4 w-44">
                          <div className="flex items-center gap-2.5">
                            <div className="flex-1 h-2 bg-canvas rounded-full overflow-hidden">
                              <div
                                className="h-full bg-chambers-800 rounded-full"
                                style={{ width: `${widthPct}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-ink tabular-nums w-6 text-right">
                              {row.bookings}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-right font-semibold text-ink tabular-nums">
                          {row.rate > 0 ? formatPeso(row.rate) : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-ink-subtle">
              No practice areas configured yet.
            </div>
          )}
        </div>

        {/* Hourly Schedule Demand */}
        <div className="lg:col-span-5 bg-white border border-line rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-ink">Consultation Time-of-Day</h2>
              <p className="text-xs text-ink-subtle mt-0.5">
                Preferred booking hours (08:00 AM – 06:00 PM)
              </p>
            </div>
            {peakWindow && (
              <span className="px-2.5 py-1 rounded-md bg-brass-50 border border-brass-200 text-[11px] font-semibold text-brass-700 tabular-nums">
                Peak: {peakWindow.label}
              </span>
            )}
          </div>

          <div className="h-[230px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlySeries} margin={{ top: 6, right: 6, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2DBD0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: '#68746D' }}
                  tickLine={false}
                  axisLine={{ stroke: '#E2DBD0' }}
                  interval={1}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#68746D' }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="count" name="Bookings" radius={[4, 4, 0, 0]} maxBarSize={26}>
                  {hourlySeries.map((entry) => (
                    <Cell
                      key={entry.hour}
                      fill={entry.isPeak ? '#AE8034' : '#133A29'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 pt-3 border-t border-line flex items-center justify-between text-xs text-ink-subtle">
            <span>Highlighted bar marks peak demand hour</span>
            <span className="tabular-nums font-medium text-ink">
              {peakWindow ? `${peakWindow.count} bookings at peak` : 'No hourly bookings yet'}
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Top Performing Counsel + Cancellation Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Performing Counsel */}
        <div className="lg:col-span-7 bg-white border border-line rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-line flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-ink">Top Performing Counsel</h2>
              <p className="text-xs text-ink-subtle mt-0.5">
                Ranked by completed consultations and settled revenue in period
              </p>
            </div>
          </div>

          {descriptive?.top_lawyers && descriptive.top_lawyers.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-line bg-canvas/60 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
                    <th className="py-2.5 px-5">#</th>
                    <th className="py-2.5 px-3">Attorney</th>
                    <th className="py-2.5 px-3 text-right">Rating</th>
                    <th className="py-2.5 px-4">Completion</th>
                    <th className="py-2.5 px-5 text-right">Settled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-sm">
                  {descriptive.top_lawyers.slice(0, 6).map((lw, idx) => {
                    const total = Number(lw.total_appointments || 0);
                    const done = Number(lw.completed_appointments || 0);
                    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                    const rev = Number(lw.revenue || 0);
                    return (
                      <tr key={lw.id} className="hover:bg-canvas/40 transition-colors">
                        <td className="py-3 px-5 font-mono text-xs font-bold text-brass-600 tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </td>
                        <td className="py-3 px-3 font-semibold text-ink">
                          Atty. {lw.first_name} {lw.last_name}
                        </td>
                        <td className="py-3 px-3 text-right tabular-nums">
                          <span className="inline-flex items-center justify-end gap-1 text-xs font-semibold text-ink">
                            <Star className="w-3.5 h-3.5 text-brass-500 fill-brass-500" />
                            {lw.rating ? Number(lw.rating).toFixed(1) : '0.0'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 bg-canvas rounded-full overflow-hidden">
                              <div
                                className="h-full bg-chambers-800 rounded-full"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs text-ink-muted tabular-nums">
                              {done}/{total} ({pct}%)
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-5 text-right font-semibold text-ink tabular-nums">
                          {formatPeso(rev)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-sm text-ink-subtle">
              Counsel leaderboard will populate as consultations occur in this window.
            </div>
          )}
        </div>

        {/* Cancellation Diagnostics */}
        <div className="lg:col-span-5 bg-white border border-line rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold text-ink">Cancellation Diagnostics</h2>
                <p className="text-xs text-ink-subtle mt-0.5">
                  Recorded reasons across cancelled bookings
                </p>
              </div>
              <span className="text-xs font-semibold text-ink-muted tabular-nums">
                {cancelledCount} cancelled
              </span>
            </div>

            {descriptive?.cancellation_reasons && descriptive.cancellation_reasons.length > 0 ? (
              <div className="space-y-3">
                {descriptive.cancellation_reasons.map((item, idx) => {
                  const pct =
                    totalCancelReasons > 0
                      ? Math.round((Number(item.count || 0) / totalCancelReasons) * 100)
                      : 0;
                  return (
                    <div key={idx} className="p-3 rounded-lg bg-canvas border border-line/80">
                      <div className="flex items-start justify-between gap-3 text-xs mb-1.5">
                        <span className="font-medium text-ink line-clamp-2">
                          {item.cancellation_reason || 'Unspecified'}
                        </span>
                        <span className="shrink-0 font-semibold text-oxblood-700 tabular-nums">
                          {item.count} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                        <div
                          className="h-full bg-oxblood-600 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-5 rounded-xl bg-chambers-50/60 border border-chambers-200/70 flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-chambers-800 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-chambers-900">
                    Zero cancellation reasons logged
                  </p>
                  <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
                    No cancelled consultations with recorded reasons occurred during the selected {period}-day window.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="mt-5 pt-3 border-t border-line flex items-center justify-between text-xs text-ink-subtle">
            <span>Period cancellation rate</span>
            <span className="font-semibold text-ink tabular-nums">{cancellationRate}%</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
