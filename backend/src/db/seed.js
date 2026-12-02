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
    color_images: {},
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
    color_images: {},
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
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'VisionTab Pro 11" Tablet',
    description:
      '11-inch 120Hz Liquid display tablet with octa-core processor, stylus support, quad stereo speakers, and USB-C fast charging.',
    price: 44999,
    discount_price: 39999,
    stock_quantity: 27,
    category: 'Electronics',
    image_url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 118,
    is_featured: false,
    available_sizes: ['128GB Wi-Fi', '256GB Wi-Fi', '512GB 5G'],
    available_colors: ['Space Gray', 'Silver Mist', 'Ocean Blue'],
    color_images: {},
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
    color_images: {},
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
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'PureLoom Supima Cotton Polo',
    description:
      'Breathable long-staple Supima cotton pique polo with tailored collar, mother-of-pearl buttons, and pre-shrunk finish.',
    price: 2499,
    discount_price: 1899,
    stock_quantity: 70,
    category: 'Fashion',
    image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 144,
    is_featured: false,
    available_sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    available_colors: ['Cloud White', 'Navy Blue', 'Emerald Green', 'Crimson Red'],
    color_images: {},
  },
  {
    name: 'TailorCraft Stretch Chino Trousers',
    description:
      'Tapered smart-casual chinos woven from organic cotton twill with 2% elastane stretch for all-day office or weekend comfort.',
    price: 3299,
    discount_price: 2599,
    stock_quantity: 48,
    category: 'Fashion',
    image_url: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 87,
    is_featured: false,
    available_sizes: ['30', '32', '34', '36'],
    available_colors: ['Camel Tan', 'Charcoal', 'Olive Green'],
    color_images: {},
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
    color_images: {},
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
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'NordicOak Minimalist Desk Organizer',
    description:
      'Modular solid wood desk valet with magnetic cable channels, felt-lined phone dock, and pen tray.',
    price: 2799,
    discount_price: 2199,
    stock_quantity: 40,
    category: 'Home & Living',
    image_url: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 78,
    is_featured: false,
    available_sizes: ['Standard', 'Large'],
    available_colors: ['Natural Oak', 'Walnut Brown', 'Matte Black'],
    color_images: {},
  },
  {
    name: 'AeroBreeze Smart Air Purifier',
    description:
      'True HEPA-13 air purifier capturing 99.97% of allergens and PM2.5 particles with whisper-quiet 22dB sleep mode.',
    price: 14999,
    discount_price: 11999,
    stock_quantity: 23,
    category: 'Home & Living',
    image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 164,
    is_featured: false,
    available_sizes: ['Room (350 sq ft)', 'Living Room (600 sq ft)'],
    available_colors: ['Matte White', 'Silver Mist', 'Charcoal'],
    color_images: {},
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
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'PulsePro Deep-Tissue Massage Gun',
    description:
      'Brushless quiet percussion massager with 5 speed levels, LED pressure sensor, and 6-hour rechargeable battery.',
    price: 6999,
    discount_price: 5299,
    stock_quantity: 31,
    category: 'Fitness & Sports',
    image_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 142,
    is_featured: false,
    available_sizes: ['Standard Kit (4 Heads)', 'Pro Kit (6 Heads)'],
    available_colors: ['Matte Black', 'Crimson Red', 'Ocean Blue'],
    color_images: {},
  },
  {
    name: 'HydroSteel Insulated Sports Flask 1L',
    description:
      'Double-wall vacuum insulated 18/8 stainless steel bottle keeping drinks icy cold for 24 hours with leak-proof chug cap.',
    price: 1499,
    discount_price: 1199,
    stock_quantity: 85,
    category: 'Fitness & Sports',
    image_url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 210,
    is_featured: false,
    available_sizes: ['750ml', '1L'],
    available_colors: ['Emerald Green', 'Midnight Black', 'Coral Orange', 'Matte White'],
    color_images: {},
  },
  {
    name: 'TitanGrip Adjustable Dumbbell Pair',
    description:
      'Space-saving dial-adjust cast iron dumbbells with anti-slip knurled chrome handles and heavy-duty storage trays.',
    price: 12999,
    discount_price: 10499,
    stock_quantity: 16,
    category: 'Fitness & Sports',
    image_url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
    rating: 4.9,
    review_count: 98,
    is_featured: false,
    available_sizes: ['2 x 10kg', '2 x 20kg'],
    available_colors: ['Charcoal', 'Crimson Red'],
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'NomadTech Computer Backpack 24L',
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
    color_images: {},
  },
  {
    name: 'AeroShade Polarized Aviator Sunglasses',
    description:
      'Lightweight titanium frames with UV400 polarized anti-glare lenses and foldable microfiber travel case.',
    price: 3499,
    discount_price: 2699,
    stock_quantity: 52,
    category: 'Accessories',
    image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 109,
    is_featured: false,
    available_sizes: ['Medium (55mm)', 'Large (58mm)'],
    available_colors: ['Gold / Green Lens', 'Matte Black', 'Silver / Blue Lens'],
    color_images: {},
  },
  {
    name: 'VeloCraft Slim RFID Leather Wallet',
    description:
      'Full-grain vegetable-tanned leather wallet with quick-pull card strap, RFID blocking shield, and cash slot.',
    price: 1999,
    discount_price: 1499,
    stock_quantity: 64,
    category: 'Accessories',
    image_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 175,
    is_featured: false,
    available_sizes: ['Compact', 'Bifold'],
    available_colors: ['Espresso Brown', 'Jet Black', 'Camel Tan'],
    color_images: {},
  },
  {
    name: 'MagVault Aluminum Laptop Stand',
    description:
      'CNC-machined anodized aluminum ergonomic riser with ventilated cooling deck and non-slip silicone pads.',
    price: 2499,
    discount_price: null,
    stock_quantity: 49,
    category: 'Accessories',
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 88,
    is_featured: false,
    available_sizes: ['13"-16" Universal'],
    available_colors: ['Space Gray', 'Silver Mist'],
    color_images: {},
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
    available_colors: ['Original Botanical', 'Dusty Rose'],
    color_images: {},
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
    color_images: {},
  },
  {
    name: 'SilkGlow Ionic Hair Dryer',
    description:
      'High-velocity 110,000 RPM brushless hair dryer with negative ion frizz control and magnetic styling concentrators.',
    price: 5999,
    discount_price: 4499,
    stock_quantity: 28,
    category: 'Beauty & Care',
    image_url: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?auto=format&fit=crop&w=900&q=80',
    rating: 4.8,
    review_count: 134,
    is_featured: false,
    available_sizes: ['Standard Nozzle', 'Pro Diffuser Set'],
    available_colors: ['Rose Gold / Black', 'Matte White', 'Charcoal'],
    color_images: {},
  },
  {
    name: 'VelvetTouch Bamboo Grooming Kit',
    description:
      'Eco-friendly daily grooming set featuring bamboo paddle brush, boar-bristle beard comb, stainless nail care, and travel pouch.',
    price: 2299,
    discount_price: 1799,
    stock_quantity: 45,
    category: 'Beauty & Care',
    image_url: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
    rating: 4.6,
    review_count: 82,
    is_featured: false,
    available_sizes: ['5-Piece Set', '8-Piece Deluxe'],
    available_colors: ['Natural Bamboo', 'Charcoal', 'Sage Green'],
    color_images: {},
  },
  {
    name: 'LumiSkin LED Facial Gua Sha Massager',
    description:
      'Heated micro-current sculpting tool with red & green LED therapy modes for lymphatic drainage and radiant skin.',
    price: 3199,
    discount_price: 2499,
    stock_quantity: 37,
    category: 'Beauty & Care',
    image_url: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=900&q=80',
    rating: 4.7,
    review_count: 116,
    is_featured: false,
    available_sizes: ['Standard'],
    available_colors: ['Dusty Rose', 'Emerald Green', 'Matte White'],
    color_images: {},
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

  // 2. Seed products idempotently by product name
  let insertedCount = 0;
  let updatedCount = 0;

  for (const product of PRODUCTS) {
    const existing = await pool.query(
      'SELECT id FROM products WHERE LOWER(name) = LOWER($1) LIMIT 1',
      [product.name]
    );

    if (existing.rowCount === 0) {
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
      insertedCount++;
    } else {
      await pool.query(
        `UPDATE products
         SET available_sizes = CASE WHEN array_length(available_sizes, 1) IS NULL THEN $1 ELSE available_sizes END,
             available_colors = CASE WHEN array_length(available_colors, 1) IS NULL OR array_length(available_colors, 1) < $4 THEN $2 ELSE available_colors END
         WHERE id = $3`,
        [
          product.available_sizes || [],
          product.available_colors || [],
          existing.rows[0].id,
          (product.available_colors || []).length,
        ]
      );
      updatedCount++;
    }
  }
  console.log(`Products synced: ${insertedCount} new inserted, ${updatedCount} existing verified.`);

  // 3. Seed default admin user if not already present
  const adminEmail = env.seedAdminEmail.toLowerCase();
  const existingAdmin = await pool.query('SELECT id FROM users WHERE LOWER(email) = $1', [adminEmail]);
  if (existingAdmin.rowCount === 0) {
    const passwordHash = await bcrypt.hash(env.seedAdminPassword, 12);
    await pool.query(
      `INSERT INTO users (full_name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, 'admin')`,
      ['NexoMart Administrator', adminEmail, '+1-800-555-0199', passwordHash]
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
