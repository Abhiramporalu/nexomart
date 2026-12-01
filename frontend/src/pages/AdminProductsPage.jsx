import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import {
  createProduct,
  deleteProduct,
  fetchProducts,
  updateProduct,
} from '../services/productService';
import { fetchCategories } from '../services/categoryService';
import { getErrorMessage } from '../services/api';
import { useToast } from '../hooks/useToast';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { formatPrice, getColorHex, readImageFileAsDataUrl } from '../utils/formatters';

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  discount_price: '',
  stock_quantity: '',
  category_id: '',
  image_url: '',
  available_sizes: '',
  available_colors: '',
  color_images: {},
  is_featured: false,
};

export default function AdminProductsPage() {
  const { showSuccess, showError } = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, cats] = await Promise.all([
        fetchProducts({ limit: 50, sort: 'newest' }),
        fetchCategories(),
      ]);
      setProducts(prodRes.products || []);
      setCategories(cats || []);
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to load catalog data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      category_id: categories[0]?.id ? String(categories[0].id) : '',
    });
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      discount_price: product.discount_price !== null ? String(product.discount_price) : '',
      stock_quantity: String(product.stock_quantity),
      category_id: String(product.category_id),
      image_url: product.image_url,
      available_sizes: Array.isArray(product.available_sizes)
        ? product.available_sizes.join(', ')
        : '',
      available_colors: Array.isArray(product.available_colors)
        ? product.available_colors.join(', ')
        : '',
      color_images: product.color_images && typeof product.color_images === 'object'
        ? { ...product.color_images }
        : {},
      is_featured: Boolean(product.is_featured),
    });
    setShowModal(true);
  };

  const parseList = (raw) =>
    [...new Set(
      String(raw || '')
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    )];

  const parsedColors = parseList(form.available_colors);

  const handleMainImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setForm((prev) => ({ ...prev, image_url: dataUrl }));
    } catch (err) {
      showError(err.message || 'Could not process uploaded image.');
    }
  };

  const handleColorImageUpload = async (color, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setForm((prev) => ({
        ...prev,
        color_images: {
          ...prev.color_images,
          [color]: dataUrl,
        },
      }));
    } catch (err) {
      showError(err.message || 'Could not process uploaded colour image.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedColorImages = {};
      for (const color of parsedColors) {
        const val = form.color_images?.[color]?.trim();
        if (val) {
          cleanedColorImages[color] = val;
        }
      }

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        discount_price: form.discount_price === '' ? null : Number(form.discount_price),
        stock_quantity: Number(form.stock_quantity),
        category_id: Number(form.category_id),
        image_url: form.image_url.trim(),
        available_sizes: parseList(form.available_sizes),
        available_colors: parsedColors,
        color_images: cleanedColorImages,
        is_featured: Boolean(form.is_featured),
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        showSuccess('Product updated successfully.');
      } else {
        await createProduct(payload);
        showSuccess('Product created successfully.');
      }

      setShowModal(false);
      await loadData();
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to save product.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      await deleteProduct(product.id);
      showSuccess(`Deleted "${product.name}".`);
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
    } catch (err) {
      showError(getErrorMessage(err, 'Failed to delete product.'));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading admin inventory..." />;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
            Admin Console
          </p>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Manage Products</h1>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="h-11 w-11 rounded-lg object-cover bg-slate-100"
                    />
                    <span className="font-semibold text-slate-900">{product.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-600">{product.category_name}</td>
                <td className="px-4 py-3">
                  <span className="font-bold text-slate-900">
                    {formatPrice(product.discount_price ?? product.price)}
                  </span>
                  {product.discount_price && (
                    <span className="ml-1.5 text-xs text-slate-400 line-through">
                      {formatPrice(product.price)}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      product.stock_quantity > 0
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {product.stock_quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-slate-600">
                  {product.is_featured ? 'Yes' : 'No'}
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(product)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(product)}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl rounded-3xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h2 className="text-xl font-extrabold text-slate-900">
                {editingId ? 'Edit Product' : 'Add Product'}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Discount Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.discount_price}
                    onChange={(e) => setForm({ ...form, discount_price: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Stock</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock_quantity}
                    onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Category</label>
                  <select
                    required
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Default Product Image (URL or Upload)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      placeholder="https://... or upload an image"
                      value={form.image_url}
                      onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                      className="flex-1 min-w-0 rounded-xl border border-slate-200 px-3 py-2 text-sm"
                    />
                    <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleMainImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Available Sizes (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="S, M, L, XL"
                    value={form.available_sizes}
                    onChange={(e) => setForm({ ...form, available_sizes: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Available Colours (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="Midnight Black, Silver, Navy"
                    value={form.available_colors}
                    onChange={(e) => setForm({ ...form, available_colors: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              {parsedColors.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      Colour-Specific Images (Optional)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Upload a photo or paste an image URL for each colour. Clicking that colour on
                      the product page automatically switches the displayed image.
                    </p>
                  </div>
                  <div className="space-y-2">
                    {parsedColors.map((color) => {
                      const imgVal = form.color_images?.[color] || '';
                      return (
                        <div
                          key={color}
                          className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-xl bg-white border border-slate-200 p-2.5"
                        >
                          <div className="flex items-center gap-2 min-w-36">
                            {imgVal ? (
                              <img
                                src={imgVal}
                                alt={color}
                                className="h-8 w-8 rounded-lg object-cover border border-slate-200 shrink-0"
                              />
                            ) : (
                              <span
                                className="h-6 w-6 rounded-full border border-slate-300 shrink-0"
                                style={{ backgroundColor: getColorHex(color) }}
                              />
                            )}
                            <span className="text-xs font-semibold text-slate-800 truncate">
                              {color}
                            </span>
                          </div>
                          <input
                            type="text"
                            placeholder={`Image URL for ${color}`}
                            value={imgVal}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                color_images: {
                                  ...prev.color_images,
                                  [color]: e.target.value,
                                },
                              }))
                            }
                            className="flex-1 min-w-0 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                          />
                          <div className="flex items-center gap-1.5 shrink-0">
                            <label className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer">
                              <Upload className="h-3 w-3" />
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleColorImageUpload(color, e)}
                                className="hidden"
                              />
                            </label>
                            {imgVal && (
                              <button
                                type="button"
                                onClick={() =>
                                  setForm((prev) => {
                                    const nextMap = { ...prev.color_images };
                                    delete nextMap[color];
                                    return { ...prev, color_images: nextMap };
                                  })
                                }
                                className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
                              >
                                Clear
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="rounded border-slate-300 text-emerald-600"
                />
                Feature this product on homepage
              </label>

              <div className="pt-4 flex justify-end gap-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
