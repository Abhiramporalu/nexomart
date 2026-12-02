import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  Info,
} from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatters';

export default function CartPage() {
  const { items, summary, cartLoading, updateQuantity, removeItem } = useCart();
  const { isAuthenticated } = useAuth();

  if (cartLoading && items.length === 0) {
    return <LoadingSpinner label="Loading your shopping cart..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Your Bag
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Shopping Cart</h1>
        </div>
        <p className="text-sm font-medium text-slate-500">
          {summary.item_count} {summary.item_count === 1 ? 'item' : 'items'} in cart
        </p>
      </div>

      {!isAuthenticated && items.length > 0 && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-sm text-emerald-900">
            <Info className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>
              You&apos;re shopping as a guest. Sign in or create an account to save your cart
              across devices.
            </span>
          </div>
          <Link
            to="/login"
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 underline shrink-0"
          >
            Log in now
          </Link>
        </div>
      )}

      {items.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white py-20 px-6 text-center">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-5 text-xl font-extrabold text-slate-900">Your cart is empty</h2>
          <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto">
            Looks like you haven&apos;t added any items yet. Explore our latest electronics,
            fashion, and home essentials.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
          >
            Start Shopping
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const unitPrice = item.unit_price ?? item.discount_price ?? item.price;
              const atMaxStock = item.quantity >= item.stock_quantity;

              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 flex flex-col sm:flex-row gap-4 sm:items-center shadow-xs"
                >
                  <Link
                    to={`/products/${item.product_id}`}
                    className="h-24 w-24 shrink-0 rounded-xl overflow-hidden bg-slate-100 border border-slate-100"
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0">
                    {item.category_name && (
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600">
                        {item.category_name}
                      </p>
                    )}
                    <Link
                      to={`/products/${item.product_id}`}
                      className="text-base font-bold text-slate-900 hover:text-emerald-700 truncate block"
                    >
                      {item.name}
                    </Link>

                    {(item.selected_color || item.selected_size) && (
                      <div className="mt-1 flex flex-wrap gap-1.5">
                        {item.selected_color && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            Colour: {item.selected_color}
                          </span>
                        )}
                        {item.selected_size && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                            Size: {item.selected_size}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {formatPrice(unitPrice)}
                      </span>
                      {item.discount_price && Number(item.discount_price) < Number(item.price) && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatPrice(item.price)}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">each</span>
                    </div>

                    <p className="mt-1 text-xs text-slate-500">
                      Available stock: {item.stock_quantity}
                    </p>
                  </div>

                  {/* Quantity & Line Total */}
                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                      <button
                        type="button"
                        disabled={item.quantity <= 1 || cartLoading}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        aria-label={`Decrease quantity for ${item.name}`}
                        className="p-2 text-slate-700 hover:bg-slate-200/60 rounded-l-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-10 text-center text-sm font-bold text-slate-900">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={atMaxStock || cartLoading}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase quantity for ${item.name}`}
                        className="p-2 text-slate-700 hover:bg-slate-200/60 rounded-r-xl disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="text-right min-w-20">
                      <p className="text-base font-extrabold text-slate-900">
                        {formatPrice(item.line_total)}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={cartLoading}
                      onClick={() => removeItem(item.id)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sticky top-24">
            <h2 className="text-lg font-extrabold text-slate-900 pb-4 border-b border-slate-100">
              Order Summary
            </h2>

            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <dt>Subtotal ({summary.item_count} items)</dt>
                <dd className="font-semibold text-slate-900">{formatPrice(summary.subtotal)}</dd>
              </div>
              {summary.discount_savings > 0 && (
                <div className="flex items-center justify-between text-emerald-600">
                  <dt>Discount Savings</dt>
                  <dd className="font-semibold">-{formatPrice(summary.discount_savings)}</dd>
                </div>
              )}
              <div className="flex items-center justify-between text-slate-600">
                <dt>Shipping</dt>
                <dd className="font-semibold text-emerald-600">
                  {summary.shipping_estimate === 0 ? 'Free' : formatPrice(summary.shipping_estimate)}
                </dd>
              </div>
              {summary.shipping_estimate > 0 && (
                <p className="text-[11px] text-slate-500">
                  Add {formatPrice(999 - summary.subtotal)} more for free shipping!
                </p>
              )}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <dt className="text-base font-extrabold text-slate-900">Total Amount</dt>
                <dd className="text-2xl font-extrabold text-slate-900">
                  {formatPrice(summary.total)}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3">
              {isAuthenticated ? (
                <Link
                  to="/checkout"
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  to="/login"
                  state={{ from: { pathname: '/checkout' } }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white hover:bg-emerald-700 transition-colors"
                >
                  Sign In to Buy Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              )}

              <Link
                to="/products"
                className="w-full inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Continue Shopping
              </Link>

              <div className="flex items-center justify-center gap-1.5 text-xs text-slate-400 pt-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Real-time stock validation enabled</span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
