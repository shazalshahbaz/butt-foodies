import { useEffect, useState } from 'react';
import { Eye, X, MessageCircle, RefreshCw, AlertCircle } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import { getSocket } from '../../services/socket';
import { buildAdminToCustomerWhatsApp } from '../../utils/whatsapp';
import { useToast } from '../../context/ToastContext';
import { formatPKR } from '../../data/menuData';

const STATUS_FILTERS = [
  'All',
  'Placed',
  'Confirmed',
  'Preparing',
  'Ready',
  'Out for Delivery',
  'Delivered',
  'Rejected',
  'Cancelled',
];

const STATUS_BADGE = {
  Placed: 'bg-blue-50 text-blue-700',
  Confirmed: 'bg-indigo-50 text-indigo-700',
  Preparing: 'bg-amber-50 text-amber-800',
  Ready: 'bg-purple-50 text-purple-700',
  'Out for Delivery': 'bg-cyan-50 text-cyan-800',
  Delivered: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
  Cancelled: 'bg-slate-200 text-slate-700',
};

export default function AdminOrdersPage() {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Cancel / Reject modal
  const [reasonModal, setReasonModal] = useState(null); // { order, targetStatus }
  const [reasonText, setReasonText] = useState('');

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/orders', {
        params: filter !== 'All' ? { status: filter } : {},
      });
      setOrders(res.data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filter]);

  // Real-time Socket.IO listener for new orders & status updates
  useEffect(() => {
    const socket = getSocket();
    socket.emit('admin:join');

    const handleNewOrder = (order) => {
      showToast(`New Order #${order.orderNumber} received!`);
      setOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        return [order, ...prev];
      });
    };

    const handleOrderUpdated = (update) => {
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === update.orderNumber ? { ...o, ...update } : o))
      );
      setSelectedOrder((prev) =>
        prev && prev.orderNumber === update.orderNumber ? { ...prev, ...update } : prev
      );
    };

    socket.on('order:new', handleNewOrder);
    socket.on('order:updated', handleOrderUpdated);
    return () => {
      socket.off('order:new', handleNewOrder);
      socket.off('order:updated', handleOrderUpdated);
    };
  }, [showToast]);

  const updateOrder = async (orderId, payload) => {
    try {
      const res = await axiosClient.patch(`/orders/${orderId}/status`, payload);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.data : o)));
      if (selectedOrder?._id === orderId) setSelectedOrder(res.data);
      showToast(`Order updated to ${res.data.orderStatus}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleStatusChange = (order, nextStatus) => {
    if (nextStatus === 'Cancelled' || nextStatus === 'Rejected') {
      setReasonModal({ order, targetStatus: nextStatus });
      setReasonText('');
      return;
    }
    updateOrder(order._id, { orderStatus: nextStatus });
  };

  const submitReason = async (e) => {
    e.preventDefault();
    if (!reasonText.trim()) return;
    await updateOrder(reasonModal.order._id, {
      orderStatus: reasonModal.targetStatus,
      cancelReason: reasonText.trim(),
    });
    setReasonModal(null);
  };

  const buildWaOrder = (o) => ({
    id: o.orderNumber,
    status: o.orderStatus,
    estimatedTime: o.estimatedDeliveryTime,
    total: o.grandTotal,
    paymentMethod: o.paymentMethod,
    customer: {
      name: o.customerName,
      phone: o.customerPhone,
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Order Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time orders connected via MongoDB &amp; Socket.IO with audit trail and WhatsApp updates.
          </p>
        </div>
        <button type="button" onClick={loadOrders} className="btn-secondary py-2 text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Refresh
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === s ? 'bg-brand-700 text-white' : 'border border-slate-200 bg-white text-slate-700'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">ETA</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">Loading live orders...</td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No orders in this status yet.</td></tr>
              ) : (
                orders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-slate-900">{order.orderNumber}</p>
                      <p className="text-[11px] text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-slate-900">{order.customerName}</p>
                      <p className="text-xs text-slate-500">{order.customerPhone}</p>
                    </td>
                    <td className="px-4 py-3.5 font-bold text-slate-900">{formatPKR(order.grandTotal)}</td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.paymentStatus}
                        onChange={(e) => updateOrder(order._id, { paymentStatus: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Failed">Failed</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={order.orderStatus}
                        onChange={(e) => handleStatusChange(order, e.target.value)}
                        className={`rounded-lg px-2 py-1 text-xs font-bold border border-transparent ${STATUS_BADGE[order.orderStatus] || 'bg-slate-100'}`}
                      >
                        {STATUS_FILTERS.filter((s) => s !== 'All').map((s) => (
                          <option key={s} value={s} className="bg-white text-slate-900">{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="text"
                        defaultValue={order.estimatedDeliveryTime}
                        onBlur={(e) => {
                          if (e.target.value !== order.estimatedDeliveryTime) {
                            updateOrder(order._id, { estimatedDeliveryTime: e.target.value });
                          }
                        }}
                        className="w-24 rounded-lg border border-slate-200 px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <a
                          href={buildAdminToCustomerWhatsApp(buildWaOrder(order))}
                          target="_blank"
                          rel="noreferrer"
                          title="Send WhatsApp update"
                          className="rounded-lg border border-emerald-200 bg-emerald-50 p-2 text-emerald-700 hover:bg-emerald-600 hover:text-white"
                        >
                          <MessageCircle className="h-4 w-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-700 hover:text-brand-700"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details + Audit Trail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">Order {selectedOrder.orderNumber}</h2>
                <span className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${STATUS_BADGE[selectedOrder.orderStatus]}`}>
                  {selectedOrder.orderStatus}
                </span>
              </div>
              <button type="button" onClick={() => setSelectedOrder(null)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>

            <div className="mt-4 space-y-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="font-bold text-slate-900">{selectedOrder.customerName} · {selectedOrder.customerPhone}</p>
                <p className="text-slate-600">
                  {selectedOrder.deliveryAddress?.street}, {selectedOrder.deliveryAddress?.city}
                </p>
                {selectedOrder.deliveryAddress?.landmark && (
                  <p className="text-xs text-slate-500">Landmark: {selectedOrder.deliveryAddress.landmark}</p>
                )}
              </div>

              {selectedOrder.cancelReason && (
                <div className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span><strong>Reason:</strong> {selectedOrder.cancelReason}</span>
                </div>
              )}

              <div>
                <p className="mb-1.5 font-bold text-slate-900">Items</p>
                <ul className="divide-y divide-slate-100">
                  {selectedOrder.items.map((item, idx) => (
                    <li key={idx} className="flex justify-between py-2">
                      <span>{item.quantity}x {item.name} {item.size?.name && `(${item.size.name})`}</span>
                      <span className="font-semibold">{formatPKR(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 font-extrabold">
                  <span>Grand Total ({selectedOrder.paymentMethod})</span>
                  <span className="text-brand-700">{formatPKR(selectedOrder.grandTotal)}</span>
                </div>
              </div>

              <div>
                <p className="mb-2 font-bold text-slate-900">Audit Trail (Status History)</p>
                <ul className="space-y-2 border-l-2 border-brand-200 pl-4 text-xs">
                  {(selectedOrder.statusHistory || []).map((h, i) => (
                    <li key={i}>
                      <p className="font-bold text-slate-900">{h.status} <span className="font-normal text-slate-500">({h.updatedBy})</span></p>
                      <p className="text-slate-600">{h.note}</p>
                      <p className="text-[10px] text-slate-400">{new Date(h.changedAt).toLocaleString()}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cancel / Reject Reason Modal */}
      {reasonModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={submitReason} className="w-full max-w-md space-y-4 rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-slate-900">
              {reasonModal.targetStatus} Order {reasonModal.order.orderNumber}
            </h3>
            <textarea
              required
              rows={3}
              value={reasonText}
              onChange={(e) => setReasonText(e.target.value)}
              placeholder="Enter reason (e.g. item out of stock, customer requested cancellation)..."
              className="input-field resize-none"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setReasonModal(null)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Confirm {reasonModal.targetStatus}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}