import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Star,
  AlertTriangle,
  Zap,
} from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { fetchProductById } from '../services/productService';
import { getErrorMessage } from '../services/api';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { calculateDiscountPercent, formatPrice, getColorHex } from '../utils/formatters';

export default function ProductDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setLoading(true);
      setError('');
      setQuantity(1);
      try {
        const data = await fetchProductById(id);
        if (!active) return;
        setProduct(data.product);
        setRelatedProducts(data.related || []);
        setSelectedColor(data.product?.available_colors?.[0] || '');
        setSelectedSize(data.product?.available_sizes?.[0] || '');
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Product not found.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProduct();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingSpinner label="Loading product details..." />;
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-white p-10 shadow-xs">
          <AlertTriangle className="h-12 w-12 text-rose-500 mx-auto" />
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Product Unavailable</h1>
          <p className="mt-2 text-sm text-slate-600">{error || 'This product does not exist.'}</p>
          <Link
            to="/products"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Products
          </Link>
        </div>
      </div>
    );
  }

  const inStock = product.stock_quantity > 0;
  const discountPercent = calculateDiscountPercent(product.price, product.discount_price);
  const effectivePrice = product.discount_price ?? product.price;
  const activeImage =
    (selectedColor && product.color_images && product.color_images[selectedColor]) ||
    product.image_url;

  const colorThumbnails = (product.available_colors || [])
    .map((color) => ({
      color,
      url: product.color_images?.[color] || '',
    }))
    .filter((entry) => Boolean(entry.url));

  const decreaseQty = () => setQuantity((q) => Math.max(1, q - 1));
  const increaseQty = () => setQuantity((q) => Math.min(product.stock_quantity, q + 1));

  const handleAddToCart = async () => {
    if (!inStock || quantity < 1 || quantity > product.stock_quantity) return;
    setAdding(true);
    await addToCart(product, quantity, {
      selected_size: selectedSize,
      selected_color: selectedColor,
    });
    setAdding(false);
  };

  const handleBuyNow = async () => {
    if (!inStock || quantity < 1 || quantity > product.stock_quantity) return;
    setAdding(true);
    const added = await addToCart(product, quantity, {
      selected_size: selectedSize,
      selected_color: selectedColor,
    });
    setAdding(false);
    if (added) {
      navigate(isAuthenticated ? '/checkout' : '/login', {
        state: isAuthenticated ? undefined : { from: { pathname: '/checkout' } },
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-6">
        <Link to="/" className="hover:text-emerald-600">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-emerald-600">
          Products
        </Link>
        <span>/</span>
        <Link
          to={`/products?category=${product.category_id}`}
          className="hover:text-emerald-600"
        >
          {product.category_name}
        </Link>
        <span>/</span>
        <span className="text-slate-900 font-semibold truncate">{product.name}</span>
      </div>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        {/* Image */}
        <div className="lg:col-span-6 space-y-3">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
            <img
              key={activeImage}
              src={activeImage}
              alt={selectedColor ? `${product.name} - ${selectedColor}` : product.name}
              className="h-full w-full object-cover transition-opacity duration-200"
            />
            {discountPercent > 0 && (
              <span className="absolute top-4 left-4 rounded-full bg-rose-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                Save {discountPercent}%
              </span>
            )}
            {selectedColor && (
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur px-3 py-1 text-xs font-semibold text-slate-800 shadow-xs">
                <span
                  className="h-3 w-3 rounded-full border border-slate-300"
                  style={{ backgroundColor: getColorHex(selectedColor) }}
                />
                {selectedColor}
              </span>
            )}
          </div>

          {colorThumbnails.length > 1 && (
            <div className="flex flex-wrap gap-2.5">
              {colorThumbnails.map(({ color, url }) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    onClick={() => setSelectedColor(color)}
                    title={color}
                    className={`relative h-16 w-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'border-emerald-600 ring-2 ring-emerald-500/25'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    <img src={url} alt={color} className="h-full w-full object-cover" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to={`/products?category=${product.category_id}`}
                className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-100"
              >
                {product.category_name}
              </Link>
              <div className="flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-bold text-slate-900">
                  {Number(product.rating || 4.5).toFixed(1)}
                </span>
                <span className="text-slate-400">({product.review_count || 0} reviews)</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl font-extrabold text-slate-900">
                {formatPrice(effectivePrice)}
              </span>
              {product.discount_price && Number(product.discount_price) < Number(product.price) && (
                <>
                  <span className="text-lg font-medium text-slate-400 line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                    You save {formatPrice(Number(product.price) - Number(product.discount_price))}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2
                className={`h-4 w-4 ${inStock ? 'text-emerald-600' : 'text-rose-600'}`}
              />
              <span className={`font-semibold ${inStock ? 'text-emerald-700' : 'text-rose-700'}`}>
                {inStock
                  ? `In Stock (${product.stock_quantity} units available)`
                  : 'Currently Out of Stock'}
              </span>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Product Description
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                {product.description}
              </p>
            </div>

            {/* Available Colors */}
            {Array.isArray(product.available_colors) && product.available_colors.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Colour
                  </span>
                  <span className="text-xs font-semibold text-slate-900">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {product.available_colors.map((color) => {
                    const isSelected = selectedColor === color;
                    const hex = getColorHex(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-500/20'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span
                          className="h-4 w-4 rounded-full border border-slate-300 shrink-0"
                          style={{ backgroundColor: hex }}
                        />
                        {color}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Available Sizes */}
            {Array.isArray(product.available_sizes) && product.available_sizes.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Size / Variant
                  </span>
                  <span className="text-xs font-semibold text-slate-900">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.available_sizes.map((size) => {
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Purchase Controls */}
          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <label
                  htmlFor="product-qty"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5"
                >
                  Quantity
                </label>
                <div className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50">
                  <button
                    type="button"
                    onClick={decreaseQty}
                    disabled={!inStock || quantity <= 1}
                    aria-label="Decrease quantity"
                    className="p-2.5 text-slate-700 hover:bg-slate-200/60 rounded-l-xl disabled:opacity-40 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="product-qty"
                    type="number"
                    min={1}
                    max={Math.max(1, product.stock_quantity)}
                    value={quantity}
                    disabled={!inStock}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (Number.isNaN(val)) return;
                      setQuantity(Math.min(Math.max(1, val), product.stock_quantity));
                    }}
                    className="w-14 bg-transparent text-center text-sm font-bold text-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={increaseQty}
                    disabled={!inStock || quantity >= product.stock_quantity}
                    aria-label="Increase quantity"
                    className="p-2.5 text-slate-700 hover:bg-slate-200/60 rounded-r-xl disabled:opacity-40 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-w-[240px] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={!inStock || adding}
                  onClick={handleAddToCart}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-600 bg-white px-5 py-3.5 text-sm font-bold text-emerald-700 hover:bg-emerald-50 disabled:border-slate-300 disabled:text-slate-400 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {!inStock ? 'Out of Stock' : adding ? 'Adding...' : 'Add to Cart'}
                </button>
                <button
                  type="button"
                  disabled={!inStock || adding}
                  onClick={handleBuyNow}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-emerald-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  <Zap className="h-4 w-4" />
                  Buy Now
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>1-year SmartMart warranty &amp; 30-day free returns included.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                You May Also Like
              </p>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-1">Similar Products</h2>
            </div>
            <Link
              to={`/products?category=${product.category_id}`}
              className="text-sm font-semibold text-emerald-600 hover:text-emerald-700"
            >
              More in {product.category_name} &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
