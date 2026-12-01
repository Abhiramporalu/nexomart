import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, PackageX, ChevronLeft, ChevronRight, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { ProductGridSkeleton } from '../components/LoadingSpinner';
import { fetchProducts } from '../services/productService';
import { fetchCategories } from '../services/categoryService';
import { getErrorMessage } from '../services/api';

const PAGE_SIZE = 8;

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || '';
  const initialSort = searchParams.get('sort') || 'newest';
  const initialPage = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Keep input synced when URL changes externally (e.g. from Navbar search)
  useEffect(() => {
    setSearchInput(searchParams.get('search') || '');
  }, [searchParams]);

  // Load categories once
  useEffect(() => {
    fetchCategories()
      .then((cats) => setCategories(cats || []))
      .catch(() => {});
  }, []);

  // Load products whenever query params change
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setLoading(true);
      setError('');

      try {
        const result = await fetchProducts({
          search: searchParams.get('search') || undefined,
          category: searchParams.get('category') || undefined,
          sort: searchParams.get('sort') || 'newest',
          page: Math.max(1, Number(searchParams.get('page')) || 1),
          limit: PAGE_SIZE,
        });

        if (!active) return;
        setProducts(result.products || []);
        setPagination(
          result.pagination || { page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 }
        );
      } catch (err) {
        if (!active) return;
        setError(getErrorMessage(err, 'Failed to load products.'));
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProducts();
    return () => {
      active = false;
    };
  }, [searchParams]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, val]) => {
      if (val === '' || val === null || val === undefined) {
        next.delete(key);
      } else {
        next.set(key, String(val));
      }
    });
    if (!Object.prototype.hasOwnProperty.call(updates, 'page')) {
      next.set('page', '1');
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilters({ search: searchInput.trim() });
  };

  const handleReset = () => {
    setSearchInput('');
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Catalog</p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">All Products</h1>
          <p className="text-sm text-slate-500 mt-1">
            Showing {products.length} of {pagination.total} items
          </p>
        </div>

        {/* Search + Filter + Sort Controls */}
        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                const val = e.target.value;
                setSearchInput(val);
                if (val === '' && searchParams.get('search')) {
                  updateFilters({ search: '' });
                }
              }}
              placeholder="Search products or categories..."
              aria-label="Filter products by search"
              className="w-full sm:w-64 rounded-xl border border-slate-200 bg-white pl-9 pr-16 py-2 text-sm focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
            <button
              type="submit"
              className="absolute right-1.5 rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
            >
              Go
            </button>
          </form>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden sm:block" />
            <select
              aria-label="Filter by category"
              value={initialCategory}
              onChange={(e) => updateFilters({ category: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Sort products"
              value={initialSort}
              onChange={(e) => updateFilters({ sort: e.target.value })}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
            >
              <option value="newest">Sort: Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active filter pills */}
      {(initialSearch || initialCategory) && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Active filters:</span>
          {initialSearch && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                updateFilters({ search: '' });
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 cursor-pointer"
            >
              Search: &ldquo;{initialSearch}&rdquo;
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {initialCategory && (
            <button
              type="button"
              onClick={() => updateFilters({ category: '' })}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              Category:{' '}
              {categories.find((c) => String(c.id) === String(initialCategory))?.name ||
                initialCategory}
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="text-xs font-semibold text-rose-600 hover:text-rose-700 ml-1 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Product Grid */}
      <div className="mt-8">
        {loading ? (
          <ProductGridSkeleton count={8} />
        ) : products.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
            <PackageX className="h-12 w-12 text-slate-400 mx-auto" />
            <h2 className="mt-4 text-lg font-bold text-slate-900">No products found</h2>
            <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
              We couldn&apos;t find any products matching your current search or category filters.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {!loading && pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={initialPage <= 1}
            onClick={() => updateFilters({ page: initialPage - 1 })}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>

          {Array.from({ length: pagination.totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const isCurrent = pageNum === pagination.page;
            return (
              <button
                key={pageNum}
                type="button"
                onClick={() => updateFilters({ page: pageNum })}
                className={`h-9 w-9 rounded-xl text-sm font-bold transition-colors cursor-pointer ${
                  isCurrent
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            type="button"
            disabled={initialPage >= pagination.totalPages}
            onClick={() => updateFilters({ page: initialPage + 1 })}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
