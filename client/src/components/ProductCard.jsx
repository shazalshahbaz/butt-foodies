import { Link } from 'react-router-dom';
import { Star, Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { formatPKR } from '../data/menuData';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { showToast } = useToast();

  const discountPct = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product, 1);
    showToast(`${product.name} added to cart`);
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-cream-200/90 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-card">
      <Link to={`/menu/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-cream-100">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {discountPct > 0 && (
          <span className="absolute left-3 top-3 rounded-lg bg-brand-700 px-2.5 py-1 text-xs font-bold text-white shadow">
            -{discountPct}% OFF
          </span>
        )}
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-ink-950/80 px-2 py-1 text-xs font-semibold text-white backdrop-blur-sm">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {product.rating}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/menu/${product.slug}`}>
            <h3 className="text-base font-bold text-ink-900 transition-colors group-hover:text-brand-700">
              {product.name}
            </h3>
          </Link>
        </div>

        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-500 sm:text-sm">
          {product.shortDesc}
        </p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-ink-900 sm:text-lg">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs font-medium text-ink-500 line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-800 active:scale-95"
          >
            <Plus className="h-4 w-4" />
            Add
          </button>
        </div>
      </div>
    </article>
  );
}