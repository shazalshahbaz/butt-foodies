import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Star, Clock, Minus, Plus, ShoppingBag } from 'lucide-react';
import { MENU_ITEMS, formatPKR } from '../data/menuData';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');

  const product = MENU_ITEMS.find((i) => i.slug === slug);

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-ink-900">Item not found</h1>
        <Link to="/menu" className="btn-primary mt-6">Back to Menu</Link>
      </div>
    );
  }

  const related = MENU_ITEMS.filter(
    (i) => i.category === product.category && i.id !== product.id
  ).slice(0, 4);

  const handleAddToCart = () => {
    addItem(product, quantity, notes);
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
          <img
            src={product.image}
            alt={product.name}
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700"
              >
                {tag}
              </span>
            ))}
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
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
            <span className="text-3xl font-extrabold text-brand-700">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-lg font-medium text-ink-500 line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink-700 sm:text-base">
            {product.description}
          </p>

          <div className="mt-6">
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-ink-700">
              Kitchen Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Extra sauce, less spicy, no pickles..."
              className="input-field resize-none"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-xl border border-cream-200 bg-white">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="px-3.5 py-3 text-ink-800 hover:text-brand-700"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[40px] text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="px-3.5 py-3 text-ink-800 hover:text-brand-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button type="button" onClick={handleAddToCart} className="btn-primary flex-1 py-3.5">
              <ShoppingBag className="h-4 w-4" />
              Add to Cart — {formatPKR(product.price * quantity)}
            </button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-ink-900">You May Also Like</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}