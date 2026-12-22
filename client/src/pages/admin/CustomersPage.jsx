import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useOrders } from '../../context/OrderContext';
import { formatPKR } from '../../data/menuData';

export default function CustomersPage() {
  const { orders } = useOrders();
  const [selected, setSelected] = useState(null);

  const customers = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      const key = (order.customer?.phone || order.customer?.name || 'guest').toLowerCase();
      const prev = map.get(key) || {
        key,
        name: order.customer?.name || 'Guest',
        phone: order.customer?.phone || '-',
        city: order.customer?.city || '-',
        address: order.customer?.address || '-',
        orders: [],
        totalSpent: 0,
      };
      prev.orders.push(order);
      prev.totalSpent += Number(order.total) || 0;
      map.set(key, prev);
    });
    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Customer Management</h1>
        <p className="mt-1 text-sm text-slate-500">Customer list and order history built from live orders.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Phone</th>
                <th className="px-5 py-3">City</th>
                <th className="px-5 py-3">Orders</th>
                <th className="px-5 py-3">Total Spent</th>
                <th className="px-5 py-3 text-right">Profile</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.key} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-bold text-slate-900">{c.name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{c.phone}</td>
                  <td className="px-5 py-3.5 text-slate-600">{c.city}</td>
                  <td className="px-5 py-3.5 font-semibold">{c.orders.length}</td>
                  <td className="px-5 py-3.5 font-bold text-brand-700">{formatPKR(c.totalSpent)}</td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(c)}
                      className="text-xs font-bold text-brand-700 hover:underline"
                    >
                      View History
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">{selected.name}</h2>
                <p className="text-xs text-slate-500">{selected.phone} · {selected.address}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {selected.orders.map((o) => (
                <li key={o.id} className="flex justify-between rounded-xl bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-bold text-slate-900">{o.id}</p>
                    <p className="text-xs text-slate-500">{o.status}</p>
                  </div>
                  <span className="font-bold text-brand-700">{formatPKR(o.total)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}