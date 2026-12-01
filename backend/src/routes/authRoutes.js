const express = require('express');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const validateRequest = require('../middleware/validateRequest');
const { registerRules, loginRules } = require('../utils/validators');

const router = express.Router();

router.post('/register', authLimiter, registerRules, validateRequest, authController.register);
router.post('/login', authLimiter, loginRules, validateRequest, authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticate, authController.getMe);

module.exports = router;
