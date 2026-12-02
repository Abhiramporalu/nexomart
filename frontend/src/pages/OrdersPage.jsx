import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ArrowRight } from 'lucide-react';
import { fetchOrders } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatters';

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchOrders()
      .then((data) => {
        if (active) setOrders(data || []);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Failed to load orders.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your orders..." />;
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="pb-6 border-b border-slate-200 flex items-end justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Purchases</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">My Orders</h1>
        </div>
        <p className="text-sm text-slate-500">{orders.length} total</p>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
          <Package className="h-12 w-12 text-slate-400 mx-auto" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">No orders placed yet</h2>
          <p className="mt-1 text-sm text-slate-500">
            Once you purchase products from your cart, your order history will appear here.
          </p>
          <Link
            to="/products"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Browse Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <p className="text-sm font-extrabold text-slate-900">{order.order_number}</p>
                  <p className="text-xs text-slate-500">
                    Placed on {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold uppercase text-emerald-700">
                    {order.status}
                  </span>
                  <span className="text-base font-extrabold text-slate-900">
                    {formatPrice(order.total_amount)}
                  </span>
                  <Link
                    to={`/orders/${order.id}`}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    View Receipt
                  </Link>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2 text-xs"
                  >
                    <img
                      src={item.product_image}
                      alt={item.product_name}
                      className="h-10 w-10 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-semibold text-slate-900">{item.product_name}</p>
                      <p className="text-slate-500">
                        Qty {item.quantity} • {formatPrice(item.line_total)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
