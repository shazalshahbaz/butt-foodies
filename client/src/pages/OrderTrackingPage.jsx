import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Search, MapPin } from 'lucide-react';
import { ORDER_STEPS, useOrders } from '../context/OrderContext';
import { formatPKR } from '../data/menuData';

export default function OrderTrackingPage() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { getOrderById, advanceDemoStatus } = useOrders();
  const [lookupId, setLookupId] = useState(orderId || 'BF-1001');

  const order = orderId ? getOrderById(orderId) : getOrderById('BF-1001');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!lookupId.trim()) return;
    navigate(`/track/${lookupId.trim().toUpperCase()}`);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-ink-900">Track Your Order</h1>

      <form onSubmit={handleSearch} className="mt-5 flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            type="text"
            value={lookupId}
            onChange={(e) => setLookupId(e.target.value)}
            placeholder="Enter Order ID (e.g. BF-1001)"
            className="input-field pl-10"
          />
        </div>
        <button type="submit" className="btn-primary px-6">Track</button>
      </form>

      {!order ? (
        <div className="mt-8 rounded-2xl border border-cream-200 bg-white p-10 text-center">
          <p className="text-lg font-bold text-ink-900">Order &ldquo;{orderId}&rdquo; not found</p>
          <p className="mt-1 text-sm text-ink-500">Check your Order ID on the My Orders page (sample: BF-1001).</p>
        </div>
      ) : (
        <div className="mt-8 space-y-6 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-cream-100 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-brand-700">Order ID</p>
              <h2 className="text-2xl font-extrabold text-ink-900">{order.id}</h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-brand-50 px-3.5 py-1.5 text-xs font-bold text-brand-700">
                {order.status}
              </span>
              {order.statusIndex < ORDER_STEPS.length - 1 && (
                <button
                  type="button"
                  onClick={() => advanceDemoStatus(order.id)}
                  className="btn-dark py-2 text-xs"
                >
                  Simulate Next Step
                </button>
              )}
            </div>
          </div>

          {/* Progress Steps */}
          <div className="grid gap-4 sm:grid-cols-4">
            {ORDER_STEPS.map((step, idx) => {
              const done = idx <= order.statusIndex;
              return (
                <div
                  key={step.key}
                  className={`rounded-xl border p-4 transition ${
                    done ? 'border-brand-700 bg-brand-50' : 'border-cream-200 bg-cream-50/60'
                  }`}
                >
                  <CheckCircle2
                    className={`h-5 w-5 ${done ? 'text-brand-700' : 'text-ink-500/40'}`}
                  />
                  <p className={`mt-2 text-sm font-bold ${done ? 'text-ink-900' : 'text-ink-500'}`}>
                    {step.key}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-500">{step.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="grid gap-6 border-t border-cream-100 pt-5 md:grid-cols-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-ink-900">
                <MapPin className="h-4 w-4 text-brand-700" /> Delivery Address
              </h3>
              <p className="mt-2 text-sm text-ink-700">{order.customer.name}</p>
              <p className="text-sm text-ink-500">{order.customer.phone}</p>
              <p className="text-sm text-ink-500">
                {order.customer.address}, {order.customer.city}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-ink-900">Order Items</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-ink-700">
                {order.items.map((item) => (
                  <li key={item.id} className="flex justify-between">
                    <span>{item.quantity}x {item.name}</span>
                    <span className="font-semibold">{formatPKR(item.price * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex justify-between border-t border-cream-200 pt-2 text-sm font-extrabold">
                <span>Total</span>
                <span className="text-brand-700">{formatPKR(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}