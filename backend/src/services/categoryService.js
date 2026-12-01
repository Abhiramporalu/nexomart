const categoryModel = require('../models/categoryModel');
const ApiError = require('../utils/ApiError');

async function getAllCategories() {
  return categoryModel.findAll();
}

async function getCategoryById(id) {
  const category = await categoryModel.findById(id);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }
  return category;
}

module.exports = {
  getAllCategories,
  getCategoryById,
};
