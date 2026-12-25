import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Clock, ShieldCheck, Truck, Star, Tag } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { fetchCategories, fetchProducts } from '../services/catalogService';
import { TESTIMONIALS, RESTAURANT_INFO } from '../data/menuData';

const extractArray = (res, key) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.[key])) return res[key];
  if (Array.isArray(res?.data?.[key])) return res.data[key];
  if (Array.isArray(res?.data)) return res.data;
  return [];
};

const normalizeProduct = (p) => {
  const categoryName =
    typeof p.category === 'object' && p.category?.name
      ? p.category.name
      : p.categoryName || 'Menu';
  const categorySlug =
    typeof p.category === 'object' && p.category?.slug
      ? p.category.slug
      : '';

  const regularPrice = Number(p.regularPrice ?? p.price ?? 0);
  const discountPrice =
    p.discountPrice !== null && p.discountPrice !== undefined && Number(p.discountPrice) > 0
      ? Number(p.discountPrice)
      : undefined;
  const effectivePrice =
    discountPrice && discountPrice < regularPrice ? discountPrice : regularPrice;

  return {
    ...p,
    id: p._id || p.id,
    _id: p._id || p.id,
    name: p.name,
    description: p.description || '',
    price: effectivePrice,
    regularPrice,
    discountPrice,
    category: categoryName,
    categorySlug,
    image:
      p.images?.[0]?.url ||
      p.image ||
      `https://placehold.co/600x400/991b1b/ffffff?text=${encodeURIComponent(p.name)}`,
    images: p.images || [],
    rating: Number(p.rating || 4.8),
    isAvailable: p.available !== false && p.isAvailable !== false,
    isFeatured: Boolean(p.featured || p.isFeatured),
    isDeal: Boolean(p.isDeal) || /deal|combo/i.test(categoryName),
    sizes: p.sizes || [],
    addOns: p.addOns || [],
  };
};

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      setError('');
      try {
        const [catRes, prodRes] = await Promise.all([
          fetchCategories(),
          fetchProducts({ limit: 50 }),
        ]);

        if (!active) return;

        const rawCats = extractArray(catRes, 'categories');
        const rawProds = extractArray(prodRes, 'products');

        setCategories(rawCats.filter((c) => c.isActive !== false));
        setProducts(
          rawProds
            .map(normalizeProduct)
            .filter((p) => p.isAvailable && p.id)
        );
      } catch (err) {
        if (!active) return;
        setError(err?.response?.data?.message || 'Unable to load live menu right now.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const featuredProducts = products.filter((p) => p.isFeatured);
  const bestSellers = (featuredProducts.length > 0 ? featuredProducts : products).slice(0, 4);
  const dealProducts = products.filter((p) => p.isDeal).slice(0, 4);
  const allMenuPreview = products.slice(0, 8);

  return (
    <div className="bg-cream-50 text-ink-950">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        {/* Background Image */}
        <img
          src="/hero-bg.jpg"
          alt="Butt Foodies Feast"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Dark Gradient Overlay so text stays crisp */}
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950/95 via-ink-950/75 to-ink-950/20" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:flex lg:items-center lg:justify-between lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-700/25 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-300 ring-1 ring-brand-700/50 backdrop-blur-sm">
              <Flame className="h-3.5 w-3.5" />
              Freshly Prepared Daily
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Crave-Worthy Taste at <span className="text-brand-500">Butt Foodies</span>
            </h1>
            <p className="mt-5 text-base text-gray-200 sm:text-lg">
              {RESTAURANT_INFO?.tagline ||
                'Juicy burgers, loaded pizzas, crispy broast, and sizzling deals delivered hot to your doorstep.'}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/menu"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-800"
              >
                Explore Full Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-black/30 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                View Cart
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="border-b border-gray-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Fast Delivery</p>
              <p className="text-xs text-gray-500">Hot food in 30–40 minutes</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">100% Fresh & Halal</p>
              <p className="text-xs text-gray-500">Quality ingredients every order</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Live Order Tracking</p>
              <p className="text-xs text-gray-500">WhatsApp & Email updates</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Browse by Category</h2>
            <Link
              to="/menu"
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
            >
              See all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {categories.map((cat) => (
              <Link
                key={cat._id || cat.name}
                to={`/menu?category=${encodeURIComponent(cat.slug || cat.name)}`}
                className="rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm transition hover:border-brand-700 hover:bg-brand-50 hover:text-brand-700"
              >
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Error Banner */}
      {error && (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading ? (
        <section className="mx-auto max-w-7xl px-4 py-14 text-center text-sm text-gray-500 sm:px-6 lg:px-8">
          Loading live menu from database...
        </section>
      ) : products.length === 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-14 text-center sm:px-6 lg:px-8">
          <p className="text-gray-600">No products available yet. Add products from the Admin Panel.</p>
        </section>
      ) : (
        <>
          {/* Featured / Best Sellers */}
          <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-brand-700" />
                <h2 className="text-2xl font-bold text-gray-900">Popular Picks</h2>
              </div>
              <Link
                to="/menu"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                View Menu <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {bestSellers.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>

          {/* Deals & Combos */}
          {dealProducts.length > 0 && (
            <section className="bg-white py-12">
              <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Tag className="h-5 w-5 text-brand-700" />
                    <h2 className="text-2xl font-bold text-gray-900">Deals & Combos</h2>
                  </div>
                  <Link
                    to="/menu"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
                  >
                    More Deals <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                  {dealProducts.map((deal) => (
                    <ProductCard key={deal.id} product={deal} />
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Full Menu Preview */}
          <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Our Menu</h2>
              <Link
                to="/menu"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
              >
                Browse All ({products.length}) <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {allMenuPreview.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        </>
      )}

      {/* Testimonials */}
      {Array.isArray(TESTIMONIALS) && TESTIMONIALS.length > 0 && (
        <section className="border-t border-gray-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-6 text-center text-2xl font-bold text-gray-900">
              What Our Customers Say
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t, idx) => (
                <div key={t.id || idx} className="rounded-xl border border-gray-200 bg-cream-50 p-5">
                  <div className="mb-2 flex items-center gap-1 text-amber-500">
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                    <Star className="h-4 w-4 fill-current" />
                  </div>
                  <p className="text-sm text-gray-700">"{t.comment || t.text}"</p>
                  <p className="mt-3 text-xs font-semibold text-gray-900">{t.name}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}