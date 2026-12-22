import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { useToast } from '../../context/ToastContext';

export default function PromotionsPage() {
  const { coupons, banners, addCoupon, toggleCoupon, deleteCoupon, addBanner, toggleBanner, deleteBanner } =
    useAdminData();
  const { showToast } = useToast();
  const [couponForm, setCouponForm] = useState({ code: '', discountPercent: 10, minOrder: 0 });
  const [bannerForm, setBannerForm] = useState({ title: '', subtitle: '' });

  const submitCoupon = (e) => {
    e.preventDefault();
    if (!couponForm.code.trim()) return;
    addCoupon(couponForm);
    setCouponForm({ code: '', discountPercent: 10, minOrder: 0 });
    showToast('Coupon created');
  };

  const submitBanner = (e) => {
    e.preventDefault();
    if (!bannerForm.title.trim()) return;
    addBanner(bannerForm);
    setBannerForm({ title: '', subtitle: '' });
    showToast('Banner added');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Promotions</h1>
        <p className="mt-1 text-sm text-slate-500">Manage discount coupons and promotional banners.</p>
      </div>

      {/* Coupons */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Discount Coupons</h2>
        <form onSubmit={submitCoupon} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-4">
          <input
            type="text"
            required
            value={couponForm.code}
            onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })}
            placeholder="Code (e.g. SAVE20)"
            className="input-field uppercase"
          />
          <input
            type="number"
            min="1"
            max="90"
            value={couponForm.discountPercent}
            onChange={(e) => setCouponForm({ ...couponForm, discountPercent: e.target.value })}
            placeholder="Discount %"
            className="input-field"
          />
          <input
            type="number"
            min="0"
            value={couponForm.minOrder}
            onChange={(e) => setCouponForm({ ...couponForm, minOrder: e.target.value })}
            placeholder="Min Order (PKR)"
            className="input-field"
          />
          <button type="submit" className="btn-primary"><Plus className="h-4 w-4" /> Add Coupon</button>
        </form>

        <div className="grid gap-3 sm:grid-cols-2">
          {coupons.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-extrabold tracking-wide text-slate-900">{c.code}</p>
                <p className="text-xs text-slate-500">{c.discountPercent}% OFF · Min Rs. {c.minOrder}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleCoupon(c.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    c.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {c.active ? 'Active' : 'Paused'}
                </button>
                <button type="button" onClick={() => deleteCoupon(c.id)} className="p-1.5 text-slate-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Banners */}
      <section className="space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Promotional Banners</h2>
        <form onSubmit={submitBanner} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-3">
          <input
            type="text"
            required
            value={bannerForm.title}
            onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
            placeholder="Banner Headline"
            className="input-field"
          />
          <input
            type="text"
            value={bannerForm.subtitle}
            onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
            placeholder="Subtitle"
            className="input-field"
          />
          <button type="submit" className="btn-primary"><Plus className="h-4 w-4" /> Add Banner</button>
        </form>

        <div className="space-y-3">
          {banners.map((b) => (
            <div key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <div>
                <p className="font-bold text-slate-900">{b.title}</p>
                <p className="text-xs text-slate-500">{b.subtitle}</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBanner(b.id)}
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    b.active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {b.active ? 'Active' : 'Hidden'}
                </button>
                <button type="button" onClick={() => deleteBanner(b.id)} className="p-1.5 text-slate-500 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}