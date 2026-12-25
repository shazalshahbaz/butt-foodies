import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Search, MapPin, AlertCircle, Clock } from 'lucide-react';
import { trackOrderApi } from '../services/orderService';
import { getSocket } from '../services/socket';
import { formatPKR } from '../data/menuData';

const FLOW_STEPS = ['Placed', 'Confirmed', 'Preparing', 'Ready', 'Out for Delivery', 'Delivered'];

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [lookupId, setLookupId] = useState(orderId || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    trackOrderApi(orderId)
      .then((res) => setOrder(res.data))
      .catch((err) => {
        setOrder(null);
        setError(err.message);
      })
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    if (!orderId) return;
    const socket = getSocket();
    socket.emit('order:join', orderId);

    const handleUpdate = (update) => {
      if (update.orderNumber?.toUpperCase() === orderId.toUpperCase()) {
        setOrder((prev) => (prev ? { ...prev, ...update } : prev));
      }
    };
    socket.on('order:updated', handleUpdate);
    return () => socket.off('order:updated', handleUpdate);
  }, [orderId]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    navigate(`/track/${lookupId.trim().toUpperCase()}`);
  };

  const currentIdx = order ? FLOW_STEPS.indexOf(order.orderStatus) : -1;
  const isTerminated = order && (order.orderStatus === 'Cancelled' || order.orderStatus === 'Rejected');

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-ink-900">Track Your Order Live</h1>
      <p className="mt-1 text-sm text-ink-500">Status updates appear automatically in real time.</p>

      <form onSubmit={handleSearch} className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Enter Order Number (e.g. BF-123456-78)"
            className="input-field pl-10 uppercase"
          />
        </div>
        <button type="submit" className="btn-primary px-6">Track</button>
      </form>

      {loading && <p className="mt-8 text-center text-sm text-ink-500">Finding your order...</p>}

      {error && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-brand-700">
          {error}
        </div>
      )}

      {order && (
        <div className="mt-8 space-y-6 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-100 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Order Number</p>
              <h2 className="text-2xl font-extrabold text-ink-900">{order.orderNumber}</h2>
            </div>
            <div className="text-right">
              <span className="inline-block rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
                {order.orderStatus}
              </span>
              <p className="mt-1 flex items-center justify-end gap-1 text-xs text-ink-500">
                <Clock className="h-3.5 w-3.5" /> ETA: {order.estimatedDeliveryTime}
              </p>
            </div>
          </div>

          {isTerminated ? (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-bold">Order {order.orderStatus}</p>
                {order.cancelReason && <p className="mt-0.5 text-xs">{order.cancelReason}</p>}
              </div>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {FLOW_STEPS.map((step, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div
                    key={step}
                    className={`rounded-xl border p-3 text-center transition ${
                      done ? 'border-brand-700 bg-brand-50' : 'border-cream-200 bg-cream-50/60'
                    }`}
                  >
                    <CheckCircle2 className={`mx-auto h-5 w-5 ${done ? 'text-brand-700' : 'text-ink-500/30'}`} />
                    <p className={`mt-1.5 text-xs font-bold ${done ? 'text-ink-900' : 'text-ink-500'}`}>{step}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid gap-6 border-t border-cream-100 pt-5 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
                <MapPin className="h-4 w-4 text-brand-700" /> Delivery Details
              </h3>
              <p className="mt-2 text-sm text-ink-700">{order.customerName} · {order.customerPhone}</p>
              <p className="text-sm text-ink-500">
                {order.deliveryAddress?.street}, {order.deliveryAddress?.city}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-ink-900">Items</h3>
              <ul className="mt-2 space-y-1 text-sm text-ink-700">
                {order.items.map((item, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-semibold">{formatPKR(item.lineTotal)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-cream-200 pt-2 text-sm font-extrabold">
                <span>Total ({order.paymentStatus})</span>
                <span className="text-brand-700">{formatPKR(order.grandTotal)}</span>
              </div>
            </div>
          </div>

          {order.statusHistory?.length > 0 && (
            <div className="border-t border-cream-100 pt-4">
              <h3 className="mb-2 text-sm font-extrabold text-ink-900">Timeline</h3>
              <ul className="space-y-1.5 border-l-2 border-brand-200 pl-4 text-xs text-ink-600">
                {order.statusHistory.map((h, i) => (
                  <li key={i}>
                    <strong className="text-ink-900">{h.status}</strong> — {h.note} ({new Date(h.changedAt).toLocaleString()})
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}