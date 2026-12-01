const productModel = require('../models/productModel');
const categoryModel = require('../models/categoryModel');
const ApiError = require('../utils/ApiError');

async function listProducts(filters) {
  return productModel.findAll(filters);
}

async function getProductById(id) {
  const product = await productModel.findById(id);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const related = await productModel.findRelated(product.category_id, product.id, 4);
  return { product, related };
}

async function searchProducts(searchTerm, pagination = {}) {
  return productModel.findAll({
    search: searchTerm,
    page: pagination.page,
    limit: pagination.limit,
    sort: pagination.sort,
  });
}

async function getProductsByCategory(categoryId, options = {}) {
  const category = await categoryModel.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const result = await productModel.findAll({
    categoryId,
    page: options.page,
    limit: options.limit,
    sort: options.sort,
  });

  return { category, ...result };
}

async function createProduct(payload) {
  const category = await categoryModel.findById(payload.category_id);
  if (!category) {
    throw new ApiError(400, 'Selected category does not exist.');
  }

  return productModel.create(payload);
}

async function updateProduct(id, payload) {
  const existing = await productModel.findById(id);
  if (!existing) {
    throw new ApiError(404, 'Product not found.');
  }

  if (payload.category_id !== undefined) {
    const category = await categoryModel.findById(payload.category_id);
    if (!category) {
      throw new ApiError(400, 'Selected category does not exist.');
    }
  }

  const effectivePrice = payload.price !== undefined ? Number(payload.price) : existing.price;
  const effectiveDiscount =
    payload.discount_price !== undefined
      ? payload.discount_price === '' || payload.discount_price === null
        ? null
        : Number(payload.discount_price)
      : existing.discount_price;

  if (effectiveDiscount !== null && effectiveDiscount > effectivePrice) {
    throw new ApiError(400, 'Discount price cannot exceed regular price.');
  }

  return productModel.update(id, payload);
}

async function deleteProduct(id) {
  const deleted = await productModel.remove(id);
  if (!deleted) {
    throw new ApiError(404, 'Product not found.');
  }
}

module.exports = {
  listProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
};
