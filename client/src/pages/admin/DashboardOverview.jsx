import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  Banknote,
  TrendingUp,
  Users,
  UtensilsCrossed,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import StatCard from '../../components/admin/StatCard';
import { useOrders } from '../../context/OrderContext';
import { useAdminData } from '../../context/AdminDataContext';
import { formatPKR } from '../../data/menuData';

export default function DashboardOverview() {
  const { orders } = useOrders();
  const { products } = useAdminData();

  const stats = useMemo(() => {
    const now = new Date();
    const todayStr = now.toDateString();

    const totalRevenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const todaysSales = orders
      .filter((o) => new Date(o.createdAt).toDateString() === todayStr)
      .reduce((s, o) => s + (Number(o.total) || 0), 0);
    const pendingOrders = orders.filter((o) => o.status !== 'Delivered').length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;

    const uniqueCustomers = new Set(
      orders.map((o) => (o.customer?.email || o.customer?.phone || o.customer?.name || '').toLowerCase())
    );

    // Monthly revenue computed live from orders
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyMap = monthNames.map((month) => ({ month, revenue: 0 }));
    orders.forEach((o) => {
      const m = new Date(o.createdAt).getMonth();
      if (!Number.isNaN(m)) monthlyMap[m].revenue += Number(o.total) || 0;
    });

    // Best-selling products computed live from orders
    const productMap = new Map();
    orders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const prev = productMap.get(item.id) || { name: item.name, qty: 0, revenue: 0 };
        productMap.set(item.id, {
          name: item.name,
          qty: prev.qty + item.quantity,
          revenue: prev.revenue + item.price * item.quantity,
        });
      });
    });
    const bestSellers = Array.from(productMap.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      totalOrders: orders.length,
      totalRevenue,
      todaysSales,
      totalCustomers: uniqueCustomers.size,
      totalProducts: products.length,
      pendingOrders,
      deliveredOrders,
      monthlyData: monthlyMap,
      bestSellers,
      recentOrders: orders.slice(0, 5),
    };
  }, [orders, products]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Real-time metrics calculated directly from your live orders and catalog.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Orders" value={stats.totalOrders} icon={ShoppingBag} accent />
        <StatCard label="Total Revenue" value={formatPKR(stats.totalRevenue)} icon={Banknote} />
        <StatCard label="Today's Sales" value={formatPKR(stats.todaysSales)} icon={TrendingUp} />
        <StatCard label="Total Customers" value={stats.totalCustomers} icon={Users} />
        <StatCard label="Total Products" value={stats.totalProducts} icon={UtensilsCrossed} />
        <StatCard label="Pending Orders" value={stats.pendingOrders} icon={Clock} />
        <StatCard label="Delivered Orders" value={stats.deliveredOrders} icon={CheckCircle2} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Monthly Revenue Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <h2 className="text-base font-extrabold text-slate-900">Monthly Revenue (PKR)</h2>
          <div className="mt-5 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val) => formatPKR(val)} />
                <Bar dataKey="revenue" fill="#991b1b" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Sellers */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-extrabold text-slate-900">Best-Selling Products</h2>
          {stats.bestSellers.length === 0 ? (
            <p className="mt-6 text-sm text-slate-500">No sales recorded yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-slate-100">
              {stats.bestSellers.map((item) => (
                <li key={item.name} className="flex items-center justify-between py-3 text-sm">
                  <div>
                    <p className="font-semibold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">{item.qty} sold</p>
                  </div>
                  <span className="font-bold text-brand-700">{formatPKR(item.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h2 className="text-base font-extrabold text-slate-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-bold text-brand-700 hover:underline">
            View All →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3">Order ID</th>
                <th className="px-6 py-3">Customer</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Payment</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-6 py-3.5 font-bold text-slate-900">{order.id}</td>
                  <td className="px-6 py-3.5 text-slate-700">{order.customer?.name}</td>
                  <td className="px-6 py-3.5 font-semibold text-slate-900">{formatPKR(order.total)}</td>
                  <td className="px-6 py-3.5 text-slate-600">{order.paymentStatus || 'Pending'}</td>
                  <td className="px-6 py-3.5">
                    <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}