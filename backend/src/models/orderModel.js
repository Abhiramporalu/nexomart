const crypto = require('crypto');
const { query, withTransaction } = require('../config/db');
const ApiError = require('../utils/ApiError');

const FREE_SHIPPING_THRESHOLD = 999;
const STANDARD_SHIPPING_FEE = 99;

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SM-${datePart}-${randomPart}`;
}

function computeShippingFee(subtotal) {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) return 0;
  return STANDARD_SHIPPING_FEE;
}

async function hydrateOrders(orders) {
  if (orders.length === 0) return [];
  const orderIds = orders.map((o) => o.id);
  const itemsRes = await query(
    `SELECT id, order_id, product_id, product_name, product_image,
            selected_size, selected_color, unit_price::float AS unit_price,
            quantity, line_total::float AS line_total, created_at
     FROM order_items
     WHERE order_id = ANY($1::int[])
     ORDER BY id ASC`,
    [orderIds]
  );

  const itemsByOrderId = new Map();
  for (const item of itemsRes.rows) {
    if (!itemsByOrderId.has(item.order_id)) {
      itemsByOrderId.set(item.order_id, []);
    }
    itemsByOrderId.get(item.order_id).push(item);
  }

  return orders.map((order) => ({
    ...order,
    subtotal: Number(order.subtotal),
    shipping_fee: Number(order.shipping_fee),
    discount_savings: Number(order.discount_savings),
    total_amount: Number(order.total_amount),
    items: itemsByOrderId.get(order.id) || [],
  }));
}

async function createOrderFromCart(userId, payload) {
  const createdOrderId = await withTransaction(async (client) => {
    const cartRes = await client.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
    if (cartRes.rowCount === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }
    const cartId = cartRes.rows[0].id;

    // Lock referenced product rows FOR UPDATE to prevent race conditions on stock_quantity
    const itemsRes = await client.query(
      `SELECT
         ci.id AS cart_item_id,
         ci.product_id,
         ci.quantity,
         ci.selected_size,
         ci.selected_color,
         p.name AS product_name,
         COALESCE(NULLIF(p.color_images->>ci.selected_color, ''), p.image_url) AS product_image,
         p.price::float AS price,
         CASE WHEN p.discount_price IS NOT NULL THEN p.discount_price::float ELSE NULL END AS discount_price,
         COALESCE(p.discount_price, p.price)::float AS unit_price,
         p.stock_quantity
       FROM cart_items ci
       INNER JOIN products p ON p.id = ci.product_id
       WHERE ci.cart_id = $1
       ORDER BY ci.id ASC
       FOR UPDATE OF p`,
      [cartId]
    );

    if (itemsRes.rowCount === 0) {
      throw new ApiError(400, 'Your shopping cart is empty.');
    }

    let subtotal = 0;
    let originalTotal = 0;

    for (const item of itemsRes.rows) {
      if (item.stock_quantity < item.quantity) {
        throw new ApiError(
          400,
          `Insufficient stock for "${item.product_name}". Only ${item.stock_quantity} left.`
        );
      }
      subtotal += item.unit_price * item.quantity;
      originalTotal += item.price * item.quantity;
    }

    subtotal = Number(subtotal.toFixed(2));
    const discountSavings = Number(Math.max(0, originalTotal - subtotal).toFixed(2));
    const shippingFee = computeShippingFee(subtotal);
    const totalAmount = Number((subtotal + shippingFee).toFixed(2));
    const paymentMethod = payload.payment_method || 'cod';
    const paymentStatus = paymentMethod === 'cod' ? 'pending' : 'paid';
    const orderNumber = generateOrderNumber();

    const orderInsertRes = await client.query(
      `INSERT INTO orders (
         order_number, user_id, status, payment_method, payment_status,
         shipping_name, shipping_phone, shipping_address,
         shipping_city, shipping_state, shipping_postal_code,
         subtotal, shipping_fee, discount_savings, total_amount
       )
       VALUES ($1, $2, 'confirmed', $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING id`,
      [
        orderNumber,
        userId,
        paymentMethod,
        paymentStatus,
        payload.shipping_name.trim(),
        payload.shipping_phone.trim(),
        payload.shipping_address.trim(),
        payload.shipping_city.trim(),
        payload.shipping_state.trim(),
        payload.shipping_postal_code.trim(),
        subtotal,
        shippingFee,
        discountSavings,
        totalAmount,
      ]
    );

    const orderId = orderInsertRes.rows[0].id;

    for (const item of itemsRes.rows) {
      const lineTotal = Number((item.unit_price * item.quantity).toFixed(2));
      await client.query(
        `INSERT INTO order_items (
           order_id, product_id, product_name, product_image,
           selected_size, selected_color, unit_price, quantity, line_total
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.product_image,
          item.selected_size || '',
          item.selected_color || '',
          item.unit_price,
          item.quantity,
          lineTotal,
        ]
      );

      await client.query(
        'UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    await client.query('DELETE FROM cart_items WHERE cart_id = $1', [cartId]);

    return orderId;
  });

  return findByIdForUser(userId, createdOrderId);
}

async function findByUserId(userId) {
  const result = await query(
    `SELECT * FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId]
  );
  return hydrateOrders(result.rows);
}

async function findByIdForUser(userId, orderId, isAdmin = false) {
  const result = isAdmin
    ? await query('SELECT * FROM orders WHERE id = $1', [orderId])
    : await query('SELECT * FROM orders WHERE id = $1 AND user_id = $2', [orderId, userId]);

  if (result.rowCount === 0) {
    return null;
  }

  const hydrated = await hydrateOrders(result.rows);
  return hydrated[0];
}

module.exports = {
  createOrderFromCart,
  findByUserId,
  findByIdForUser,
};
