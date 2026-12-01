import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300 mt-16">
      {/* Trust strip */}
      <div className="border-b border-slate-800 bg-slate-950/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Fast Nationwide Delivery</p>
              <p className="text-xs text-slate-400">Free standard shipping on orders over ₹999</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">Secure Encrypted Checkout</p>
              <p className="text-xs text-slate-400">JWT auth &amp; PostgreSQL backed persistence</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">30-Day Hassle-Free Returns</p>
              <p className="text-xs text-slate-400">Shop confidently with buyer protection</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Columns */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        <div>
          <div className="inline-block bg-white rounded-xl px-3 py-2 mb-4">
            <BrandLogo />
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            SmartMart brings curated electronics, everyday apparel, home living essentials, and
            fitness gear together in one streamlined shopping experience.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Shop</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/products" className="hover:text-emerald-400 transition-colors">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/products?sort=newest" className="hover:text-emerald-400 transition-colors">
                New Arrivals
              </Link>
            </li>
            <li>
              <Link to="/products?sort=price_asc" className="hover:text-emerald-400 transition-colors">
                Best Deals
              </Link>
            </li>
            <li>
              <Link to="/cart" className="hover:text-emerald-400 transition-colors">
                Shopping Cart
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Account</h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link to="/login" className="hover:text-emerald-400 transition-colors">
                Sign In
              </Link>
            </li>
            <li>
              <Link to="/register" className="hover:text-emerald-400 transition-colors">
                Create Account
              </Link>
            </li>
            <li>
              <Link to="/profile" className="hover:text-emerald-400 transition-colors">
                My Profile
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Contact Us</h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>450 Market Street, Suite 300, San Francisco, CA 94105</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
              <a href="mailto:support@smartmart.com" className="hover:text-emerald-400">
                support@smartmart.com
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>+1 (800) 555-0199</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 py-5">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} SmartMart Inc. All rights reserved.</p>
          <p>Powered by React, Express.js &amp; Neon PostgreSQL</p>
        </div>
      </div>
    </footer>
  );
}
