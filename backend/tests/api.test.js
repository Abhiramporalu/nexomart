const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const bcrypt = require('bcrypt');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-key-minimum-32-chars';

const db = require('../src/config/db');
const app = require('../src/app');

// Lightweight stateful PostgreSQL mock implementing parameterized queries used by models
function createMockPool() {
  let userSeq = 1;
  let productSeq = 1;
  let cartSeq = 1;
  let cartItemSeq = 1;
  let orderSeq = 1;
  let orderItemSeq = 1;

  const state = {
    users: [],
    orders: [],
    order_items: [],
    categories: [
      {
        id: 1,
        name: 'Electronics',
        description: 'Tech & gadgets',
        image_url: 'https://example.com/electronics.jpg',
        created_at: new Date().toISOString(),
      },
      {
        id: 2,
        name: 'Fashion',
        description: 'Apparel & sneakers',
        image_url: 'https://example.com/fashion.jpg',
        created_at: new Date().toISOString(),
      },
    ],
    products: [
      {
        id: productSeq++,
        name: 'SmartPhone Pro',
        description: 'Flagship smartphone with OLED screen',
        price: 799.0,
        discount_price: 699.0,
        stock_quantity: 5,
        category_id: 1,
        image_url: 'https://example.com/phone.jpg',
        rating: 4.8,
        review_count: 100,
        is_featured: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      {
        id: productSeq++,
        name: 'Studio Headphones',
        description: 'Wireless ANC over-ear headphones',
        price: 250.0,
        discount_price: null,
        stock_quantity: 12,
        category_id: 1,
        image_url: 'https://example.com/headphones.jpg',
        rating: 4.7,
        review_count: 60,
        is_featured: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    ],
    carts: [],
    cart_items: [],
  };

  async function executeQuery(sql, params = []) {
    const normalized = sql.replace(/\s+/g, ' ').trim();

    if (normalized.startsWith('BEGIN') || normalized.startsWith('COMMIT') || normalized.startsWith('ROLLBACK')) {
      return { rows: [], rowCount: 0 };
    }

    if (normalized.startsWith('SELECT NOW()')) {
      return { rows: [{ current_time: new Date().toISOString() }], rowCount: 1 };
    }

    // Users
    if (normalized.includes('FROM users WHERE LOWER(email) = LOWER($1)')) {
      const found = state.users.filter((u) => u.email.toLowerCase() === String(params[0]).toLowerCase());
      return { rows: found, rowCount: found.length };
    }
    if (normalized.includes('FROM users WHERE id = $1')) {
      const found = state.users
        .filter((u) => u.id === Number(params[0]))
        .map(({ password_hash: _p, ...rest }) => rest);
      return { rows: found, rowCount: found.length };
    }
    if (normalized.startsWith('INSERT INTO users')) {
      const user = {
        id: userSeq++,
        full_name: params[0],
        email: String(params[1]).toLowerCase(),
        phone: params[2],
        password_hash: params[3],
        role: params[4],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.users.push(user);
      const { password_hash: _p, ...publicUser } = user;
      return { rows: [publicUser], rowCount: 1 };
    }

    // Categories
    if (normalized.includes('FROM categories c') && normalized.includes('WHERE c.id = $1')) {
      const cat = state.categories.find((c) => c.id === Number(params[0]));
      if (!cat) return { rows: [], rowCount: 0 };
      const count = state.products.filter((p) => p.category_id === cat.id).length;
      return { rows: [{ ...cat, product_count: count }], rowCount: 1 };
    }
    if (normalized.includes('FROM categories c')) {
      const rows = state.categories.map((c) => ({
        ...c,
        product_count: state.products.filter((p) => p.category_id === c.id).length,
      }));
      return { rows, rowCount: rows.length };
    }

    // Products count
    if (normalized.startsWith('SELECT COUNT(*)::int AS total FROM products p')) {
      let filtered = [...state.products];
      if (normalized.includes('p.category_id = $1')) {
        filtered = filtered.filter((p) => p.category_id === Number(params[0]));
      } else if (normalized.includes('ILIKE $1')) {
        const term = String(params[0]).replace(/%/g, '').toLowerCase();
        filtered = filtered.filter((p) => {
          const cat = state.categories.find((c) => c.id === p.category_id);
          return (
            p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            (cat && cat.name.toLowerCase().includes(term))
          );
        });
      }
      return { rows: [{ total: filtered.length }], rowCount: 1 };
    }

    // Products list / filter
    if (normalized.includes('FROM products p INNER JOIN categories c') && normalized.includes('LIMIT')) {
      let filtered = [...state.products];
      if (normalized.includes('p.category_id = $1') && normalized.includes('p.id <> $2')) {
        filtered = filtered.filter(
          (p) => p.category_id === Number(params[0]) && p.id !== Number(params[1])
        );
      } else if (normalized.includes('p.category_id = $1')) {
        filtered = filtered.filter((p) => p.category_id === Number(params[0]));
      } else if (normalized.includes('ILIKE $1')) {
        const term = String(params[0]).replace(/%/g, '').toLowerCase();
        filtered = filtered.filter((p) => {
          const cat = state.categories.find((c) => c.id === p.category_id);
          return (
            p.name.toLowerCase().includes(term) ||
            p.description.toLowerCase().includes(term) ||
            (cat && cat.name.toLowerCase().includes(term))
          );
        });
      }
      const rows = filtered.map((p) => {
        const cat = state.categories.find((c) => c.id === p.category_id);
        return {
          ...p,
          effective_price: p.discount_price ?? p.price,
          category_name: cat ? cat.name : 'Unknown',
        };
      });
      return { rows, rowCount: rows.length };
    }

    // Product by id
    if (normalized.includes('FROM products p INNER JOIN categories c') && normalized.includes('WHERE p.id = $1')) {
      const p = state.products.find((item) => item.id === Number(params[0]));
      if (!p) return { rows: [], rowCount: 0 };
      const cat = state.categories.find((c) => c.id === p.category_id);
      return {
        rows: [
          {
            ...p,
            effective_price: p.discount_price ?? p.price,
            category_name: cat ? cat.name : 'Unknown',
          },
        ],
        rowCount: 1,
      };
    }

    // Create product
    if (normalized.startsWith('INSERT INTO products')) {
      const newProd = {
        id: productSeq++,
        name: params[0],
        description: params[1],
        price: Number(params[2]),
        discount_price: params[3] !== null ? Number(params[3]) : null,
        stock_quantity: Number(params[4]),
        category_id: Number(params[5]),
        image_url: params[6],
        rating: Number(params[7]),
        review_count: Number(params[8]),
        is_featured: Boolean(params[9]),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.products.push(newProd);
      return { rows: [{ id: newProd.id }], rowCount: 1 };
    }

    // Delete product
    if (normalized.startsWith('DELETE FROM products WHERE id = $1')) {
      const idx = state.products.findIndex((p) => p.id === Number(params[0]));
      if (idx === -1) return { rows: [], rowCount: 0 };
      const [removed] = state.products.splice(idx, 1);
      return { rows: [{ id: removed.id }], rowCount: 1 };
    }

    // Product stock check for cart
    if (normalized.startsWith('SELECT id, name, stock_quantity FROM products WHERE id = $1')) {
      const p = state.products.find((item) => item.id === Number(params[0]));
      return { rows: p ? [p] : [], rowCount: p ? 1 : 0 };
    }

    // Cart upsert
    if (normalized.startsWith('INSERT INTO carts')) {
      let cart = state.carts.find((c) => c.user_id === Number(params[0]));
      if (!cart) {
        cart = {
          id: cartSeq++,
          user_id: Number(params[0]),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        state.carts.push(cart);
      }
      return { rows: [cart], rowCount: 1 };
    }

    // Cart items read
    if (normalized.includes('FROM cart_items ci') && normalized.includes('WHERE ci.id = $1 AND c.user_id = $2')) {
      const ci = state.cart_items.find((item) => item.id === Number(params[0]));
      if (!ci) return { rows: [], rowCount: 0 };
      const cart = state.carts.find((c) => c.id === ci.cart_id && c.user_id === Number(params[1]));
      if (!cart) return { rows: [], rowCount: 0 };
      const prod = state.products.find((p) => p.id === ci.product_id);
      return {
        rows: [{ id: ci.id, cart_id: ci.cart_id, product_id: ci.product_id, name: prod.name, stock_quantity: prod.stock_quantity }],
        rowCount: 1,
      };
    }

    if (normalized.includes('FROM cart_items ci INNER JOIN products p')) {
      const rows = state.cart_items
        .filter((ci) => ci.cart_id === Number(params[0]))
        .map((ci) => {
          const p = state.products.find((prod) => prod.id === ci.product_id);
          const cat = state.categories.find((c) => c.id === p.category_id);
          return {
            ...ci,
            name: p.name,
            image_url: p.image_url,
            price: p.price,
            discount_price: p.discount_price,
            unit_price: p.discount_price ?? p.price,
            stock_quantity: p.stock_quantity,
            category_name: cat.name,
          };
        });
      return { rows, rowCount: rows.length };
    }

    if (normalized.startsWith('SELECT id, quantity FROM cart_items WHERE cart_id = $1 AND product_id = $2')) {
      const size = params[2] || '';
      const color = params[3] || '';
      const ci = state.cart_items.find(
        (item) =>
          item.cart_id === Number(params[0]) &&
          item.product_id === Number(params[1]) &&
          (item.selected_size || '') === size &&
          (item.selected_color || '') === color
      );
      return { rows: ci ? [ci] : [], rowCount: ci ? 1 : 0 };
    }

    if (normalized.startsWith('INSERT INTO cart_items')) {
      const ci = {
        id: cartItemSeq++,
        cart_id: Number(params[0]),
        product_id: Number(params[1]),
        quantity: Number(params[2]),
        selected_size: params[3] || '',
        selected_color: params[4] || '',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.cart_items.push(ci);
      return { rows: [ci], rowCount: 1 };
    }

    if (normalized.startsWith('UPDATE cart_items SET quantity = $1 WHERE id = $2')) {
      const ci = state.cart_items.find((item) => item.id === Number(params[1]));
      if (ci) ci.quantity = Number(params[0]);
      return { rows: ci ? [ci] : [], rowCount: ci ? 1 : 0 };
    }

    if (normalized.startsWith('DELETE FROM cart_items ci')) {
      const itemId = Number(params[0]);
      const userId = Number(params[1]);
      const idx = state.cart_items.findIndex((ci) => {
        const cart = state.carts.find((c) => c.id === ci.cart_id && c.user_id === userId);
        return ci.id === itemId && Boolean(cart);
      });
      if (idx === -1) return { rows: [], rowCount: 0 };
      const [removed] = state.cart_items.splice(idx, 1);
      return { rows: [{ id: removed.id }], rowCount: 1 };
    }

    // Orders
    if (normalized.startsWith('SELECT id FROM carts WHERE user_id = $1')) {
      const cart = state.carts.find((c) => c.user_id === Number(params[0]));
      return { rows: cart ? [{ id: cart.id }] : [], rowCount: cart ? 1 : 0 };
    }

    if (normalized.includes('FROM cart_items ci INNER JOIN products p ON p.id = ci.product_id WHERE ci.cart_id = $1')) {
      const rows = state.cart_items
        .filter((ci) => ci.cart_id === Number(params[0]))
        .map((ci) => {
          const p = state.products.find((prod) => prod.id === ci.product_id);
          return {
            cart_item_id: ci.id,
            product_id: ci.product_id,
            quantity: ci.quantity,
            selected_size: ci.selected_size || '',
            selected_color: ci.selected_color || '',
            product_name: p.name,
            product_image: p.image_url,
            price: p.price,
            discount_price: p.discount_price,
            unit_price: p.discount_price ?? p.price,
            stock_quantity: p.stock_quantity,
          };
        });
      return { rows, rowCount: rows.length };
    }

    if (normalized.startsWith('INSERT INTO orders')) {
      const order = {
        id: orderSeq++,
        order_number: params[0],
        user_id: Number(params[1]),
        status: 'confirmed',
        payment_method: params[2],
        payment_status: params[3],
        shipping_name: params[4],
        shipping_phone: params[5],
        shipping_address: params[6],
        shipping_city: params[7],
        shipping_state: params[8],
        shipping_postal_code: params[9],
        subtotal: Number(params[10]),
        shipping_fee: Number(params[11]),
        discount_savings: Number(params[12]),
        total_amount: Number(params[13]),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      state.orders.push(order);
      return { rows: [{ id: order.id }], rowCount: 1 };
    }

    if (normalized.startsWith('INSERT INTO order_items')) {
      const oi = {
        id: orderItemSeq++,
        order_id: Number(params[0]),
        product_id: Number(params[1]),
        product_name: params[2],
        product_image: params[3],
        selected_size: params[4],
        selected_color: params[5],
        unit_price: Number(params[6]),
        quantity: Number(params[7]),
        line_total: Number(params[8]),
        created_at: new Date().toISOString(),
      };
      state.order_items.push(oi);
      return { rows: [oi], rowCount: 1 };
    }

    if (normalized.startsWith('UPDATE products SET stock_quantity = stock_quantity - $1 WHERE id = $2')) {
      const p = state.products.find((prod) => prod.id === Number(params[1]));
      if (p) p.stock_quantity -= Number(params[0]);
      return { rows: p ? [p] : [], rowCount: p ? 1 : 0 };
    }

    if (normalized.startsWith('DELETE FROM cart_items WHERE cart_id = $1')) {
      state.cart_items = state.cart_items.filter((ci) => ci.cart_id !== Number(params[0]));
      return { rows: [], rowCount: 0 };
    }

    if (normalized.startsWith('SELECT * FROM orders WHERE user_id = $1')) {
      const rows = state.orders.filter((o) => o.user_id === Number(params[0]));
      return { rows, rowCount: rows.length };
    }

    if (normalized.startsWith('SELECT * FROM orders WHERE id = $1 AND user_id = $2')) {
      const rows = state.orders.filter(
        (o) => o.id === Number(params[0]) && o.user_id === Number(params[1])
      );
      return { rows, rowCount: rows.length };
    }

    if (normalized.includes('FROM order_items WHERE order_id = ANY($1::int[])')) {
      const ids = params[0] || [];
      const rows = state.order_items.filter((oi) => ids.includes(oi.order_id));
      return { rows, rowCount: rows.length };
    }

    throw new Error(`Unhandled mock SQL query: ${normalized}`);
  }

  return {
    state,
    query: executeQuery,
    connect: async () => ({
      query: executeQuery,
      release: () => {},
    }),
    end: async () => {},
  };
}

describe('SmartMart REST API', () => {
  let mockPool;
  let customerToken;
  let adminToken;
  let cartItemId;

  before(async () => {
    mockPool = createMockPool();
    // Pre-seed an admin user
    const adminHash = await bcrypt.hash('Admin@SmartMart2026!', 10);
    mockPool.state.users.push({
      id: 99,
      full_name: 'Admin User',
      email: 'admin@smartmart.com',
      phone: null,
      password_hash: adminHash,
      role: 'admin',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    db.setPool(mockPool);
  });

  after(async () => {
    await db.closePool();
  });

  it('GET /api/health returns database connected', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.database, 'connected');
  });

  it('POST /api/auth/register validates password policy and registers customer', async () => {
    const weakRes = await request(app).post('/api/auth/register').send({
      full_name: 'Jane Doe',
      email: 'jane@example.com',
      password: 'weak',
    });
    assert.equal(weakRes.status, 400);

    const res = await request(app).post('/api/auth/register').send({
      full_name: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+1 555 0100',
      password: 'Password@123',
      confirm_password: 'Password@123',
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.user.email, 'jane@example.com');
    assert.equal(res.body.data.user.password_hash, undefined);
    customerToken = res.body.data.token;
    assert.ok(customerToken);

    const dupRes = await request(app).post('/api/auth/register').send({
      full_name: 'Jane Duplicate',
      email: 'jane@example.com',
      password: 'Password@123',
      confirm_password: 'Password@123',
    });
    assert.equal(dupRes.status, 409);
  });

  it('POST /api/auth/login and GET /api/auth/me authenticate properly', async () => {
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'jane@example.com',
      password: 'Password@123',
    });
    assert.equal(loginRes.status, 200);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.full_name, 'Jane Doe');
  });

  it('GET /api/products, /search, /category/:id, and /:id return expected data', async () => {
    const listRes = await request(app).get('/api/products');
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.products.length, 2);

    const searchRes = await request(app).get('/api/products/search?query=SmartPhone');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.data.products.length, 1);
    assert.equal(searchRes.body.data.products[0].name, 'SmartPhone Pro');

    const catRes = await request(app).get('/api/products/category/1');
    assert.equal(catRes.status, 200);
    assert.equal(catRes.body.data.products.length, 2);

    const detailRes = await request(app).get('/api/products/1');
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.product.id, 1);
    assert.equal(detailRes.body.data.related.length, 1);
  });

  it('Admin routes enforce RBAC (customer gets 403, admin gets 201/200)', async () => {
    const forbiddenRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Unauthorized Item',
        description: 'Should be blocked for customer role',
        price: 50,
        stock_quantity: 10,
        category_id: 1,
        image_url: 'https://example.com/item.jpg',
      });
    assert.equal(forbiddenRes.status, 403);

    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@smartmart.com',
      password: 'Admin@SmartMart2026!',
    });
    adminToken = adminLogin.body.data.token;

    const createRes = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Wireless Charger Pad',
        description: 'Fast 15W Qi2 magnetic charging stand',
        price: 49.99,
        discount_price: 39.99,
        stock_quantity: 25,
        category_id: 1,
        image_url: 'https://example.com/charger.jpg',
      });
    assert.equal(createRes.status, 201);
    const createdId = createRes.body.data.product.id;

    const deleteRes = await request(app)
      .delete(`/api/products/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deleteRes.status, 200);
  });

  it('Cart API validates auth, stock limits, updates, and removals', async () => {
    const unauthRes = await request(app).get('/api/cart');
    assert.equal(unauthRes.status, 401);

    const addRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ product_id: 1, quantity: 2 });
    assert.equal(addRes.status, 200);
    assert.equal(addRes.body.data.cart.summary.item_count, 2);
    assert.equal(addRes.body.data.cart.summary.subtotal, 1398);
    cartItemId = addRes.body.data.cart.items[0].id;

    // Exceeding stock_quantity (5) should return 400
    const overStockRes = await request(app)
      .put(`/api/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 10 });
    assert.equal(overStockRes.status, 400);

    const updateRes = await request(app)
      .put(`/api/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ quantity: 3 });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.cart.summary.item_count, 3);

    const removeRes = await request(app)
      .delete(`/api/cart/${cartItemId}`)
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(removeRes.status, 200);
    assert.equal(removeRes.body.data.cart.items.length, 0);
  });

  it('Orders API places order from cart, deducts stock, clears cart, and returns history', async () => {
    // Empty cart should return 400
    const emptyOrderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shipping_name: 'Jane Doe',
        shipping_phone: '+91 98765 43210',
        shipping_address: '221B MG Road, Indiranagar',
        shipping_city: 'Bengaluru',
        shipping_state: 'Karnataka',
        shipping_postal_code: '560038',
        payment_method: 'upi',
      });
    assert.equal(emptyOrderRes.status, 400);

    // Add 2 units of product 1 (stock is 5)
    await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ product_id: 1, quantity: 2, selected_size: '256GB', selected_color: 'Ocean Blue' });

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        shipping_name: 'Jane Doe',
        shipping_phone: '+91 98765 43210',
        shipping_address: '221B MG Road, Indiranagar',
        shipping_city: 'Bengaluru',
        shipping_state: 'Karnataka',
        shipping_postal_code: '560038',
        payment_method: 'upi',
      });
    assert.equal(orderRes.status, 201);
    assert.equal(orderRes.body.data.order.status, 'confirmed');
    assert.equal(orderRes.body.data.order.payment_status, 'paid');
    assert.equal(orderRes.body.data.order.items.length, 1);
    assert.equal(orderRes.body.data.order.items[0].selected_color, 'Ocean Blue');

    // Stock deducted from 5 to 3
    const prodRes = await request(app).get('/api/products/1');
    assert.equal(prodRes.body.data.product.stock_quantity, 3);

    // Cart cleared
    const cartAfter = await request(app)
      .get('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(cartAfter.body.data.cart.items.length, 0);

    // Order history returns created order
    const listRes = await request(app)
      .get('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.orders.length, 1);
  });
});
