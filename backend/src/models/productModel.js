//PM
const { query } = require('../config/db');

const PRODUCT_SELECT = `
  p.id,
  p.name,
  p.description,
  p.price::float AS price,
  CASE WHEN p.discount_price IS NOT NULL THEN p.discount_price::float ELSE NULL END AS discount_price,
  COALESCE(p.discount_price, p.price)::float AS effective_price,
  p.stock_quantity,
  p.category_id,
  c.name AS category_name,
  p.image_url,
  p.rating::float AS rating,
  p.review_count,
  p.is_featured,
  COALESCE(p.available_sizes, '{}') AS available_sizes,
  COALESCE(p.available_colors, '{}') AS available_colors,
  COALESCE(p.color_images, '{}'::jsonb) AS color_images,
  p.created_at,
  p.updated_at
`;

function resolveOrderClause(sort) {
  switch (sort) {
    case 'price_asc':
      return 'COALESCE(p.discount_price, p.price) ASC, p.id DESC';
    case 'price_desc':
      return 'COALESCE(p.discount_price, p.price) DESC, p.id DESC';
    case 'rating':
      return 'p.rating DESC, p.review_count DESC, p.id DESC';
    case 'newest':
    default:
      return 'p.created_at DESC, p.id DESC';
  }
}

async function findAll({
  page = 1,
  limit = 12,
  categoryId = null,
  search = '',
  sort = 'newest',
  featured = null,
} = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 12));
  const offset = (safePage - 1) * safeLimit;

  const conditions = [];
  const params = [];

  if (categoryId) {
    params.push(Number(categoryId));
    conditions.push(`p.category_id = $${params.length}`);
  }

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR c.name ILIKE $${params.length})`
    );
  }

  if (featured === true || featured === 'true') {
    conditions.push('p.is_featured = TRUE');
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const orderClause = resolveOrderClause(sort);

  const countResult = await query(
    `SELECT COUNT(*)::int AS total
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}`,
    params
  );
  const total = countResult.rows[0].total;

  const dataParams = [...params, safeLimit, offset];
  const rowsResult = await query(
    `SELECT ${PRODUCT_SELECT}
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY ${orderClause}
     LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
    dataParams
  );

  return {
    products: rowsResult.rows,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

async function findById(id) {
  const result = await query(
    `SELECT ${PRODUCT_SELECT}
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function findRelated(categoryId, excludeProductId, limit = 4) {
  const result = await query(
    `SELECT ${PRODUCT_SELECT}
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = $1 AND p.id <> $2
     ORDER BY p.is_featured DESC, p.rating DESC, p.created_at DESC
     LIMIT $3`,
    [categoryId, excludeProductId, limit]
  );
  return result.rows;
}

function normalizeTextArray(input) {
  if (!input) return [];
  const arr = Array.isArray(input) ? input : String(input).split(',');
  return [...new Set(arr.map((v) => String(v).trim()).filter(Boolean))];
}

function normalizeColorImages(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const cleaned = {};
  for (const [color, img] of Object.entries(input)) {
    const key = String(color).trim();
    const val = typeof img === 'string' ? img.trim() : '';
    if (key && val) {
      cleaned[key] = val;
    }
  }
  return cleaned;
}

async function create({
  name,
  description,
  price,
  discount_price = null,
  stock_quantity,
  category_id,
  image_url,
  rating = 4.5,
  review_count = 0,
  is_featured = false,
  available_sizes = [],
  available_colors = [],
  color_images = {},
}) {
  const result = await query(
    `INSERT INTO products (
       name, description, price, discount_price, stock_quantity,
       category_id, image_url, rating, review_count, is_featured,
       available_sizes, available_colors, color_images
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
     RETURNING id`,
    [
      name,
      description,
      price,
      discount_price === '' || discount_price === undefined ? null : discount_price,
      stock_quantity,
      category_id,
      image_url,
      rating,
      review_count,
      Boolean(is_featured),
      normalizeTextArray(available_sizes),
      normalizeTextArray(available_colors),
      JSON.stringify(normalizeColorImages(color_images)),
    ]
  );

  return findById(result.rows[0].id);
}

async function update(id, fields) {
  const allowed = [
    'name',
    'description',
    'price',
    'discount_price',
    'stock_quantity',
    'category_id',
    'image_url',
    'rating',
    'review_count',
    'is_featured',
    'available_sizes',
    'available_colors',
    'color_images',
  ];

  const updates = [];
  const params = [];

  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(fields, key) && fields[key] !== undefined) {
      let value = fields[key];
      if (key === 'discount_price' && value === '') {
        value = null;
      }
      if (key === 'available_sizes' || key === 'available_colors') {
        value = normalizeTextArray(value);
      }
      if (key === 'color_images') {
        value = JSON.stringify(normalizeColorImages(value));
      }
      params.push(value);
      updates.push(`${key} = $${params.length}`);
    }
  }

  if (updates.length === 0) {
    return findById(id);
  }

  params.push(id);
  const result = await query(
    `UPDATE products
     SET ${updates.join(', ')}
     WHERE id = $${params.length}
     RETURNING id`,
    params
  );

  if (result.rowCount === 0) {
    return null;
  }

  return findById(result.rows[0].id);
}

async function remove(id) {
  const result = await query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);
  return result.rowCount > 0;
}

module.exports = {
  findAll,
  findById,
  findRelated,
  create,
  update,
  remove,
};
