import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  ShieldCheck,
  ShoppingCart,
  User as UserIcon,
  LogOut,
  Calendar,
  Package,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { formatPrice } from '../utils/formatters';

export default function ProfilePage() {
  const { user, isAdmin, logout } = useAuth();
  const { summary } = useCart();
  const { showInfo } = useToast();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    showInfo('You have been logged out.');
    navigate('/');
  };

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-gradient-to-r from-slate-900 to-emerald-900 px-6 sm:px-8 py-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-2xl bg-emerald-500 text-slate-950 text-2xl font-extrabold flex items-center justify-center uppercase">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold">{user?.full_name}</h1>
                <span className="rounded-full bg-emerald-400/20 border border-emerald-400/30 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-200">
                  {user?.role}
                </span>
              </div>
              <p className="text-sm text-slate-300 mt-0.5">{user?.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 px-4 py-2.5 text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Log Out
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Account Information
            </h2>
            <div className="space-y-3 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <UserIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{user?.full_name}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Mail className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{user?.email}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Phone className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>{user?.phone || 'No phone number added'}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>
                  Member since{' '}
                  {user?.created_at
                    ? new Date(user.created_at).toLocaleDateString()
                    : 'Today'}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Shopping Overview
            </h2>
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Saved Cart Items</span>
                <span className="text-lg font-extrabold text-slate-900">
                  {summary.item_count}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600">Current Cart Total</span>
                <span className="text-lg font-extrabold text-emerald-700">
                  {formatPrice(summary.total)}
                </span>
              </div>
              <div className="pt-2 flex flex-wrap gap-2">
                <Link
                  to="/cart"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
                >
                  <ShoppingCart className="h-4 w-4" />
                  View Cart
                </Link>
                <Link
                  to="/orders"
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
                >
                  <Package className="h-4 w-4 text-emerald-600" />
                  My Orders
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin/products"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-100"
                  >
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                    Admin Panel
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
