import { useState } from 'react';
import { Save, Upload } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { useToast } from '../../context/ToastContext';

export default function SettingsPage() {
  const { settings, updateSettings } = useAdminData();
  const { showToast } = useToast();
  const [form, setForm] = useState(settings);

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, logo: reader.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    updateSettings(form);
    showToast('Website settings saved');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Website Settings</h1>
        <p className="mt-1 text-sm text-slate-500">Update restaurant branding, contact details, hours, and delivery fees.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-4">
          {form.logo ? (
            <img src={form.logo} alt="Logo preview" className="h-16 w-16 rounded-xl object-cover border border-slate-200" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-slate-100 text-xs font-bold text-slate-500">
              Logo
            </div>
          )}
          <label className="btn-secondary cursor-pointer py-2 text-xs">
            <Upload className="h-4 w-4" /> Upload Logo
            <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Restaurant Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-600">Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="input-field"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Mon – Thu Hours</label>
            <input
              type="text"
              value={form.monThuHours}
              onChange={(e) => setForm({ ...form, monThuHours: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Fri – Sun Hours</label>
            <input
              type="text"
              value={form.friSunHours}
              onChange={(e) => setForm({ ...form, friSunHours: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Delivery Charges (PKR)</label>
            <input
              type="number"
              value={form.deliveryFee}
              onChange={(e) => setForm({ ...form, deliveryFee: e.target.value })}
              className="input-field"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-600">Free Delivery Above (PKR)</label>
            <input
              type="number"
              value={form.freeDeliveryAbove}
              onChange={(e) => setForm({ ...form, freeDeliveryAbove: e.target.value })}
              className="input-field"
            />
          </div>
        </div>

        <button type="submit" className="btn-primary">
          <Save className="h-4 w-4" /> Save Settings
        </button>
      </form>
    </div>
  );
}