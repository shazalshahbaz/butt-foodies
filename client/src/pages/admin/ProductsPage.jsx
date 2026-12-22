import { useEffect, useState } from 'react';
import {
  Plus,
  Edit3,
  Trash2,
  X,
  Upload,
  Star,
  Search,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import {
  fetchCategories,
  fetchProducts,
  createProductApi,
  updateProductApi,
  deleteProductApi,
  uploadImagesApi,
  deleteImageApi,
} from '../../services/catalogService';
import { useToast } from '../../context/ToastContext';
import { formatPKR } from '../../data/menuData';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_MB = 5;

const EMPTY_FORM = {
  name: '',
  description: '',
  category: '',
  images: [], // [{ url, publicId }]
  regularPrice: '',
  discountPrice: '',
  ingredientsText: '',
  sizes: [{ name: 'Regular', price: 0 }],
  addOns: [{ name: 'Extra Cheese', price: 120 }, { name: 'Garlic Sauce', price: 80 }],
  preparationTime: '15–20 min',
  available: true,
  featured: false,
};

export default function ProductsPage() {
  const { showToast } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('');

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setApiError('');
    try {
      const [catRes, prodRes] = await Promise.all([
        fetchCategories(),
        fetchProducts({
          ...(search && { search }),
          ...(categoryFilter && { category: categoryFilter }),
          ...(sortBy && { sort: sortBy }),
        }),
      ]);
      setCategories(catRes.data || []);
      setProducts(prodRes.data || []);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [categoryFilter, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadData();
  };

  const openAdd = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, category: categories[0]?._id || '' });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditingId(p._id);
    setForm({
      name: p.name || '',
      description: p.description || '',
      category: p.category?._id || p.category || '',
      images: (p.images || []).map((img) =>
        typeof img === 'string' ? { url: img, publicId: '' } : img
      ),
      regularPrice: p.regularPrice ?? '',
      discountPrice: p.discountPrice ?? '',
      ingredientsText: (p.ingredients || []).join(', '),
      sizes: p.sizes?.length ? p.sizes : [],
      addOns: p.addOns?.length ? p.addOns : [],
      preparationTime: p.preparationTime || '15–20 min',
      available: p.available ?? true,
      featured: p.featured ?? false,
    });
    setModalOpen(true);
  };

  const handleImageSelect = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const invalid = files.find(
      (f) => !ALLOWED_TYPES.includes(f.type) || f.size > MAX_MB * 1024 * 1024
    );
    if (invalid) {
      showToast(`Only JPG/PNG/WEBP images under ${MAX_MB}MB allowed.`, 'error');
      return;
    }

    setUploading(true);
    try {
      const res = await uploadImagesApi(files);
      setForm((prev) => ({ ...prev, images: [...prev.images, ...(res.data || [])] }));
      showToast(`${res.data.length} image(s) uploaded to Cloudinary`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = async (img, idx) => {
    if (img.publicId) {
      try {
        await deleteImageApi(img.publicId);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== idx) }));
  };

  const updateRow = (key, idx, field, value) => {
    setForm((prev) => ({
      ...prev,
      [key]: prev[key].map((row, i) => (i === idx ? { ...row, [field]: value } : row)),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category || !form.regularPrice) {
      showToast('Name, category, and regular price are required.', 'error');
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category,
      images: form.images,
      regularPrice: Number(form.regularPrice),
      discountPrice: form.discountPrice === '' ? null : Number(form.discountPrice),
      ingredients: form.ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      sizes: form.sizes
        .filter((s) => s.name.trim())
        .map((s) => ({ name: s.name.trim(), price: Number(s.price) || 0 })),
      addOns: form.addOns
        .filter((a) => a.name.trim())
        .map((a) => ({ name: a.name.trim(), price: Number(a.price) || 0 })),
      preparationTime: form.preparationTime.trim() || '15–20 min',
      available: form.available,
      featured: form.featured,
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateProductApi(editingId, payload);
        showToast('Product updated in MongoDB');
      } else {
        await createProductApi(payload);
        showToast('Product added to MongoDB');
      }
      setModalOpen(false);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleQuickField = async (product, field) => {
    try {
      await updateProductApi(product._id, { [field]: !product[field] });
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteProductApi(confirmDelete._id);
      showToast('Product deleted');
      setConfirmDelete(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Product Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Connected live to MongoDB &amp; Cloudinary. Changes appear on the customer menu automatically.
          </p>
        </div>
        <button type="button" onClick={openAdd} className="btn-primary">
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      {apiError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-brand-700">
          {apiError}
        </div>
      )}

      {/* Search / Category / Sort */}
      <form onSubmit={handleSearchSubmit} className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product name..."
            className="input-field pl-9"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="input-field"
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="input-field">
          <option value="">Sort: Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </form>

      {/* Products Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Price (PKR)</th>
                <th className="px-5 py-3">Availability</th>
                <th className="px-5 py-3">Featured</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    Loading products from MongoDB...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No products found. Click &ldquo;Add Product&rdquo; to create your first menu item.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const thumb = p.images?.[0]?.url || p.images?.[0] || 'https://placehold.co/80x80?text=Food';
                  return (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <img src={thumb} alt={p.name} className="h-11 w-11 rounded-lg object-cover bg-slate-100" />
                          <div>
                            <p className="font-bold text-slate-900">{p.name}</p>
                            <p className="text-xs text-slate-500">{p.preparationTime} · {(p.images || []).length} img</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-700">{p.category?.name || '-'}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-bold text-slate-900">
                          {formatPKR(p.discountPrice ?? p.regularPrice)}
                        </span>
                        {p.discountPrice !== null && p.discountPrice < p.regularPrice && (
                          <span className="ml-2 text-xs text-slate-400 line-through">
                            {formatPKR(p.regularPrice)}
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5">
                        <button
                          type="button"
                          onClick={() => toggleQuickField(p, 'available')}
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            p.available ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {p.available ? 'Available' : 'Out of Stock'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5">
                        <button type="button" onClick={() => toggleQuickField(p, 'featured')}>
                          <Star className={`h-4 w-4 ${p.featured ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(p)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-brand-700 hover:text-brand-700"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(p)}
                            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:border-red-300 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                {editingId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)}><X className="h-5 w-5 text-slate-500" /></button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Product Name *"
                  className="input-field"
                />
                <select
                  required
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="input-field"
                >
                  <option value="">Select Category *</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <textarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Product description"
                className="input-field resize-none"
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <input
                  type="number"
                  required
                  min="0"
                  value={form.regularPrice}
                  onChange={(e) => setForm({ ...form, regularPrice: e.target.value })}
                  placeholder="Regular Price (PKR) *"
                  className="input-field"
                />
                <input
                  type="number"
                  min="0"
                  value={form.discountPrice}
                  onChange={(e) => setForm({ ...form, discountPrice: e.target.value })}
                  placeholder="Discount Price (optional)"
                  className="input-field"
                />
                <input
                  type="text"
                  value={form.preparationTime}
                  onChange={(e) => setForm({ ...form, preparationTime: e.target.value })}
                  placeholder="Prep time (e.g. 15–20 min)"
                  className="input-field"
                />
              </div>

              <input
                type="text"
                value={form.ingredientsText}
                onChange={(e) => setForm({ ...form, ingredientsText: e.target.value })}
                placeholder="Ingredients (comma separated: Beef patty, Cheddar, Lettuce...)"
                className="input-field"
              />

              {/* Cloudinary Multi-Image Upload */}
              <div>
                <label className="mb-2 block text-xs font-bold uppercase text-slate-600">
                  Product Images (Cloudinary · JPG/PNG/WEBP · Max 5MB)
                </label>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-xs font-semibold text-slate-600 hover:border-brand-700 hover:text-brand-700">
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {uploading ? 'Uploading to Cloudinary...' : 'Upload Product Images'}
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageSelect}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
                {form.images.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {form.images.map((img, idx) => (
                      <div key={idx} className="relative h-16 w-16 overflow-hidden rounded-lg border border-slate-200">
                        <img src={img.url} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img, idx)}
                          className="absolute right-0.5 top-0.5 rounded-full bg-black/75 p-0.5 text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-600">Sizes</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, sizes: [...p.sizes, { name: '', price: 0 }] }))}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    + Add Size
                  </button>
                </div>
                <div className="space-y-2">
                  {form.sizes.map((s, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={s.name}
                        onChange={(e) => updateRow('sizes', idx, 'name', e.target.value)}
                        placeholder="Size name"
                        className="input-field py-2"
                      />
                      <input
                        type="number"
                        value={s.price}
                        onChange={(e) => updateRow('sizes', idx, 'price', e.target.value)}
                        placeholder="Extra PKR"
                        className="input-field w-32 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, sizes: p.sizes.filter((_, i) => i !== idx) }))}
                        className="px-2 text-slate-400 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add-ons */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase text-slate-600">Add-ons (Cheese / Sauces)</span>
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, addOns: [...p.addOns, { name: '', price: 0 }] }))}
                    className="text-xs font-bold text-brand-700 hover:underline"
                  >
                    + Add Add-on
                  </button>
                </div>
                <div className="space-y-2">
                  {form.addOns.map((a, idx) => (
                    <div key={idx} className="flex gap-2">
                      <input
                        type="text"
                        value={a.name}
                        onChange={(e) => updateRow('addOns', idx, 'name', e.target.value)}
                        placeholder="Add-on name"
                        className="input-field py-2"
                      />
                      <input
                        type="number"
                        value={a.price}
                        onChange={(e) => updateRow('addOns', idx, 'price', e.target.value)}
                        placeholder="PKR"
                        className="input-field w-32 py-2"
                      />
                      <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, addOns: p.addOns.filter((_, i) => i !== idx) }))}
                        className="px-2 text-slate-400 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-6 text-sm font-medium text-slate-700">
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(e) => setForm({ ...form, available: e.target.checked })}
                    className="accent-brand-700"
                  />
                  Available
                </label>
                <label className="inline-flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-brand-700"
                  />
                  Featured Product
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={saving || uploading} className="btn-primary">
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <AlertTriangle className="mx-auto h-10 w-10 text-red-600" />
            <h3 className="mt-3 text-lg font-extrabold text-slate-900">Delete Product?</h3>
            <p className="mt-1 text-sm text-slate-500">
              Remove <strong>{confirmDelete.name}</strong> permanently from your menu?
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <button type="button" onClick={() => setConfirmDelete(null)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={handleConfirmDelete} className="btn-primary bg-red-700 hover:bg-red-800">
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}