const express = require('express');
const categoryController = require('../controllers/categoryController');
const validateRequest = require('../middleware/validateRequest');
const { idParamRule } = require('../utils/validators');

const router = express.Router();

router.get('/', categoryController.getCategories);
router.get('/:id', idParamRule('id'), validateRequest, categoryController.getCategoryById);

module.exports = router;
