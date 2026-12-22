import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Minus, Plus, ShoppingBag } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { MENU_ITEMS, formatPKR } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const normalizeDbProduct = (p) => ({
  id: p._id,
  slug: p.slug,
  name: p.name,
  description: p.description || '',
  price:
    p.discountPrice !== null && p.discountPrice < p.regularPrice
      ? p.discountPrice
      : p.regularPrice,
  originalPrice:
    p.discountPrice !== null && p.discountPrice < p.regularPrice ? p.regularPrice : null,
  rating: p.averageRating || 4.8,
  reviewsCount: p.reviewsCount || 0,
  prepTime: p.preparationTime || '15–20 min',
  image: p.images?.[0]?.url || p.images?.[0] || 'https://placehold.co/800x600?text=Butt+Foodies',
  ingredients: p.ingredients || [],
  sizes: p.sizes || [],
  addOns: p.addOns || [],
  available: p.available ?? true,
});

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(null);
  const [selectedAddOns, setSelectedAddOns] = useState([]);

  useEffect(() => {
    setLoading(true);
    axiosClient
      .get(`/products/${slug}`)
      .then((res) => {
        const p = normalizeDbProduct(res.data);
        setProduct(p);
        setSelectedSize(p.sizes?.[0] || null);
      })
      .catch(() => {
        const demo = MENU_ITEMS.find((i) => i.slug === slug);
        if (demo) {
          setProduct({ ...demo, sizes: [], addOns: [], ingredients: [], available: true });
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="mx-auto max-w-4xl px-4 py-20 text-center text-ink-500">Loading product...</div>;
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">Item not found</h1>
        <Link to="/menu" className="btn-primary mt-6">Back to Menu</Link>
      </div>
    );
  }

  const toggleAddOn = (addOn) => {
    setSelectedAddOns((prev) =>
      prev.some((a) => a.name === addOn.name)
        ? prev.filter((a) => a.name !== addOn.name)
        : [...prev, addOn]
    );
  };

  const extraSize = Number(selectedSize?.price || 0);
  const extraAddOns = selectedAddOns.reduce((s, a) => s + Number(a.price || 0), 0);
  const unitTotal = Number(product.price) + extraSize + extraAddOns;

  const handleAdd = () => {
    if (!product.available) {
      showToast('This item is currently out of stock.', 'error');
      return;
    }
    addItem(product, quantity, { size: selectedSize, addOns: selectedAddOns });
    showToast(`${quantity}x ${product.name} added to cart`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => navigate(-1)}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-ink-700 hover:text-brand-700"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      <div className="grid gap-10 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-cream-200 bg-white shadow-sm">
          <img src={product.image} alt={product.name} className="aspect-[4/3] w-full object-cover" />
        </div>

        <div className="flex flex-col">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-ink-500">
            <span className="inline-flex items-center gap-1 font-semibold text-ink-900">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              {product.rating} ({product.reviewsCount} reviews)
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-4 w-4 text-brand-700" />
              {product.prepTime}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-brand-700">{formatPKR(product.price)}</span>
            {product.originalPrice && (
              <span className="text-lg font-medium text-ink-500 line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink-700">{product.description}</p>

          {product.ingredients?.length > 0 && (
            <p className="mt-3 text-xs text-ink-500">
              <strong className="text-ink-800">Ingredients:</strong> {product.ingredients.join(', ')}
            </p>
          )}

          {/* Sizes */}
          {product.sizes?.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-700">Choose Size</h3>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize?.name === size.name;
                  return (
                    <button
                      key={size.name}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-brand-700 bg-brand-700 text-white'
                          : 'border-cream-200 bg-white text-ink-800 hover:border-brand-700'
                      }`}
                    >
                      {size.name} {size.price > 0 && `(+${formatPKR(size.price)})`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Add-ons */}
          {product.addOns?.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-ink-700">
                Extra Cheese &amp; Sauces
              </h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {product.addOns.map((addOn) => {
                  const checked = selectedAddOns.some((a) => a.name === addOn.name);
                  return (
                    <label
                      key={addOn.name}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition ${
                        checked ? 'border-brand-700 bg-brand-50 text-brand-700' : 'border-cream-200 bg-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addOn)}
                          className="accent-brand-700"
                        />
                        {addOn.name}
                      </span>
                      <span>+{formatPKR(addOn.price)}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-xl border border-cream-200 bg-white">
              <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3.5 py-3 hover:text-brand-700">
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[38px] text-center text-sm font-bold">{quantity}</span>
              <button type="button" onClick={() => setQuantity((q) => Math.min(50, q + 1))} className="px-3.5 py-3 hover:text-brand-700">
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={!product.available}
              className="btn-primary flex-1 py-3.5"
            >
              <ShoppingBag className="h-4 w-4" />
              {product.available ? `Add to Cart — ${formatPKR(unitTotal * quantity)}` : 'Out of Stock'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}