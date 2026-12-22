import { Link } from 'react-router-dom';
import { Flame, Phone, Mail, MapPin, Globe, Share2, MessageCircle } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';

export default function Footer() {
  return (
    <footer className="bg-ink-950 text-cream-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white">
              <Flame className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold tracking-tight text-white">
              Butt <span className="text-brand-600">Foodies</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-cream-200/75">
            {RESTAURANT_INFO.tagline}
          </p>
          <div className="mt-5 flex items-center gap-3">
            {[Globe, Share2, MessageCircle].map((Icon, idx) => (
              <a
                key={idx}
                href="#contact"
                aria-label="Social link"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink-800 text-cream-100 transition hover:bg-brand-700"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
            <li><Link to="/menu" className="hover:text-white">Full Menu</Link></li>
            <li><Link to="/menu?category=deals" className="hover:text-white">Special Deals</Link></li>
            <li><Link to="/orders" className="hover:text-white">My Orders</Link></li>
            <li><Link to="/track" className="hover:text-white">Track Order</Link></li>
            <li><Link to="/about" className="hover:text-white">About &amp; Contact</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Opening Hours</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-cream-200/75">
            {RESTAURANT_INFO.hours.map((h) => (
              <li key={h.day} className="flex flex-col">
                <span className="font-semibold text-white">{h.day}</span>
                <span>{h.time}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-cream-200/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
              <span>{RESTAURANT_INFO.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-brand-600" />
              <span>{RESTAURANT_INFO.phone}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-brand-600" />
              <span>{RESTAURANT_INFO.email}</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-cream-200/60 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} Butt Foodies. All rights reserved.</p>
          <p>Frontend demo menu data active until Phase 3 backend integration.</p>
        </div>
      </div>
    </footer>
  );
}