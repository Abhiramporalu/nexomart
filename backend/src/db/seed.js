const bcrypt = require('bcrypt');
const { getPool, closePool } = require('../config/db');
const { env, validateEnv } = require('../config/env');

const CATEGORIES = [
  {
    name: 'Electronics',
    description: 'Smartphones, headphones, laptops, and smart home gadgets engineered for daily life.',
    image_url: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fashion',
    description: 'Modern apparel, footwear, and everyday essentials crafted with sustainable fabrics.',
    image_url: 'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Home & Living',
    description: 'Minimalist furniture, lighting, kitchenware, and cozy decor for modern spaces.',
    image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Fitness & Sports',
    description: 'Smart wearables, training gear, and recovery equipment for active lifestyles.',
    image_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Accessories',
    description: 'Backpacks, watches, sunglasses, and everyday carry tech accessories.',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Beauty & Care',
    description: 'Clean skincare, grooming kits, and wellness essentials for daily routines.',
    image_url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=800&q=80',
  },
];

const PRODUCTS = [
  {
    name: 'AeroPulse Pro Wireless Headphones',
    description:
      'Active noise-canceling over-ear headphones with 45-hour battery life, spatial audio drivers, plush memory-foam ear cushions, and USB-C fast charging.',
    price: 24999,
    discount_price: 18999,
    stock_quantity: 38,
    category: 'Electronics',
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 214,
    is_featured: true,
    available_sizes: ['One Size'],
    available_colors: ['Midnight Black', 'Silver Mist', 'Emerald Green'],
    color_images: {
      'Midnight Black': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
      'Silver Mist': 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=900&q=80',
      'Emerald Green': 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=80',
    },
  },
  {
    name: 'NovaPhone X15 5G Smartphone',
    description:
      '6.7-inch 120Hz OLED display, 256GB storage, triple 50MP AI camera array, all-day 5000mAh battery, and aerospace-grade aluminum frame.',
    price: 74999,
    discount_price: 64999,
    stock_quantity: 22,
    category: 'Electronics',
    image_url: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    review_count: 342,
    is_featured: true,
    available_sizes: ['128GB', '256GB', '512GB'],
    available_colors: ['Obsidian Black', 'Titanium Silver', 'Ocean Blue'],
  },
  {
    name: 'LuminaBook Air 14 Laptop',
    description:
      'Ultra-thin 14-inch workstation with 16GB unified memory, 512GB NVMe SSD, backlit tactile keyboard, and 18-hour battery runtime.',
    price: 99990,
    discount_price: 87990,
    stock_quantity: 14,
    category: 'Electronics',
    image_url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 158,
    is_featured: true,
    available_sizes: ['14-inch / 512GB', '14-inch / 1TB'],
    available_colors: ['Space Gray', 'Starlight Silver'],
  },
  {
    name: 'SoundBar Mini Studio Speaker',
    description:
      'Compact Bluetooth 5.3 desktop speaker featuring dual passive bass radiators, aluminum acoustic grille, and seamless multi-device pairing.',
    price: 11999,
    discount_price: null,
    stock_quantity: 54,
    category: 'Electronics',
    image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 89,
    is_featured: false,
    available_sizes: ['Standard'],
    available_colors: ['Charcoal', 'Matte White', 'Forest Green'],
  },
  {
    name: 'UrbanStride Knit Running Sneakers',
    description:
      'Breathable engineered mesh upper with dual-density EVA midsole cushioning, responsive heel geometry, and high-traction rubber outsole.',
    price: 8999,
    discount_price: 6499,
    stock_quantity: 65,
    category: 'Fashion',
    image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 192,
    is_featured: true,
    available_sizes: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
    available_colors: ['Crimson Red', 'Jet Black', 'Cloud White'],
    color_images: {
      'Crimson Red': 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=80',
      'Jet Black': 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=900&q=80',
      'Cloud White': 'https://images.unsplash.com/photo-1560769629-975ec94e6a86?auto=format&fit=crop&w=900&q=80',
    },
  },
  {
    name: 'NordicWeave Merino Wool Overcoat',
    description:
      'Tailored mid-length coat crafted from ethically sourced merino wool blend with satin interior lining and deep welt pockets.',
    price: 15999,
    discount_price: 12499,
    stock_quantity: 19,
    category: 'Fashion',
    image_url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 74,
    is_featured: false,
    available_sizes: ['S', 'M', 'L', 'XL'],
    available_colors: ['Camel Tan', 'Charcoal', 'Navy Blue'],
  },
  {
    name: 'Heritage Selvedge Denim Jacket',
    description:
      '13oz organic cotton denim jacket featuring antique brass hardware, reinforced felled seams, and a timeless relaxed silhouette.',
    price: 6999,
    discount_price: null,
    stock_quantity: 42,
    category: 'Fashion',
    image_url: 'https://images.unsplash.com/photo-1551537482-f2075a1d41f2?auto=format&fit=crop&w=900&q=80',
    rating: 4.5,
    review_count: 63,
    is_featured: false,
    available_sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    available_colors: ['Indigo Wash', 'Washed Black'],
  },
  {
    name: 'BrewCraft Precision Espresso Maker',
    description:
      '15-bar Italian pump espresso machine with PID temperature control, stainless steel steam wand, and removable 1.8L water reservoir.',
    price: 36999,
    discount_price: 29999,
    stock_quantity: 17,
    category: 'Home & Living',
    image_url: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    review_count: 267,
    is_featured: true,
    available_sizes: ['1.8L Standard'],
    available_colors: ['Brushed Steel', 'Matte Black'],
  },
  {
    name: 'Solstice Ceramic Table Lamp',
    description:
      'Hand-glazed matte stoneware lamp paired with a warm linen drum shade and dimmable 2700K LED bulb included.',
    price: 4999,
    discount_price: 3799,
    stock_quantity: 33,
    category: 'Home & Living',
    image_url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 112,
    is_featured: false,
    available_sizes: ['Small (14")', 'Medium (18")'],
    available_colors: ['Warm Ivory', 'Terracotta', 'Sage Green'],
  },
  {
    name: 'CloudRest Linen Throw Blanket',
    description:
      'Stone-washed French flax linen throw offering year-round breathability, subtle texture, and generous 55x75 inch coverage.',
    price: 3999,
    discount_price: null,
    stock_quantity: 48,
    category: 'Home & Living',
    image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 95,
    is_featured: false,
    available_sizes: ['Single (55x75")', 'Queen (80x90")'],
    available_colors: ['Oatmeal Beige', 'Dusty Rose', 'Slate Gray'],
  },
  {
    name: 'ApexTrack GPS Fitness Watch',
    description:
      'AMOLED multisport smartwatch with dual-band GPS, continuous heart-rate variability tracking, 5ATM waterproofing, and 14-day battery.',
    price: 21999,
    discount_price: 17999,
    stock_quantity: 29,
    category: 'Fitness & Sports',
    image_url: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 184,
    is_featured: true,
    available_sizes: ['42mm', '46mm'],
    available_colors: ['Graphite Black', 'Emerald', 'Coral Orange'],
  },
  {
    name: 'CoreFlex Pro Yoga & Mobility Mat',
    description:
      '6mm high-density natural tree rubber mat with laser-etched alignment lines and superior wet/dry grip.',
    price: 4499,
    discount_price: 3499,
    stock_quantity: 57,
    category: 'Fitness & Sports',
    image_url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 131,
    is_featured: false,
    available_sizes: ['6mm Standard', '8mm Extra Cushion'],
    available_colors: ['Teal', 'Lavender', 'Charcoal'],
  },
  {
    name: 'Chronos Minimalist Automatic Watch',
    description:
      '40mm brushed stainless steel case, sapphire crystal glass, Japanese automatic movement, and Italian vegetable-tanned leather strap.',
    price: 24999,
    discount_price: 19999,
    stock_quantity: 21,
    category: 'Accessories',
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    review_count: 146,
    is_featured: true,
    available_sizes: ['38mm', '40mm', '42mm'],
    available_colors: ['Silver / Brown Strap', 'Rose Gold / Black', 'All Black'],
  },
  {
    name: 'NomadTech Commuter Backpack 24L',
    description:
      'Water-resistant ballistic nylon backpack with suspended 16-inch laptop sleeve, hidden passport pocket, and luggage pass-through.',
    price: 7999,
    discount_price: null,
    stock_quantity: 44,
    category: 'Accessories',
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 119,
    is_featured: false,
    available_sizes: ['20L Compact', '24L Standard'],
    available_colors: ['Stealth Black', 'Olive Green', 'Navy'],
  },
  {
    name: 'Botanica Hydrating Serum Set',
    description:
      'Dermatologist-tested hyaluronic acid, niacinamide, and vitamin C trio formulated for bright, balanced, and deeply hydrated skin.',
    price: 3499,
    discount_price: 2799,
    stock_quantity: 62,
    category: 'Beauty & Care',
    image_url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 205,
    is_featured: true,
    available_sizes: ['3 x 30ml', '3 x 50ml'],
    available_colors: ['Original Botanical'],
  },
  {
    name: 'PureMist Ultrasonic Aroma Diffuser',
    description:
      'Whisper-quiet ceramic essential oil diffuser with warm ambient glow, 4-hour timer modes, and automatic waterless shutoff.',
    price: 2999,
    discount_price: null,
    stock_quantity: 39,
    category: 'Beauty & Care',
    image_url: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80',
    rating: 4.5,
    review_count: 68,
    is_featured: false,
    available_sizes: ['150ml', '300ml'],
    available_colors: ['Matte White', 'Stone Gray', 'Sage'],
  },
];

