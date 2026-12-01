const categoryService = require('../services/categoryService');
const asyncHandler = require('../utils/asyncHandler');

const getCategories = asyncHandler(async (_req, res) => {
  const categories = await categoryService.getAllCategories();
  res.status(200).json({
    success: true,
    data: { categories },
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(Number(req.params.id));
  res.status(200).json({
    success: true,
    data: { category },
  });
});

module.exports = {
  getCategories,
  getCategoryById,
};
