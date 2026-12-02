import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  MapPin,
  Smartphone,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { placeOrder } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatters';

const PAYMENT_OPTIONS = [
  {
    id: 'upi',
    label: 'UPI (GPay / PhonePe / Paytm)',
    description: 'Instant payment via UPI ID or QR',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Credit / Debit Card',
    description: 'Visa, Mastercard, RuPay supported',
    icon: CreditCard,
  },
  {
    id: 'cod',
    label: 'Cash on Delivery (COD)',
    description: 'Pay in cash or UPI upon delivery',
    icon: Banknote,
  },
];

export default function CheckoutPage() {
  const { user } = useAuth();
  const { items, summary, cartLoading, refreshCart } = useCart();
  const { showSuccess, showError } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    shipping_name: '',
    shipping_phone: '',
    shipping_address: '',
    shipping_city: '',
    shipping_state: '',
    shipping_postal_code: '',
    payment_method: 'upi',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        shipping_name: prev.shipping_name || user.full_name || '',
        shipping_phone: prev.shipping_phone || user.phone || '',
      }));
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.shipping_name.trim() || form.shipping_name.trim().length < 2) {
      nextErrors.shipping_name = 'Please enter recipient full name.';
    }
    if (!/^[+\d\s()-]{7,25}$/.test(form.shipping_phone.trim())) {
      nextErrors.shipping_phone = 'Please enter a valid phone number.';
    }
    if (!form.shipping_address.trim() || form.shipping_address.trim().length < 5) {
      nextErrors.shipping_address = 'Please enter your complete street address.';
    }
    if (!form.shipping_city.trim() || form.shipping_city.trim().length < 2) {
      nextErrors.shipping_city = 'City is required.';
    }
    if (!form.shipping_state.trim() || form.shipping_state.trim().length < 2) {
      nextErrors.shipping_state = 'State is required.';
    }
    if (!form.shipping_postal_code.trim() || form.shipping_postal_code.trim().length < 4) {
      nextErrors.shipping_postal_code = 'Valid PIN / Postal code is required.';
    }
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const order = await placeOrder({
        shipping_name: form.shipping_name.trim(),
        shipping_phone: form.shipping_phone.trim(),
        shipping_address: form.shipping_address.trim(),
        shipping_city: form.shipping_city.trim(),
        shipping_state: form.shipping_state.trim(),
        shipping_postal_code: form.shipping_postal_code.trim(),
        payment_method: form.payment_method,
      });
      await refreshCart();
      showSuccess(`Order ${order.order_number} confirmed!`);
      navigate(`/orders/${order.id}`, { replace: true });
    } catch (err) {
      showError(getErrorMessage(err, 'Unable to place order. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (cartLoading && items.length === 0) {
    return <LoadingSpinner label="Preparing checkout..." />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-10 shadow-xs">
          <h1 className="text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
          <p className="mt-2 text-sm text-slate-500">
            Add products to your cart before proceeding to checkout.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-emerald-600 mb-6"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="text-3xl font-extrabold text-slate-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-6">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <MapPin className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-slate-900">Shipping Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
                <input
                  type="text"
                  name="shipping_name"
                  value={form.shipping_name}
                  onChange={handleChange}
                  placeholder="Alex Morgan"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.shipping_name && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shipping_name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                <input
                  type="tel"
                  name="shipping_phone"
                  value={form.shipping_phone}
                  onChange={handleChange}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.shipping_phone && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shipping_phone}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                House / Flat / Street Address *
              </label>
              <textarea
                rows={2}
                name="shipping_address"
                value={form.shipping_address}
                onChange={handleChange}
                placeholder="12th Main Road, Indiranagar"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
              />
              {errors.shipping_address && (
                <p className="mt-1 text-xs text-rose-600">{errors.shipping_address}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  name="shipping_city"
                  value={form.shipping_city}
                  onChange={handleChange}
                  placeholder="Bengaluru"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.shipping_city && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shipping_city}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  name="shipping_state"
                  value={form.shipping_state}
                  onChange={handleChange}
                  placeholder="Karnataka"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.shipping_state && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shipping_state}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">PIN Code *</label>
                <input
                  type="text"
                  name="shipping_postal_code"
                  value={form.shipping_postal_code}
                  onChange={handleChange}
                  placeholder="560038"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
                {errors.shipping_postal_code && (
                  <p className="mt-1 text-xs text-rose-600">{errors.shipping_postal_code}</p>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <CreditCard className="h-5 w-5 text-emerald-600" />
              <h2 className="text-lg font-extrabold text-slate-900">Payment Method</h2>
            </div>

            <div className="space-y-3">
              {PAYMENT_OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = form.payment_method === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex items-center gap-4 rounded-2xl border p-4 cursor-pointer transition-all ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={option.id}
                      checked={active}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div
                      className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-900">{option.label}</p>
                      <p className="text-xs text-slate-500">{option.description}</p>
                    </div>
                    {active && <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />}
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="lg:col-span-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sticky top-24 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900 pb-3 border-b border-slate-100">
            Order Summary ({summary.item_count} {summary.item_count === 1 ? 'item' : 'items'})
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="h-14 w-14 rounded-xl object-cover bg-slate-100 border border-slate-100 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-900 truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    Qty: {item.quantity}
                    {item.selected_color ? ` • ${item.selected_color}` : ''}
                    {item.selected_size ? ` • ${item.selected_size}` : ''}
                  </p>
                </div>
                <span className="font-bold text-slate-900 shrink-0">
                  {formatPrice(item.line_total)}
                </span>
              </div>
            ))}
          </div>

          <dl className="pt-4 border-t border-slate-100 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <dt>Subtotal</dt>
              <dd className="font-semibold text-slate-900">{formatPrice(summary.subtotal)}</dd>
            </div>
            {summary.discount_savings > 0 && (
              <div className="flex items-center justify-between text-emerald-600">
                <dt>Discount Savings</dt>
                <dd className="font-semibold">-{formatPrice(summary.discount_savings)}</dd>
              </div>
            )}
            <div className="flex items-center justify-between text-slate-600">
              <dt>Standard Shipping</dt>
              <dd className="font-semibold text-emerald-600">
                {summary.shipping_estimate === 0 ? 'Free' : formatPrice(summary.shipping_estimate)}
              </dd>
            </div>
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <dt className="text-base font-extrabold text-slate-900">Total Payable</dt>
              <dd className="text-2xl font-extrabold text-slate-900">
                {formatPrice(summary.total)}
              </dd>
            </div>
          </dl>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <Lock className="h-4 w-4" />
            {submitting ? 'Placing Order...' : `Place Order • ${formatPrice(summary.total)}`}
          </button>
        </aside>
      </form>
    </div>
  );
}
