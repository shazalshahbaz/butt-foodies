import { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { RESTAURANT_INFO } from '../data/menuData';
import { useToast } from '../context/ToastContext';

export default function AboutContactPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) return;
    setSubmitted(true);
    setForm({ name: '', email: '', message: '' });
    showToast('Message recorded (demo contact form)');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">Our Story</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-4xl">
            Crafted With Passion, Served Piping Hot.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-ink-700 sm:text-base">
            <strong>Butt Foodies</strong> started with one simple promise: fresh marinated cuts, house-blended spices, toasted artisan buns, and zero shortcuts. Whether it&apos;s a late-night smash burger or a weekend family feast box, every order leaves our kitchen hot and packed with care.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-4 rounded-2xl border border-cream-200 bg-white p-5 text-center shadow-sm">
            <div>
              <p className="text-2xl font-extrabold text-brand-700">100%</p>
              <p className="text-xs font-medium text-ink-500">Fresh Daily</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-brand-700">30m</p>
              <p className="text-xs font-medium text-ink-500">Avg Delivery</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold text-brand-700">4.8★</p>
              <p className="text-xs font-medium text-ink-500">Customer Rating</p>
            </div>
          </div>
        </div>
        <img
          src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80"
          alt="Butt Foodies Restaurant Kitchen"
          className="aspect-[4/3] w-full rounded-3xl object-cover shadow-card"
        />
      </section>

      <section id="contact" className="mt-16 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl bg-ink-950 p-8 text-white lg:col-span-5">
          <h2 className="text-2xl font-extrabold">Visit or Call Us</h2>
          <p className="text-sm text-cream-200/80">Questions about catering, bulk orders, or delivery zones? Reach out directly.</p>
          <ul className="space-y-4 pt-3 text-sm">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-brand-600" />
              <span>{RESTAURANT_INFO.address}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-brand-600" />
              <span>{RESTAURANT_INFO.phone}</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-5 w-5 text-brand-600" />
              <span>{RESTAURANT_INFO.email}</span>
            </li>
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-brand-600" />
              <div>
                {RESTAURANT_INFO.hours.map((h) => (
                  <p key={h.day}><strong>{h.day}:</strong> {h.time}</p>
                ))}
              </div>
            </li>
          </ul>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-cream-200 bg-white p-8 shadow-sm lg:col-span-7"
        >
          <h2 className="text-2xl font-extrabold text-ink-900">Send a Message</h2>
          {submitted && (
            <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              Thanks for reaching out! Your message has been recorded in demo mode.
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your Name"
              className="input-field"
            />
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Your Email"
              className="input-field"
            />
          </div>
          <textarea
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            placeholder="Write your message here..."
            className="input-field resize-none"
          />
          <button type="submit" className="btn-primary">
            <Send className="h-4 w-4" />
            Send Message
          </button>
        </form>
      </section>
    </div>
  );
}