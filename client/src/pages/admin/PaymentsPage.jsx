import { useState } from 'react';
import { useOrders } from '../../context/OrderContext';
import { formatPKR } from '../../data/menuData';

export default function PaymentsPage() {
  const { orders, updatePaymentStatus } = useOrders();
  const [filter, setFilter] = useState('All');

  const visible = orders.filter((o) =>
    filter === 'All' ? true : (o.paymentStatus || 'Pending') === filter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Payments &amp; Transactions</h1>
          <p className="mt-1 text-sm text-slate-500">Track transaction methods and payment statuses.</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Pending', 'Paid', 'Failed'].map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold ${
                filter === status ? 'bg-brand-700 text-white' : 'border border-slate-200 bg-white text-slate-700'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Transaction / Order</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Method</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-bold text-slate-900">TXN-{o.id}</td>
                  <td className="px-5 py-3.5 text-slate-700">{o.customer?.name}</td>
                  <td className="px-5 py-3.5 text-slate-600">{o.paymentMethod}</td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{formatPKR(o.total)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={o.paymentStatus || 'Pending'}
                      onChange={(e) => updatePaymentStatus(o.id, e.target.value)}
                      className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                    </select>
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