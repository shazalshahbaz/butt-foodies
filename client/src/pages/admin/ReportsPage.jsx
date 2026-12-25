import { useEffect, useState, useCallback } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Download,
  RefreshCw,
  TrendingUp,
  ShoppingBag,
  Users,
  Clock,
  XCircle,
  Receipt,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { fetchDashboardAnalytics, downloadAnalyticsCsv } from '../../services/analyticsService';

const PIE_COLORS = ['#991b1b', '#dc2626', '#f59e0b', '#0d9488', '#2563eb', '#7c3aed', '#4b5563', '#ec4899'];

const formatPKR = (amount = 0) => `Rs. ${Number(amount || 0).toLocaleString('en-PK')}`;

const FILTER_OPTIONS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
  { key: 'custom', label: 'Custom Range' },
];

export default function ReportsPage() {
  const [range, setRange] = useState('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(
    async (selectedRange = range, customStart = startDate, customEnd = endDate) => {
      if (selectedRange === 'custom' && (!customStart || !customEnd)) {
        setError('Please select both Start Date and End Date.');
        return;
      }
      setLoading(true);
      setError('');
      try {
        const data = await fetchDashboardAnalytics({
          range: selectedRange,
          startDate: customStart,
          endDate: customEnd,
        });
        setReport(data);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load analytics from server.');
      } finally {
        setLoading(false);
      }
    },
    [range, startDate, endDate]
  );

  useEffect(() => {
    if (range !== 'custom') {
      loadAnalytics(range, startDate, endDate);
    }
  }, [range]);

  const handleExportCsv = async () => {
    if (range === 'custom' && (!startDate || !endDate)) {
      setError('Please select both Start Date and End Date before exporting.');
      return;
    }
    setExporting(true);
    setError('');
    try {
      await downloadAnalyticsCsv({ range, startDate, endDate });
    } catch (err) {
      setError(err?.response?.data?.message || 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  const summary = report?.summary || {};
  const charts = report?.charts || {};
  const bestSelling = report?.bestSellingFoods || [];
  const leastSelling = report?.leastSellingFoods || [];
  const popularCategories = report?.popularCategories || [];
  const paymentBreakdown = report?.paymentMethodBreakdown || [];

  const kpiCards = [
    { label: 'Total Revenue (Filtered)', value: formatPKR(summary.totalRevenue), icon: TrendingUp, color: 'text-emerald-700 bg-emerald-50' },
    { label: 'Today Revenue', value: formatPKR(summary.dailyRevenue), icon: Calendar, color: 'text-red-700 bg-red-50' },
    { label: 'Last 7 Days Revenue', value: formatPKR(summary.weeklyRevenue), icon: TrendingUp, color: 'text-blue-700 bg-blue-50' },
    { label: 'Last 30 Days Revenue', value: formatPKR(summary.monthlyRevenue), icon: TrendingUp, color: 'text-purple-700 bg-purple-50' },
    { label: 'Total Orders', value: summary.totalOrders ?? 0, icon: ShoppingBag, color: 'text-gray-800 bg-gray-100' },
    { label: 'Avg Order Value', value: formatPKR(summary.averageOrderValue), icon: Receipt, color: 'text-amber-700 bg-amber-50' },
    { label: 'Total Customers', value: summary.totalCustomers ?? 0, icon: Users, color: 'text-teal-700 bg-teal-50' },
    { label: 'Pending / Active Orders', value: summary.pendingOrders ?? 0, icon: Clock, color: 'text-orange-700 bg-orange-50' },
    { label: 'Cancelled / Rejected', value: summary.cancelledOrders ?? 0, icon: XCircle, color: 'text-rose-700 bg-rose-50' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics & Reports</h1>
          <p className="text-sm text-gray-500">
            Live MongoDB stats{report?.filter?.label ? ` • ${report.filter.label}` : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => loadAnalytics(range, startDate, endDate)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={handleExportCsv}
            disabled={exporting || loading}
            className="inline-flex items-center gap-2 rounded-lg bg-red-800 px-4 py-2 text-sm font-medium text-white hover:bg-red-900 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setRange(opt.key)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition ${
                range === opt.key
                  ? 'bg-red-800 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {range === 'custom' && (
          <div className="mt-4 flex flex-wrap items-end gap-3 border-t border-gray-100 pt-4">
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-red-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-gray-600">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-red-700 focus:outline-none"
              />
            </div>
            <button
              onClick={() => loadAnalytics('custom', startDate, endDate)}
              className="rounded-lg bg-gray-900 px-4 py-1.5 text-sm font-medium text-white hover:bg-gray-800"
            >
              Apply Filter
            </button>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading state */}
      {loading && !report ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center text-sm text-gray-500">
          Loading live MongoDB analytics...
        </div>
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                >
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      {card.label}
                    </p>
                    <p className="mt-1 text-2xl font-bold text-gray-900">{card.value}</p>
                  </div>
                  <div className={`rounded-xl p-3 ${card.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue Exclusions Note */}
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <strong>Revenue Accuracy:</strong> Cancelled, rejected, refunded ({formatPKR(summary.refundedAmount)}), and unpaid online orders ({summary.unpaidOnlineOrders || 0} orders / {formatPKR(summary.unpaidOnlineAmount)}) are automatically excluded from revenue totals.
          </div>

          {/* Charts Row 1 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Daily Sales Line Chart */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-gray-900">Daily Sales (Line Chart)</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={charts.dailySales || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val, name) => (name === 'Revenue (PKR)' ? formatPKR(val) : val)} />
                    <Legend />
                    <Line type="monotone" dataKey="revenue" name="Revenue (PKR)" stroke="#991b1b" strokeWidth={2.5} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="orders" name="Orders" stroke="#2563eb" strokeWidth={2} dot={{ r: 2 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Revenue Bar Chart */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-gray-900">Monthly Revenue (Last 6 Months)</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={charts.monthlyRevenue || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(val) => formatPKR(val)} />
                    <Bar dataKey="revenue" name="Revenue (PKR)" fill="#991b1b" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Charts Row 2 */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Category Distribution Pie Chart */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-gray-900">Category Distribution</h2>
              {(charts.categoryDistribution || []).length === 0 ? (
                <p className="py-16 text-center text-sm text-gray-400">No category sales data in this range.</p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={charts.categoryDistribution}
                        dataKey="revenue"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label={({ name }) => name}
                      >
                        {charts.categoryDistribution.map((entry, idx) => (
                          <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(val) => formatPKR(val)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            {/* Order Status Distribution Bar Chart */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-gray-900">Order Status Distribution</h2>
              {(charts.orderStatusDistribution || []).length === 0 ? (
                <p className="py-16 text-center text-sm text-gray-400">No orders in this range.</p>
              ) : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={charts.orderStatusDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="count" name="Orders" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {/* Tables Row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Best-Selling Foods */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-gray-900">Best-Selling Foods</h2>
              {bestSelling.length === 0 ? (
                <p className="text-sm text-gray-400">No sales recorded in this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="py-2">Food</th>
                        <th className="py-2">Category</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {bestSelling.map((item) => (
                        <tr key={item.name}>
                          <td className="py-2 font-medium text-gray-900">{item.name}</td>
                          <td className="py-2 text-gray-500">{item.category}</td>
                          <td className="py-2 text-right font-semibold">{item.quantity}</td>
                          <td className="py-2 text-right text-emerald-700">{formatPKR(item.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Least-Selling Foods */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-gray-900">Least-Selling Foods</h2>
              {leastSelling.length === 0 ? (
                <p className="text-sm text-gray-400">No active menu items found.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="py-2">Food</th>
                        <th className="py-2">Category</th>
                        <th className="py-2 text-right">Qty</th>
                        <th className="py-2 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {leastSelling.map((item) => (
                        <tr key={item.name}>
                          <td className="py-2 font-medium text-gray-900">{item.name}</td>
                          <td className="py-2 text-gray-500">{item.category}</td>
                          <td className="py-2 text-right font-semibold">{item.quantity}</td>
                          <td className="py-2 text-right text-gray-600">{formatPKR(item.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>

          {/* Categories & Payment Methods */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Popular Categories */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-gray-900">Popular Categories</h2>
              {popularCategories.length === 0 ? (
                <p className="text-sm text-gray-400">No category sales in this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="py-2">Category</th>
                        <th className="py-2 text-right">Items Sold</th>
                        <th className="py-2 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {popularCategories.map((cat) => (
                        <tr key={cat.name}>
                          <td className="py-2 font-medium text-gray-900">{cat.name}</td>
                          <td className="py-2 text-right">{cat.quantity}</td>
                          <td className="py-2 text-right font-medium text-red-800">{formatPKR(cat.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Payment Method Breakdown */}
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-base font-semibold text-gray-900">Payment Method Breakdown</h2>
              {paymentBreakdown.length === 0 ? (
                <p className="text-sm text-gray-400">No paid/qualifying orders in this range.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-200 text-xs uppercase text-gray-500">
                      <tr>
                        <th className="py-2">Method</th>
                        <th className="py-2 text-right">Orders</th>
                        <th className="py-2 text-right">Revenue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {paymentBreakdown.map((pm) => (
                        <tr key={pm.method}>
                          <td className="py-2 font-medium text-gray-900">{pm.method}</td>
                          <td className="py-2 text-right">{pm.count}</td>
                          <td className="py-2 text-right font-medium text-emerald-700">{formatPKR(pm.revenue)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}