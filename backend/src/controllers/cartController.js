const cartService = require('../services/cartService');
const asyncHandler = require('../utils/asyncHandler');

const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user.id);
  res.status(200).json({
    success: true,
    data: { cart },
  });
});

const addToCart = asyncHandler(async (req, res) => {
  const productId = Number(req.body.product_id);
  const quantity = req.body.quantity ? Number(req.body.quantity) : 1;
  const selected_size = req.body.selected_size || '';
  const selected_color = req.body.selected_color || '';
  const cart = await cartService.addItemToCart(req.user.id, productId, quantity, {
    selected_size,
    selected_color,
  });

  res.status(200).json({
    success: true,
    message: 'Item added to cart.',
    data: { cart },
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  const quantity = Number(req.body.quantity);
  const cart = await cartService.updateCartItem(req.user.id, itemId, quantity);

  res.status(200).json({
    success: true,
    message: 'Cart item updated.',
    data: { cart },
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const itemId = Number(req.params.itemId);
  const cart = await cartService.removeCartItem(req.user.id, itemId);

  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    data: { cart },
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
};
