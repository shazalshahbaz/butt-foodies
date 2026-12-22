import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, Lock } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useToast } from '../context/ToastContext';
import { formatPKR } from '../data/menuData';

export default function CheckoutPage() {
  const { items, subtotal, deliveryFee, discount, total, clearCart } = useCart();
  const { user } = useAuth();
  const { placeDemoOrder } = useOrders();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: 'Lahore',
    instructions: '',
    paymentMethod: 'Cash on Delivery',
  });
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">No items to checkout</h1>
        <Link to="/menu" className="btn-primary mt-6">Browse Menu</Link>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError('Please fill in your name, phone number, and delivery address.');
      return;
    }
    setError('');

    const order = placeDemoOrder({
      customer: {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
      },
      paymentMethod: form.paymentMethod,
      instructions: form.instructions.trim(),
      items,
      subtotal,
      deliveryFee,
      discount,
      total,
    });

    clearCart();
    showToast(`Demo order ${order.id} saved locally`);
    navigate(`/track/${order.id}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-ink-900">Checkout</h1>

      <div className="mt-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 sm:text-sm">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p>
          <strong>Frontend Demo Mode:</strong> No real payment is charged. Submitting creates a local pending demo order so you can test the My Orders and Order Tracking flow until backend API integration.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-extrabold text-ink-900">Delivery Details</h2>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-brand-700">
              {error}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-ink-700">Full Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Ali Raza"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-ink-700">Phone Number *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="03XX-XXXXXXX"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase text-ink-700">Street Address *</label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                placeholder="House #, Street, Block"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase text-ink-700">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase text-ink-700">Delivery Instructions</label>
            <textarea
              rows={2}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              placeholder="Landmark, call on arrival..."
              className="input-field resize-none"
            />
          </div>

          <div>
            <h3 className="mb-3 text-sm font-extrabold text-ink-900">Payment Method</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {['Cash on Delivery', 'Card on Delivery'].map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 text-sm font-semibold transition ${
                    form.paymentMethod === method
                      ? 'border-brand-700 bg-brand-50 text-brand-700'
                      : 'border-cream-200 bg-white text-ink-800'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={form.paymentMethod === method}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="accent-brand-700"
                  />
                  {method}
                </label>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-ink-900">Order Summary</h2>
            <ul className="mt-4 divide-y divide-cream-100 text-sm">
              {items.map((item) => (
                <li key={item.id} className="flex justify-between gap-3 py-2.5">
                  <span className="text-ink-700">
                    <strong>{item.quantity}x</strong> {item.name}
                  </span>
                  <span className="font-semibold text-ink-900">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Subtotal</dt>
                <dd className="font-semibold">{formatPKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Delivery</dt>
                <dd className="font-semibold">{deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount</dt>
                  <dd className="font-semibold">-{formatPKR(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-extrabold">
                <dt>Total Payable</dt>
                <dd className="text-brand-700">{formatPKR(total)}</dd>
              </div>
            </dl>

            <button type="submit" className="btn-primary mt-6 w-full py-3.5">
              <Lock className="h-4 w-4" />
              Place Demo Order
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}