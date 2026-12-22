import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { validateCouponApi } from '../services/orderService';
import { formatPKR, RESTAURANT_INFO } from '../data/menuData';

export default function CartPage() {
  const {
    items,
    subtotal,
    deliveryFee,
    discount,
    total,
    appliedCoupon,
    setAppliedCoupon,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState(appliedCoupon?.code || '');
  const [checking, setChecking] = useState(false);

  const applyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setChecking(true);
    try {
      const res = await validateCouponApi(couponInput.trim(), subtotal);
      setAppliedCoupon(res.data);
      showToast(`Coupon ${res.data.code} applied (-${formatPKR(res.data.discount)})`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err.message, 'error');
    } finally {
      setChecking(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
          <ShoppingBag className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-2xl font-extrabold text-ink-900">Your cart is empty</h1>
        <Link to="/menu" className="btn-primary mt-6">Explore Menu</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-ink-900">Your Cart</h1>
        <button type="button" onClick={clearCart} className="text-xs font-semibold text-brand-700 hover:underline">
          Clear Cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div key={item.cartKey} className="flex flex-col gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
              <img src={item.image} alt={item.name} className="h-24 w-full rounded-xl object-cover sm:w-28" />
              <div className="flex-1">
                <Link to={`/menu/${item.slug}`} className="text-base font-bold text-ink-900 hover:text-brand-700">
                  {item.name}
                </Link>
                {item.size?.name && (
                  <p className="text-xs text-ink-500">Size: {item.size.name}</p>
                )}
                {item.addOns?.length > 0 && (
                  <p className="text-xs text-ink-500">
                    Add-ons: {item.addOns.map((a) => a.name).join(', ')}
                  </p>
                )}
                <p className="mt-1 text-sm font-extrabold text-brand-700">{formatPKR(item.unitPrice)}</p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-cream-200">
                  <button type="button" onClick={() => updateQuantity(item.cartKey, item.quantity - 1)} className="px-3 py-2 hover:text-brand-700">
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[30px] text-center text-sm font-bold">{item.quantity}</span>
                  <button type="button" onClick={() => updateQuantity(item.cartKey, item.quantity + 1)} className="px-3 py-2 hover:text-brand-700">
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <span className="min-w-[85px] text-right text-sm font-extrabold text-ink-900">
                  {formatPKR(item.unitPrice * item.quantity)}
                </span>
                <button type="button" onClick={() => removeItem(item.cartKey)} className="text-ink-500 hover:text-brand-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-extrabold text-ink-900">Order Summary</h2>

            <form onSubmit={applyCoupon} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter coupon code"
                  className="input-field py-2.5 pl-9 text-xs uppercase"
                />
              </div>
              <button type="submit" disabled={checking} className="btn-dark px-4 py-2.5 text-xs">
                {checking ? '...' : 'Apply'}
              </button>
            </form>

            <dl className="mt-5 space-y-3 border-t border-cream-100 pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Subtotal</dt>
                <dd className="font-semibold">{formatPKR(subtotal)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">
                  Delivery {subtotal >= RESTAURANT_INFO.freeDeliveryAbove && '(Free)'}
                </dt>
                <dd className="font-semibold">{deliveryFee === 0 ? 'Free' : formatPKR(deliveryFee)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <dt>Discount ({appliedCoupon?.code})</dt>
                  <dd className="font-semibold">-{formatPKR(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between border-t border-cream-200 pt-3 text-base font-extrabold">
                <dt>Total</dt>
                <dd>{formatPKR(total)}</dd>
              </div>
            </dl>

            <Link to="/checkout" className="btn-primary mt-6 w-full py-3.5">
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}