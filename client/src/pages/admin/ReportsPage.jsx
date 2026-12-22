import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useOrders } from '../../context/OrderContext';
import { formatPKR } from '../../data/menuData';

export default function ReportsPage() {
  const { orders } = useOrders();
  const [period, setPeriod] = useState('daily');

  const chartData = useMemo(() => {
    const map = new Map();
    orders.forEach((o) => {
      const d = new Date(o.createdAt);
      let label = d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric' });
      if (period === 'weekly') {
        const weekNum = Math.ceil(d.getDate() / 7);
        label = `${d.toLocaleDateString('en-PK', { month: 'short' })} W${weekNum}`;
      } else if (period === 'monthly') {
        label = d.toLocaleDateString('en-PK', { month: 'short', year: 'numeric' });
      }
      const prev = map.get(label) || { label, revenue: 0, orders: 0 };
      map.set(label, {
        label,
        revenue: prev.revenue + (Number(o.total) || 0),
        orders: prev.orders + 1,
      });
    });
    return Array.from(map.values());
  }, [orders, period]);

  const totalRevenue = chartData.reduce((s, x) => s + x.revenue, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Sales Reports</h1>
          <p className="mt-1 text-sm text-slate-500">Live daily, weekly, and monthly revenue breakdown.</p>
        </div>
        <div className="flex gap-2">
          {['daily', 'weekly', 'monthly'].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPeriod(p)}
              className={`rounded-xl px-4 py-2 text-xs font-bold capitalize ${
                period === p ? 'bg-brand-700 text-white' : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-extrabold capitalize text-slate-900">{period} Revenue</h2>
          <span className="text-lg font-extrabold text-brand-700">{formatPKR(totalRevenue)}</span>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="label" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(val) => formatPKR(val)} />
              <Area type="monotone" dataKey="revenue" stroke="#991b1b" fill="#fecaca" strokeWidth={2.5} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}