const cartModel = require('../models/cartModel');

async function getCart(userId) {
  return cartModel.getCartByUserId(userId);
}

async function addItemToCart(userId, productId, quantity = 1, variant = {}) {
  return cartModel.addItem(userId, productId, quantity, variant);
}

async function updateCartItem(userId, itemId, quantity) {
  return cartModel.updateItemQuantity(userId, itemId, quantity);
}

async function removeCartItem(userId, itemId) {
  return cartModel.removeItem(userId, itemId);
}

module.exports = {
  getCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
};
