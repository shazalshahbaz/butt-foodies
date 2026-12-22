import { useState } from 'react';
import { Plus, Edit3, Trash2 } from 'lucide-react';
import { useAdminData } from '../../context/AdminDataContext';
import { useToast } from '../../context/ToastContext';

export default function CategoriesPage() {
  const { categories, addCategory, updateCategory, deleteCategory } = useAdminData();
  const { showToast } = useToast();
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', image: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingId) {
      updateCategory(editingId, form);
      showToast('Category updated');
    } else {
      addCategory(form);
      showToast('Category created');
    }
    setEditingId(null);
    setForm({ name: '', description: '', image: '' });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900">Category Management</h1>
        <p className="mt-1 text-sm text-slate-500">Create, edit, and organize menu categories.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4">
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="Category Name"
          className="input-field"
        />
        <input
          type="text"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          placeholder="Short description"
          className="input-field"
        />
        <input
          type="url"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          placeholder="Image URL (optional)"
          className="input-field"
        />
        <button type="submit" className="btn-primary">
          <Plus className="h-4 w-4" />
          {editingId ? 'Update' : 'Add Category'}
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {cat.image && (
              <img src={cat.image} alt={cat.name} className="h-36 w-full object-cover" />
            )}
            <div className="flex flex-1 flex-col p-4">
              <h3 className="text-base font-bold text-slate-900">{cat.name}</h3>
              <p className="mt-1 text-xs text-slate-500">{cat.description || 'No description'}</p>
              <div className="mt-auto flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(cat.id);
                    setForm({ name: cat.name, description: cat.description || '', image: cat.image || '' });
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-brand-700"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCategory(cat.id);
                    showToast('Category deleted');
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}