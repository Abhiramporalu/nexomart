const productService = require('../services/productService');
const asyncHandler = require('../utils/asyncHandler');

const getProducts = asyncHandler(async (req, res) => {
  const { page, limit, category, search, sort, featured } = req.query;
  const result = await productService.listProducts({
    page,
    limit,
    categoryId: category ? Number(category) : null,
    search,
    sort,
    featured,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const { product, related } = await productService.getProductById(Number(req.params.id));
  res.status(200).json({
    success: true,
    data: { product, related },
  });
});

const searchProducts = asyncHandler(async (req, res) => {
  const { query, page, limit, sort } = req.query;
  const result = await productService.searchProducts(query, { page, limit, sort });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const getProductsByCategory = asyncHandler(async (req, res) => {
  const categoryId = Number(req.params.categoryId);
  const { page, limit, sort } = req.query;
  const result = await productService.getProductsByCategory(categoryId, { page, limit, sort });

  res.status(200).json({
    success: true,
    data: result,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body);
  res.status(201).json({
    success: true,
    message: 'Product created successfully.',
    data: { product },
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(Number(req.params.id), req.body);
  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    data: { product },
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(Number(req.params.id));
  res.status(200).json({
    success: true,
    message: 'Product deleted successfully.',
  });
});

module.exports = {
  getProducts,
  getProductById,
  searchProducts,
  getProductsByCategory,
  createProduct,
  updateProduct,
  deleteProduct,
};
