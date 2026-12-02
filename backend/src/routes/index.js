const express = require('express');
const authRoutes = require('./authRoutes');
const productRoutes = require('./productRoutes');
const categoryRoutes = require('./categoryRoutes');
const cartRoutes = require('./cartRoutes');
const orderRoutes = require('./orderRoutes');
const { testConnection } = require('../config/db');

const router = express.Router();

router.get('/health', async (_req, res) => {
  try {
    const dbStatus = await testConnection();
    res.status(200).json({
      success: true,
      status: 'ok',
      service: 'smartmart-api',
      database: 'connected',
      timestamp: dbStatus.current_time,
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      service: 'smartmart-api',
      database: 'disconnected',
      message: err.message,
    });
  }
});

router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/categories', categoryRoutes);
router.use('/cart', cartRoutes);
router.use('/orders', orderRoutes);

module.exports = router;
