import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star, Eye } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import {
  calculateDiscountPercent,
  formatPrice,
  getColorHex,
  truncateText,
} from '../utils/formatters';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const discountPercent = calculateDiscountPercent(product.price, product.discount_price);
  const effectivePrice = product.discount_price ?? product.price;
  const inStock = product.stock_quantity > 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!inStock || adding) return;
    setAdding(true);
    await addToCart(product, 1, {
      selected_size: product.available_sizes?.[0] || '',
      selected_color: product.available_colors?.[0] || '',
    });
    setAdding(false);
  };

  return (
    <article className="group flex flex-col rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-emerald-200 transition-all duration-200">
      <Link to={`/products/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {product.category_name && (
            <span className="rounded-full bg-white/95 backdrop-blur px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-xs">
              {product.category_name}
            </span>
          )}
          {discountPercent > 0 && (
            <span className="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white shadow-xs">
              -{discountPercent}%
            </span>
          )}
        </div>

        {!inStock && (
          <div className="absolute inset-0 bg-slate-900/50 flex items-center justify-center">
            <span className="rounded-full bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-slate-900">
              Out of Stock
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 text-amber-500">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="text-xs font-semibold text-slate-700">
              {Number(product.rating || 4.5).toFixed(1)}
            </span>
            {product.review_count > 0 && (
              <span className="text-xs text-slate-400">({product.review_count})</span>
            )}
          </div>
          <span
            className={`text-[11px] font-medium ${
              inStock ? 'text-emerald-600' : 'text-rose-600'
            }`}
          >
            {inStock ? `${product.stock_quantity} in stock` : 'Unavailable'}
          </span>
        </div>

        <Link
          to={`/products/${product.id}`}
          className="text-base font-bold text-slate-900 hover:text-emerald-700 transition-colors line-clamp-1"
        >
          {product.name}
        </Link>

        <p className="mt-1 text-xs text-slate-500 leading-relaxed line-clamp-2 flex-1">
          {truncateText(product.description, 95)}
        </p>

        {((product.available_colors && product.available_colors.length > 0) ||
          (product.available_sizes && product.available_sizes.length > 0)) && (
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-slate-500">
            {product.available_colors?.length > 0 && (
              <div className="flex items-center gap-1" title={product.available_colors.join(', ')}>
                {product.available_colors.slice(0, 4).map((color) => (
                  <span
                    key={color}
                    className="h-3 w-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: getColorHex(color) }}
                  />
                ))}
                {product.available_colors.length > 4 && (
                  <span>+{product.available_colors.length - 4}</span>
                )}
              </div>
            )}
            {product.available_sizes?.length > 0 && (
              <span className="truncate">
                {product.available_sizes.length}{' '}
                {product.available_sizes.length === 1 ? 'size' : 'sizes'}
              </span>
            )}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-baseline gap-2">
          <span className="text-lg font-extrabold text-slate-900">
            {formatPrice(effectivePrice)}
          </span>
          {product.discount_price && Number(product.discount_price) < Number(product.price) && (
            <span className="text-xs font-medium text-slate-400 line-through">
              {formatPrice(product.price)}
            </span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            to={`/products/${product.id}`}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <Eye className="h-3.5 w-3.5" />
            View Details
          </Link>
          <button
            type="button"
            disabled={!inStock || adding}
            onClick={handleAddToCart}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {adding ? 'Adding...' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
