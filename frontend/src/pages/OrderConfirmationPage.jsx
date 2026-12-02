import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Package, MapPin, CreditCard, ArrowRight } from 'lucide-react';
import { fetchOrderById } from '../services/orderService';
import { getErrorMessage } from '../services/api';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatPrice } from '../utils/formatters';

const PAYMENT_LABELS = {
  upi: 'UPI Payment',
  card: 'Credit / Debit Card',
  cod: 'Cash on Delivery',
};

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchOrderById(id)
      .then((data) => {
        if (active) setOrder(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Order not found.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading order details..." />;
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-white p-10">
          <h1 className="text-2xl font-extrabold text-slate-900">Order Not Found</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link
            to="/orders"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-3xl border border-emerald-200 bg-white overflow-hidden shadow-xs">
        <div className="bg-emerald-600 px-6 sm:px-8 py-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="h-9 w-9 text-emerald-200 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-100">
                Order Confirmed
              </p>
              <h1 className="text-2xl sm:text-3xl font-extrabold">Thank you for your purchase!</h1>
              <p className="text-sm text-emerald-50 mt-1">
                Order <span className="font-bold">{order.order_number}</span> placed on{' '}
                {new Date(order.created_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <span className="self-start sm:self-center rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
            {order.status}
          </span>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-1">
                <MapPin className="h-4 w-4 text-emerald-600" />
                Shipping Details
              </div>
              <p className="font-semibold text-slate-800">{order.shipping_name}</p>
              <p className="text-slate-600">{order.shipping_address}</p>
              <p className="text-slate-600">
                {order.shipping_city}, {order.shipping_state} - {order.shipping_postal_code}
              </p>
              <p className="text-slate-600">Phone: {order.shipping_phone}</p>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-sm space-y-1">
              <div className="flex items-center gap-2 font-bold text-slate-900 mb-1">
                <CreditCard className="h-4 w-4 text-emerald-600" />
                Payment &amp; Totals
              </div>
              <p className="text-slate-700">
                Method: <span className="font-semibold">{PAYMENT_LABELS[order.payment_method]}</span>
              </p>
              <p className="text-slate-700">
                Payment Status:{' '}
                <span className="font-semibold uppercase text-emerald-700">
                  {order.payment_status}
                </span>
              </p>
              <p className="text-slate-700">
                Shipping:{' '}
                <span className="font-semibold">
                  {order.shipping_fee === 0 ? 'Free' : formatPrice(order.shipping_fee)}
                </span>
              </p>
              <p className="text-base font-extrabold text-slate-900 pt-1">
                Total Paid / Due: {formatPrice(order.total_amount)}
              </p>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-2">
              <Package className="h-4 w-4 text-emerald-600" />
              Ordered Items ({order.items.length})
            </h2>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {order.items.map((item) => (
                <div key={item.id} className="p-4 flex items-center gap-4">
                  <img
                    src={item.product_image}
                    alt={item.product_name}
                    className="h-16 w-16 rounded-xl object-cover bg-slate-100 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-slate-900 truncate">{item.product_name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatPrice(item.unit_price)} × {item.quantity}
                      {item.selected_color ? ` • Colour: ${item.selected_color}` : ''}
                      {item.selected_size ? ` • Size: ${item.selected_size}` : ''}
                    </p>
                  </div>
                  <p className="font-extrabold text-slate-900 shrink-0">
                    {formatPrice(item.line_total)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-3 pt-2">
            <Link
              to="/orders"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              View All Orders
            </Link>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
