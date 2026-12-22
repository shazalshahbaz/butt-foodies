import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { placeOrderApi } from '../services/orderService';
import { buildCustomerToRestaurantWhatsApp } from '../utils/whatsapp';
import { formatPKR, RESTAURANT_INFO } from '../data/menuData';

export default function CheckoutPage() {
  const { items, subtotal, deliveryFee, discount, total, appliedCoupon, clearCart } = useCart();
  const { showToast } = useToast();

  // Unique key per checkout screen prevents duplicate orders on double-click
  const idempotencyKey = useMemo(() => `bf-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`, []);

  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerEmail: '',
    street: '',
    city: 'Lahore',
    landmark: '',
    instructions: '',
    paymentMethod: 'COD',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  if (confirmedOrder) {
    const waOrder = {
      id: confirmedOrder.orderNumber,
      customer: {
        name: confirmedOrder.customerName,
        phone: confirmedOrder.customerPhone,
        address: confirmedOrder.deliveryAddress?.street,
        city: confirmedOrder.deliveryAddress?.city,
      },
      items: confirmedOrder.items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.unitPrice,
      })),
      total: confirmedOrder.grandTotal,
      paymentMethod: confirmedOrder.paymentMethod,
    };

    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold text-ink-900">Order Received!</h1>
        <p className="mt-2 text-sm text-ink-500">
          Order Number: <strong className="text-ink-900">{confirmedOrder.orderNumber}</strong>
        </p>
        <p className="mt-1 text-sm font-semibold text-brand-700">
          Total Bill (Verified by Server): {formatPKR(confirmedOrder.grandTotal)} · Payment: {confirmedOrder.paymentStatus}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={buildCustomerToRestaurantWhatsApp(waOrder, RESTAURANT_INFO.phone)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" />
            Send Order on WhatsApp
          </a>
          <Link to="/menu" className="btn-secondary">Back to Menu</Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">Your cart is empty</h1>
        <Link to="/menu" className="btn-primary mt-6">Browse Menu</Link>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.customerPhone.trim() || !form.street.trim()) {
      setError('Full name, mobile number, and delivery address are required.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const payload = {
        idempotencyKey,
        customerName: form.customerName.trim(),
        customerPhone: form.customerPhone.trim(),
        customerEmail: form.customerEmail.trim(),
        couponCode: appliedCoupon?.code || undefined,
        paymentMethod: form.paymentMethod,
        deliveryAddress: {
          street: form.street.trim(),
          city: form.city.trim(),
          landmark: form.landmark.trim(),
          instructions: form.instructions.trim(),
        },
        items: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
          sizeName: i.size?.name || undefined,
          addOnNames: (i.addOns || []).map((a) => a.name),
        })),
      };

      const res = await placeOrderApi(payload);
      setConfirmedOrder(res.data);
      clearCart();
      showToast(`Order ${res.data.orderNumber} placed!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-ink-900">Guest Checkout</h1>
      <p className="mt-1 text-sm text-ink-500">No login required. Your final bill is verified securely on our server.</p>

      <form onSubmit={handleSubmit} className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm lg:col-span-7">
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-brand-700">{error}</p>}

          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={form.customerName}
              onChange={(e) => setForm({ ...form, customerName: e.target.value })}
              placeholder="Full Name *"
              className="input-field"
            />
            <input
              type="tel"
              required
              value={form.customerPhone}
              onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
              placeholder="Mobile Number (03XX-XXXXXXX) *"
              className="input-field"
            />
          </div>

          <input
            type="email"
            value={form.customerEmail}
            onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
            placeholder="Email (optional)"
            className="input-field"
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <input
              type="text"
              required
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              placeholder="Complete Delivery Address *"
              className="input-field sm:col-span-2"
            />
            <input
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="City *"
              className="input-field"
            />
          </div>

          <input
            type="text"
            value={form.landmark}
            onChange={(e) => setForm({ ...form, landmark: e.target.value })}
            placeholder="Nearby Landmark (optional)"
            className="input-field"
          />

          <textarea
            rows={2}
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            placeholder="Special delivery instructions..."
            className="input-field resize-none"
          />

          <div>
            <h3 className="mb-2 text-xs font-bold uppercase text-ink-700">Payment Method</h3>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: 'COD', label: 'Cash on Delivery' },
                { id: 'CARD', label: 'Card on Delivery' },
                { id: 'ONLINE', label: 'Online Transfer (Pending)' },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-3 text-xs font-semibold ${
                    form.paymentMethod === m.id ? 'border-brand-700 bg-brand-50 text-brand-700' : 'border-cream-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={m.id}
                    checked={form.paymentMethod === m.id}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    className="accent-brand-700"
                  />
                  {m.label}
                </label>
              ))}
            </div>
            {form.paymentMethod === 'ONLINE' && (
              <p className="mt-2 text-xs text-amber-800">
                Online orders stay <strong>Pending</strong> until our team verifies your transfer.
              </p>
            )}
          </div>
        </div>

        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-ink-900">Order Summary</h2>
            <ul className="mt-4 divide-y divide-cream-100 text-sm">
              {items.map((item) => (
                <li key={item.cartKey} className="flex justify-between py-2.5">
                  <div>
                    <p className="font-semibold text-ink-900">{item.quantity}x {item.name}</p>
                    {item.size?.name && <p className="text-xs text-ink-500">{item.size.name}</p>}
                  </div>
                  <span className="font-bold">{formatPKR(item.unitPrice * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2 border-t border-cream-200 pt-4 text-sm">
              <div className="flex justify-between"><dt className="text-ink-500">Subtotal</dt><dd className="font-semibold">{formatPKR(subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-500">Delivery</dt><dd className="font-semibold">{deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}</dd></div>
              {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Discount</dt><dd className="font-semibold">-{formatPKR(discount)}</dd></div>}
              <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-extrabold"><dt>Total</dt><dd className="text-brand-700">{formatPKR(total)}</dd></div>
            </dl>

            <button type="submit" disabled={submitting} className="btn-primary mt-6 w-full py-3.5">
              <Lock className="h-4 w-4" />
              {submitting ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </aside>
      </form>
    </div>
  );
}