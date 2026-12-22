import { Link } from 'react-router-dom';
import { ArrowRight, Flame, Clock, ShieldCheck, Truck, Star, Tag } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { MENU_ITEMS, CATEGORIES, TESTIMONIALS, RESTAURANT_INFO } from '../data/menuData';

export default function HomePage() {
  const popularItems = MENU_ITEMS.filter((i) => i.isPopular).slice(0, 4);
  const bestSellers = MENU_ITEMS.filter((i) => i.isBestSeller).slice(0, 4);
  const specialDeals = MENU_ITEMS.filter((i) => i.isDeal);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/85 to-ink-950/40" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:px-8">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-600/40 bg-brand-700/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-brand-200">
              <Flame className="h-3.5 w-3.5 text-brand-200" />
              Fresh Off The Grill
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Bold Flavors, <span className="text-brand-600">Crafted Hot</span> Every Order.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-cream-200/85 sm:text-lg">
              {RESTAURANT_INFO.tagline} From crispy double-seared smash burgers to fiery stone-baked pizzas — delivered straight to your doorstep.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/menu" className="btn-primary px-7 py-3.5 text-base">
                Explore Menu
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/menu?category=deals"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                <Tag className="h-4 w-4" />
                Special Deals
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-medium text-cream-200/80 sm:text-sm">
              <span className="inline-flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-600" /> 25–35 min delivery
              </span>
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-brand-600" /> Free over Rs. 2,000
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-600" /> 100% fresh ingredients
              </span>
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="relative mx-auto max-w-md overflow-hidden rounded-3xl border border-white/15 bg-ink-900/60 p-3 shadow-2xl backdrop-blur-sm">
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80"
                alt="Smoky Double Smash Burger"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
              <div className="flex items-center justify-between px-3 py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-200">
                    Chef&apos;s Signature
                  </p>
                  <p className="text-lg font-bold text-white">Smoky Double Smash</p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-extrabold text-white">Rs. 890</p>
                  <p className="text-xs text-amber-400">★ 4.9 (214)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Promo Banner Strip */}
      <section className="bg-brand-700 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-3 text-center text-xs font-semibold sm:flex-row sm:px-6 sm:text-sm lg:px-8">
          <p>Use demo code <span className="rounded bg-white/20 px-2 py-0.5 font-extrabold tracking-wider">BUTT10</span> at cart for 10% OFF your order.</p>
          <Link to="/menu?category=deals" className="underline underline-offset-4 hover:text-cream-100">
            View Combo Boxes →
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Browse By</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
              Popular Categories
            </h2>
          </div>
          <Link to="/menu" className="text-sm font-semibold text-brand-700 hover:underline">
            View All →
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {CATEGORIES.filter((c) => c.id !== 'all').map((cat) => (
            <Link
              key={cat.id}
              to={`/menu?category=${cat.id}`}
              className="group rounded-2xl border border-cream-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-brand-700 hover:shadow-card"
            >
              <h3 className="text-base font-bold text-ink-900 group-hover:text-brand-700">
                {cat.name}
              </h3>
              <p className="mt-1 text-xs text-ink-500">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular Products */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Fan Favorites</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Popular Right Now
              </h2>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-brand-700 hover:underline">
              Explore Menu →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {popularItems.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Special Deals */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-ink-950 p-6 text-white sm:p-10">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-600">
                Limited Value Combos
              </p>
              <h2 className="mt-1 text-2xl font-extrabold sm:text-3xl">Special Deals &amp; Boxes</h2>
            </div>
            <Link to="/menu?category=deals" className="btn-primary">
              See All Deals
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {specialDeals.map((deal) => (
              <ProductCard key={deal.id} product={deal} />
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Most Ordered</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
                Best Sellers
              </h2>
            </div>
            <Link to="/menu" className="text-sm font-semibold text-brand-700 hover:underline">
              Full Menu →
            </Link>
          </div>
          <div className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">
            Guest Reviews
          </p>
          <h2 className="mt-1 text-2xl font-extrabold text-ink-900 sm:text-3xl">
            Loved Across Town
          </h2>
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="rounded-2xl border border-cream-200 bg-white p-6 shadow-sm">
              <div className="flex gap-1">
                {Array.from({ length: t.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="mt-4 text-sm leading-relaxed text-ink-700">&ldquo;{t.quote}&rdquo;</p>
              <div className="mt-5 border-t border-cream-100 pt-4">
                <p className="text-sm font-bold text-ink-900">{t.name}</p>
                <p className="text-xs text-ink-500">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}