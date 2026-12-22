import { useState } from 'react';
import { Eye, X } from 'lucide-react';
import { ORDER_STEPS, useOrders } from '../../context/OrderContext';
import { formatPKR } from '../../data/menuData';
import { MessageCircle } from 'lucide-react';
import { buildAdminToCustomerWhatsApp } from '../../utils/whatsapp';

export default function AdminOrdersPage() {
  const { orders, updateOrderStatus, updatePaymentStatus, updateEstimatedTime } = useOrders();
  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const selectedOrder = orders.find((o) => o.id === selectedOrderId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Order Management</h1>
        <p className="mt-1 text-sm text-slate-500">Update order status, payment status, and estimated delivery time.</p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Payment</th>
                <th className="px-5 py-3">Order Status</th>
                <th className="px-5 py-3">ETA</th>
                <th className="px-5 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-bold text-slate-900">{order.id}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{order.customer?.name}</p>
                    <p className="text-xs text-slate-500">{order.customer?.phone}</p>
                  </td>
                  <td className="px-5 py-3.5 font-bold text-slate-900">{formatPKR(order.total)}</td>
                  <td className="px-5 py-3.5">
                    <select
                      value={order.paymentStatus || 'Pending'}
                      onChange={(e) => updatePaymentStatus(order.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Failed">Failed</option>
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold"
                    >
                      {ORDER_STEPS.map((s) => (
                        <option key={s.key} value={s.key}>{s.key}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3.5">
                    <input
                      type="text"
                      value={order.estimatedTime || '30 min'}
                      onChange={(e) => updateEstimatedTime(order.id, e.target.value)}
                      className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(order.id)}
                      className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-700 hover:text-brand-700"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-extrabold text-slate-900">Order {selectedOrder.id}</h2>
              <button type="button" onClick={() => setSelectedOrderId(null)}>
                <X className="h-5 w-5 text-slate-500" />
              </button>
            </div>
            <div className="mt-4 space-y-4 text-sm">
              <div>
                <p className="font-bold text-slate-900">Customer &amp; Delivery</p>
                <p className="text-slate-600">{selectedOrder.customer?.name} · {selectedOrder.customer?.phone}</p>
                <p className="text-slate-600">{selectedOrder.customer?.address}, {selectedOrder.customer?.city}</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">Items</p>
                <ul className="mt-1 space-y-1">
                  {selectedOrder.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.quantity}x {item.name}</span>
                      <span className="font-semibold">{formatPKR(item.price * item.quantity)}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 font-extrabold">
                <span>Total ({selectedOrder.paymentMethod})</span>
                <span className="text-brand-700">{formatPKR(selectedOrder.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}