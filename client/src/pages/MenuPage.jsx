import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { CATEGORIES, MENU_ITEMS } from '../data/menuData';

export default function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = searchParams.get('category') || 'all';
  const [activeCategory, setActiveCategory] = useState(initialCat);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [onlyDeals, setOnlyDeals] = useState(false);
  const [maxPrice, setMaxPrice] = useState(5000);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const paramCat = searchParams.get('category') || 'all';
    setActiveCategory(paramCat);
    if (searchParams.get('focus') === 'search') {
      searchInputRef.current?.focus();
    }
  }, [searchParams]);

  const handleCategoryChange = (catId) => {
    setActiveCategory(catId);
    if (catId === 'all') searchParams.delete('category');
    else searchParams.set('category', catId);
    setSearchParams(searchParams, { replace: true });
  };

  const filteredItems = useMemo(() => {
    let list = [...MENU_ITEMS];

    if (activeCategory !== 'all') {
      list = list.filter((i) => i.category === activeCategory);
    }
    if (onlyDeals) {
      list = list.filter((i) => i.isDeal || i.originalPrice);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.shortDesc.toLowerCase().includes(q) ||
          i.category.toLowerCase().includes(q)
      );
    }
    list = list.filter((i) => i.price <= maxPrice);

    if (sortBy === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sortBy === 'rating') list.sort((a, b) => b.rating - a.rating);

    return list;
  }, [activeCategory, searchQuery, sortBy, onlyDeals, maxPrice]);

  const clearFilters = () => {
    setSearchQuery('');
    setSortBy('featured');
    setOnlyDeals(false);
    setMaxPrice(5000);
    handleCategoryChange('all');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
          Crafted Fresh Daily
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
          Our Menu
        </h1>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => handleCategoryChange(cat.id)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeCategory === cat.id
                ? 'bg-brand-700 text-white shadow-soft'
                : 'border border-cream-200 bg-white text-ink-800 hover:border-brand-700 hover:text-brand-700'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Search & Filters Bar */}
      <div className="mt-5 grid gap-4 rounded-2xl border border-cream-200 bg-white p-4 shadow-sm lg:grid-cols-12 lg:items-center">
        <div className="relative lg:col-span-5">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search burgers, pizza, wings, wraps..."
            className="input-field pl-10 pr-9"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-900"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-7 lg:justify-end">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-cream-200 px-3.5 py-2.5 text-xs font-semibold text-ink-800">
            <input
              type="checkbox"
              checked={onlyDeals}
              onChange={(e) => setOnlyDeals(e.target.checked)}
              className="accent-brand-700"
            />
            Discounted Only
          </label>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink-700">
            <SlidersHorizontal className="h-4 w-4 text-brand-700" />
            <span>Max: Rs. {maxPrice}</span>
            <input
              type="range"
              min="300"
              max="5000"
              step="100"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-24 accent-brand-700"
            />
          </label>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-cream-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink-800 focus:border-brand-700 focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="rating">Top Rated</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="mt-6 flex items-center justify-between text-sm text-ink-500">
        <span>Showing <strong className="text-ink-900">{filteredItems.length}</strong> items</span>
        {(activeCategory !== 'all' || searchQuery || onlyDeals || maxPrice < 5000) && (
          <button
            type="button"
            onClick={clearFilters}
            className="font-semibold text-brand-700 hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {filteredItems.length > 0 ? (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-cream-200 bg-white px-6 py-16 text-center">
          <p className="text-lg font-bold text-ink-900">No items match your filters</p>
          <p className="mt-1 text-sm text-ink-500">Try clearing your search or selecting another category.</p>
          <button type="button" onClick={clearFilters} className="btn-primary mt-5">
            Show Full Menu
          </button>
        </div>
      )}
    </div>
  );
}