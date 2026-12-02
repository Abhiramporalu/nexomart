const orderService = require('../services/orderService');
const asyncHandler = require('../utils/asyncHandler');

const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.placeOrder(req.user.id, req.body);
  res.status(201).json({
    success: true,
    message: 'Order placed successfully.',
    data: { order },
  });
});

const getOrders = asyncHandler(async (req, res) => {
  const orders = await orderService.getUserOrders(req.user.id);
  res.status(200).json({
    success: true,
    data: { orders },
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(
    req.user.id,
    Number(req.params.id),
    req.user.role === 'admin'
  );
  res.status(200).json({
    success: true,
    data: { order },
  });
});

module.exports = {
  createOrder,
  getOrders,
  getOrderById,
};