async function seed() {
  validateEnv();
  const pool = getPool();

  // 1. Upsert categories
  const categoryMap = new Map();
  for (const cat of CATEGORIES) {
    const result = await pool.query(
      `INSERT INTO categories (name, description, image_url)
       VALUES ($1, $2, $3)
       ON CONFLICT (name) DO UPDATE
         SET description = EXCLUDED.description,
             image_url = EXCLUDED.image_url
       RETURNING id, name`,
      [cat.name, cat.description, cat.image_url]
    );
    categoryMap.set(result.rows[0].name, result.rows[0].id);
  }

  // 2. Seed products only if products table is empty (idempotent)
  const existingProducts = await pool.query('SELECT COUNT(*)::int AS count FROM products');
  if (existingProducts.rows[0].count === 0) {
    for (const product of PRODUCTS) {
      const categoryId = categoryMap.get(product.category);
      await pool.query(
        `INSERT INTO products (
           name, description, price, discount_price, stock_quantity,
           category_id, image_url, rating, review_count, is_featured,
           available_sizes, available_colors, color_images
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
        [
          product.name,
          product.description,
          product.price,
          product.discount_price,
          product.stock_quantity,
          categoryId,
          product.image_url,
          product.rating,
          product.review_count,
          product.is_featured,
          product.available_sizes || [],
          product.available_colors || [],
          JSON.stringify(product.color_images || {}),
        ]
      );
    }
    console.log(`Seeded ${PRODUCTS.length} products across ${CATEGORIES.length} categories.`);
  } else {
    for (const product of PRODUCTS) {
      await pool.query(
        `UPDATE products
         SET available_sizes = CASE WHEN array_length(available_sizes, 1) IS NULL THEN $1 ELSE available_sizes END,
             available_colors = CASE WHEN array_length(available_colors, 1) IS NULL THEN $2 ELSE available_colors END,
             color_images = CASE WHEN color_images = '{}'::jsonb THEN $3::jsonb ELSE color_images END
         WHERE name = $4`,
        [
          product.available_sizes || [],
          product.available_colors || [],
          JSON.stringify(product.color_images || {}),
          product.name,
        ]
      );
    }
    console.log(`Products table already contains ${existingProducts.rows[0].count} rows; backfilled missing variants.`);
  }

  // 3. Seed default admin user if not already present
  const adminEmail = env.seedAdminEmail.toLowerCase();
  const existingAdmin = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [adminEmail]);
  if (existingAdmin.rowCount === 0) {
    const passwordHash = await bcrypt.hash(env.seedAdminPassword, 12);
    await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin')`,
      ['SmartMart Administrator', adminEmail, '+1-800-555-0199', passwordHash]
    );
    console.log(`Seeded admin account: ${adminEmail}`);
  } else {
    console.log(`Admin account ${adminEmail} already exists.`);
  }

  // 4. Seed demo customer account if not already present
  const demoEmail = 'demo@smartmart.com';
  const existingDemo = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [demoEmail]);
  if (existingDemo.rowCount === 0) {
    const demoHash = await bcrypt.hash('Demo@SmartMart2026!', 12);
    await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'customer')`,
      ['Alex Morgan', demoEmail, '+1-555-0142', demoHash]
    );
    console.log(`Seeded demo customer account: ${demoEmail}`);
  }

  console.log('Database seeding completed successfully.');
}

if (require.main === module) {
  seed()
    .catch((err) => {
      console.error('Database seeding failed:', err.message);
      process.exitCode = 1;
    })
    .finally(async () => {
      await closePool();
    });
}

module.exports = { seed, CATEGORIES, PRODUCTS };
