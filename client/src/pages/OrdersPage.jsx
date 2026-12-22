import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { formatPKR } from '../data/menuData';

export default function OrdersPage() {
  const { orders } = useOrders();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-ink-900">My Orders</h1>
          <p className="mt-1 text-sm text-ink-500">Demo orders saved locally in your browser.</p>
        </div>
        <Link to="/menu" className="btn-primary">Order Again</Link>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div
            key={order.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Package className="h-5 w-5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-ink-900">{order.id}</span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    {order.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-500">
                  {order.items.map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                </p>
                <p className="mt-1 text-xs text-ink-500">
                  {new Date(order.createdAt).toLocaleString()} · {order.paymentMethod}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <span className="text-base font-extrabold text-ink-900">{formatPKR(order.total)}</span>
              <Link to={`/track/${order.id}`} className="btn-secondary py-2 text-xs">
                Track <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}