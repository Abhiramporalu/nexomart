const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, authorize } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  productCreateRules,
  productUpdateRules,
  idParamRule,
  searchQueryRules,
} = require('../utils/validators');

const router = express.Router();

// Specific paths must precede /:id
router.get('/search', searchQueryRules, validateRequest, productController.searchProducts);
router.get(
  '/category/:categoryId',
  idParamRule('categoryId'),
  validateRequest,
  productController.getProductsByCategory
);

router.get('/', productController.getProducts);
router.get('/:id', idParamRule('id'), validateRequest, productController.getProductById);

// Admin-only product management
router.post(
  '/',
  authenticate,
  authorize('admin'),
  productCreateRules,
  validateRequest,
  productController.createProduct
);
router.put(
  '/:id',
  authenticate,
  authorize('admin'),
  productUpdateRules,
  validateRequest,
  productController.updateProduct
);
router.delete(
  '/:id',
  authenticate,
  authorize('admin'),
  idParamRule('id'),
  validateRequest,
  productController.deleteProduct
);

module.exports = router;
