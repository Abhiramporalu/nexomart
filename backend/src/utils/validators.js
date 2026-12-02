const { body, param, query } = require('express-validator');

const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
const DATA_IMAGE_REGEX = /^data:image\/(png|jpe?g|webp|gif|avif);base64,[A-Za-z0-9+/=]+$/i;

function isValidImageValue(value) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (DATA_IMAGE_REGEX.test(trimmed)) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function validateColorImagesMap(value) {
  if (value === undefined || value === null) return true;
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw new Error('color_images must be an object mapping colour names to image URLs.');
  }
  for (const [color, img] of Object.entries(value)) {
    if (!color.trim()) {
      throw new Error('Colour name in color_images cannot be empty.');
    }
    if (img !== null && img !== '' && !isValidImageValue(img)) {
      throw new Error(`Invalid image URL or uploaded image for colour "${color}".`);
    }
  }
  return true;
}

const registerRules = [
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Full name must be between 2 and 120 characters.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('phone')
    .optional({ values: 'falsy' })
    .trim()
    .matches(/^[+\d\s()-]{7,25}$/)
    .withMessage('Phone number must be 7-25 characters and contain valid digits or symbols.'),
  body('password')
    .notEmpty()
    .withMessage('Password is required.')
    .matches(PASSWORD_POLICY_REGEX)
    .withMessage(
      'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.'
    ),
  body('confirm_password')
    .optional()
    .custom((value, { req }) => {
      if (value !== undefined && value !== req.body.password) {
        throw new Error('Password and confirm password do not match.');
      }
      return true;
    }),
];

const loginRules = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required.')
    .isEmail()
    .withMessage('Please provide a valid email address.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
];

const productCreateRules = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required.')
    .isLength({ min: 2, max: 180 })
    .withMessage('Product name must be between 2 and 180 characters.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Product description is required.')
    .isLength({ min: 10 })
    .withMessage('Product description must be at least 10 characters.'),
  body('price')
    .notEmpty()
    .withMessage('Price is required.')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number.'),
  body('discount_price')
    .optional({ nullable: true, values: 'falsy' })
    .isFloat({ min: 0 })
    .withMessage('Discount price must be a non-negative number.')
    .custom((value, { req }) => {
      if (value !== null && value !== undefined && Number(value) > Number(req.body.price)) {
        throw new Error('Discount price cannot exceed regular price.');
      }
      return true;
    }),
  body('stock_quantity')
    .notEmpty()
    .withMessage('Stock quantity is required.')
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer.'),
  body('category_id')
    .notEmpty()
    .withMessage('Category ID is required.')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer.'),
  body('image_url')
    .trim()
    .notEmpty()
    .withMessage('Product image is required.')
    .custom((val) => {
      if (!isValidImageValue(val)) {
        throw new Error('Product image must be a valid HTTP/HTTPS URL or uploaded image file.');
      }
      return true;
    }),
  body('rating')
    .optional()
    .isFloat({ min: 0, max: 5 })
    .withMessage('Rating must be between 0 and 5.'),
  body('review_count')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Review count must be a non-negative integer.'),
  body('is_featured').optional().isBoolean().withMessage('is_featured must be a boolean.'),
  body('available_sizes')
    .optional()
    .isArray()
    .withMessage('available_sizes must be an array of strings.'),
  body('available_colors')
    .optional()
    .isArray()
    .withMessage('available_colors must be an array of strings.'),
  body('color_images').optional().custom(validateColorImagesMap),
];

const productUpdateRules = [
  param('id').isInt({ min: 1 }).withMessage('Invalid product ID.'),
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 180 })
    .withMessage('Product name must be between 2 and 180 characters.'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10 })
    .withMessage('Product description must be at least 10 characters.'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be non-negative.'),
  body('discount_price')
    .optional({ nullable: true })
    .custom((value) => {
      if (value !== null && value !== '' && (Number.isNaN(Number(value)) || Number(value) < 0)) {
        throw new Error('Discount price must be null or a non-negative number.');
      }
      return true;
    }),
  body('stock_quantity')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock quantity must be a non-negative integer.'),
  body('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer.'),
  body('image_url')
    .optional()
    .trim()
    .custom((val) => {
      if (!isValidImageValue(val)) {
        throw new Error('Product image must be a valid HTTP/HTTPS URL or uploaded image file.');
      }
      return true;
    }),
  body('rating').optional().isFloat({ min: 0, max: 5 }).withMessage('Rating must be between 0 and 5.'),
  body('review_count')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Review count must be a non-negative integer.'),
  body('is_featured').optional().isBoolean().withMessage('is_featured must be a boolean.'),
  body('available_sizes')
    .optional()
    .isArray()
    .withMessage('available_sizes must be an array of strings.'),
  body('available_colors')
    .optional()
    .isArray()
    .withMessage('available_colors must be an array of strings.'),
  body('color_images').optional().custom(validateColorImagesMap),
];

const idParamRule = (paramName = 'id') => [
  param(paramName).isInt({ min: 1 }).withMessage(`Invalid ${paramName}.`),
];

const searchQueryRules = [
  query('query').trim().notEmpty().withMessage('Search query parameter is required.'),
];

const addToCartRules = [
  body('product_id')
    .notEmpty()
    .withMessage('product_id is required.')
    .isInt({ min: 1 })
    .withMessage('product_id must be a positive integer.'),
  body('quantity')
    .optional()
    .isInt({ min: 1, max: 99 })
    .withMessage('Quantity must be between 1 and 99.'),
  body('selected_size')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected size must be 50 characters or fewer.'),
  body('selected_color')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Selected color must be 50 characters or fewer.'),
];

const updateCartItemRules = [
  param('itemId').isInt({ min: 1 }).withMessage('Invalid cart item ID.'),
  body('quantity')
    .notEmpty()
    .withMessage('Quantity is required.')
    .isInt({ min: 1, max: 99 })
    .withMessage('Quantity must be between 1 and 99.'),
];

const createOrderRules = [
  body('shipping_name')
    .trim()
    .notEmpty()
    .withMessage('Recipient full name is required.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Recipient name must be between 2 and 120 characters.'),
  body('shipping_phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required for delivery updates.')
    .matches(/^[+\d\s()-]{7,25}$/)
    .withMessage('Please enter a valid phone number.'),
  body('shipping_address')
    .trim()
    .notEmpty()
    .withMessage('Street address is required.')
    .isLength({ min: 5, max: 500 })
    .withMessage('Please enter a complete street address.'),
  body('shipping_city')
    .trim()
    .notEmpty()
    .withMessage('City is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('City must be between 2 and 80 characters.'),
  body('shipping_state')
    .trim()
    .notEmpty()
    .withMessage('State is required.')
    .isLength({ min: 2, max: 80 })
    .withMessage('State must be between 2 and 80 characters.'),
  body('shipping_postal_code')
    .trim()
    .notEmpty()
    .withMessage('PIN / Postal code is required.')
    .isLength({ min: 4, max: 20 })
    .withMessage('PIN / Postal code must be between 4 and 20 characters.'),
  body('payment_method')
    .optional()
    .isIn(['cod', 'upi', 'card'])
    .withMessage('Payment method must be cod, upi, or card.'),
];

module.exports = {
  PASSWORD_POLICY_REGEX,
  registerRules,
  loginRules,
  productCreateRules,
  productUpdateRules,
  idParamRule,
  searchQueryRules,
  addToCartRules,
  updateCartItemRules,
  createOrderRules,
};
