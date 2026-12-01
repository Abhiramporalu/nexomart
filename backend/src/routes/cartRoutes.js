const express = require('express');
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const {
  addToCartRules,
  updateCartItemRules,
  idParamRule,
} = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/', addToCartRules, validateRequest, cartController.addToCart);
router.put('/:itemId', updateCartItemRules, validateRequest, cartController.updateCartItem);
router.delete('/:itemId', idParamRule('itemId'), validateRequest, cartController.removeCartItem);

module.exports = router;
