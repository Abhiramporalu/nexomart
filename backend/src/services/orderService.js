const orderModel = require('../models/orderModel');
const ApiError = require('../utils/ApiError');

async function placeOrder(userId, payload) {
  return orderModel.createOrderFromCart(userId, payload);
}

async function getUserOrders(userId) {
  return orderModel.findByUserId(userId);
}

async function getOrderById(userId, orderId, isAdmin = false) {
  const order = await orderModel.findByIdForUser(userId, orderId, isAdmin);
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }
  return order;
}

module.exports = {
  placeOrder,
  getUserOrders,
  getOrderById,
};
