const { query, withTransaction } = require('../config/db');
const ApiError = require('../utils/ApiError');
//file
async function ensureCart(userId, client = null) {
  const executor = client || { query };
  const result = await executor.query(
    `INSERT INTO carts (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO UPDATE SET updated_at = NOW()
     RETURNING id, user_id, created_at, updated_at`,
    [userId]
  );
  return result.rows[0];
}

async function getCartByUserId(userId) {
  const cart = await ensureCart(userId);

  const itemsResult = await query(
    `SELECT
       ci.id,
       ci.cart_id,
       ci.product_id,
       ci.quantity,
       ci.selected_size,
       ci.selected_color,
       ci.created_at,
       ci.updated_at,
       p.name,
       COALESCE(NULLIF(p.color_images->>ci.selected_color, ''), p.image_url) AS image_url,
       p.price::float AS price,
       CASE WHEN p.discount_price IS NOT NULL THEN p.discount_price::float ELSE NULL END AS discount_price,
       COALESCE(p.discount_price, p.price)::float AS unit_price,
       p.stock_quantity,
       c.name AS category_name
     FROM cart_items ci
     INNER JOIN products p ON p.id = ci.product_id
     INNER JOIN categories c ON c.id = p.category_id
     WHERE ci.cart_id = $1
     ORDER BY ci.created_at ASC, ci.id ASC`,
    [cart.id]
  );

  let subtotal = 0;
  let originalTotal = 0;
  let totalItems = 0;

  const items = itemsResult.rows.map((row) => {
    const lineTotal = Number((row.unit_price * row.quantity).toFixed(2));
    const originalLineTotal = Number((row.price * row.quantity).toFixed(2));
    subtotal += lineTotal;
    originalTotal += originalLineTotal;
    totalItems += row.quantity;

    return {
      ...row,
      line_total: lineTotal,
    };
  });

  subtotal = Number(subtotal.toFixed(2));
  const discountSavings = Number(Math.max(0, originalTotal - subtotal).toFixed(2));
  const shippingEstimate = subtotal > 0 && subtotal < 999 ? 99 : 0;
  const total = Number((subtotal + shippingEstimate).toFixed(2));

  return {
    id: cart.id,
    user_id: cart.user_id,
    items,
    summary: {
      item_count: totalItems,
      unique_items: items.length,
      subtotal,
      discount_savings: discountSavings,
      shipping_estimate: shippingEstimate,
      total,
    },
  };
}

async function addItem(userId, productId, quantity = 1, { selected_size = '', selected_color = '' } = {}) {
  const normalizedSize = String(selected_size || '').trim();
  const normalizedColor = String(selected_color || '').trim();

  await withTransaction(async (client) => {
    const productRes = await client.query(
      'SELECT id, name, stock_quantity FROM products WHERE id = $1 FOR SHARE',
      [productId]
    );
    if (productRes.rowCount === 0) {
      throw new ApiError(404, 'Product not found.');
    }

    const product = productRes.rows[0];
    if (product.stock_quantity <= 0) {
      throw new ApiError(400, `${product.name} is currently out of stock.`);
    }

    const cart = await ensureCart(userId, client);

    const existingItemRes = await client.query(
      `SELECT id, quantity FROM cart_items
       WHERE cart_id = $1 AND product_id = $2 AND selected_size = $3 AND selected_color = $4`,
      [cart.id, productId, normalizedSize, normalizedColor]
    );

    const existingQty = existingItemRes.rowCount > 0 ? existingItemRes.rows[0].quantity : 0;
    const targetQty = existingQty + quantity;

    if (targetQty > product.stock_quantity) {
      throw new ApiError(
        400,
        `Only ${product.stock_quantity} unit(s) of ${product.name} available in stock.`
      );
    }

    if (existingItemRes.rowCount > 0) {
      await client.query(
        'UPDATE cart_items SET quantity = $1 WHERE id = $2',
        [targetQty, existingItemRes.rows[0].id]
      );
    } else {
      await client.query(
        `INSERT INTO cart_items (cart_id, product_id, quantity, selected_size, selected_color)
         VALUES ($1, $2, $3, $4, $5)`,
        [cart.id, productId, quantity, normalizedSize, normalizedColor]
      );
    }
  });

  return getCartByUserId(userId);
}

async function updateItemQuantity(userId, itemId, quantity) {
  await withTransaction(async (client) => {
    const itemRes = await client.query(
      `SELECT ci.id, ci.cart_id, ci.product_id, p.name, p.stock_quantity
       FROM cart_items ci
       INNER JOIN carts c ON c.id = ci.cart_id
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.id = $1 AND c.user_id = $2`,
      [itemId, userId]
    );

    if (itemRes.rowCount === 0) {
      throw new ApiError(404, 'Cart item not found.');
    }

    const item = itemRes.rows[0];
    if (quantity > item.stock_quantity) {
      throw new ApiError(
        400,
        `Requested quantity exceeds available stock (${item.stock_quantity}) for ${item.name}.`
      );
    }

    await client.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [quantity, itemId]);
  });

  return getCartByUserId(userId);
}

async function removeItem(userId, itemId) {
  const result = await query(
    `DELETE FROM cart_items ci
     USING carts c
     WHERE ci.cart_id = c.id
       AND ci.id = $1
       AND c.user_id = $2
     RETURNING ci.id`,
    [itemId, userId]
  );

  if (result.rowCount === 0) {
    throw new ApiError(404, 'Cart item not found.');
  }

  return getCartByUserId(userId);
}

module.exports = {
  getCartByUserId,
  addItem,
  updateItemQuantity,
  removeItem,
};
