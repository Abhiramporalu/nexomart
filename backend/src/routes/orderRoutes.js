const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateRequest');
const { createOrderRules, idParamRule } = require('../utils/validators');

const router = express.Router();

router.use(authenticate);

router.get('/', orderController.getOrders);
router.get('/:id', idParamRule('id'), validateRequest, orderController.getOrderById);
router.post('/', createOrderRules, validateRequest, orderController.createOrder);

module.exports = router;
