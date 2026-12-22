import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, Flame, User, LogOut, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/menu', label: 'Menu' },
  { to: '/orders', label: 'My Orders' },
  { to: '/track', label: 'Track Order' },
  { to: '/about', label: 'About' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { itemCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-brand-700' : 'text-ink-800 hover:text-brand-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-cream-200/80 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white shadow-soft transition-transform group-hover:scale-105">
            <Flame className="h-5 w-5" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-ink-900">
              Butt <span className="text-brand-700">Foodies</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-ink-500">
              Premium Fast Food
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/menu?focus=search')}
            aria-label="Search menu"
            className="hidden h-10 w-10 items-center justify-center rounded-xl border border-cream-200 bg-white text-ink-800 transition hover:border-brand-700 hover:text-brand-700 sm:inline-flex"
          >
            <Search className="h-4 w-4" />
          </button>

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                to="/orders"
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-cream-200 bg-white px-3 text-xs font-semibold text-ink-900 hover:border-brand-700"
              >
                <User className="h-4 w-4 text-brand-700" />
                {user.name.split(' ')[0]}
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Logout"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream-200 bg-white text-ink-700 hover:border-red-300 hover:text-brand-700"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="hidden h-10 items-center gap-1.5 rounded-xl border border-cream-200 bg-white px-3.5 text-sm font-semibold text-ink-900 transition hover:border-brand-700 hover:text-brand-700 sm:inline-flex"
            >
              <User className="h-4 w-4" />
              Sign In
            </Link>
          )}

          <Link
            to="/cart"
            className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-ink-900 px-3.5 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">Cart</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">
              {itemCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-cream-200 bg-white text-ink-900 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <nav className="border-t border-cream-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-semibold ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-800 hover:bg-cream-50'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="border-t border-cream-200 pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                >
                  <LogOut className="h-4 w-4" /> Logout ({user.name})
                </button>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-ink-900 hover:bg-cream-50"
                >
                  <User className="h-4 w-4" /> Login / Register
                </Link>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}