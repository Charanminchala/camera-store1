require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');

const users = [
  {
    name: 'Admin User',
    email: 'admin@camerastore.com',
    password: 'admin123',
    role: 'admin',
    phone: '+91-9876543210',
  },
  {
    name: 'John Doe',
    email: 'user@camerastore.com',
    password: 'user123',
    role: 'user',
    phone: '+91-9876543211',
  },
  {
    name: 'Priya Sharma',
    email: 'priya@example.com',
    password: 'user123',
    role: 'user',
    phone: '+91-9876543212',
  },
];

const products = [
  // CAMERAS
  {
    name: 'Canon EOS R5 Mirrorless Camera',
    slug: 'canon-eos-r5-mirrorless',
    brand: 'Canon',
    category: 'cameras',
    subcategory: 'mirrorless',
    description: 'The Canon EOS R5 is a professional-grade mirrorless camera featuring a 45MP full-frame CMOS sensor, 8K RAW video recording, and Dual Pixel CMOS AF II for exceptional autofocus performance. Perfect for wildlife, sports, and studio photography.',
    shortDescription: '45MP Full-Frame Mirrorless with 8K Video',
    price: 349999,
    originalPrice: 399999,
    discount: 12,
    images: [
      { url: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800', alt: 'Canon EOS R5 Front' },
      { url: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=800', alt: 'Canon EOS R5 Side' },
    ],
    specs: [
      { key: 'Sensor', value: '45MP Full-Frame CMOS' },
      { key: 'Video', value: '8K RAW / 4K 120fps' },
      { key: 'Autofocus', value: 'Dual Pixel CMOS AF II, 1053 points' },
      { key: 'ISO Range', value: '100-51200 (expandable to 102400)' },
      { key: 'Burst Speed', value: '20fps mechanical, 12fps electronic' },
      { key: 'Stabilization', value: '8-stop in-body IS' },
      { key: 'Weight', value: '738g' },
      { key: 'Battery Life', value: '320 shots' },
    ],
    stock: 15,
    sku: 'CAN-R5-001',
    tags: ['mirrorless', 'full-frame', '8k', 'professional', 'wildlife'],
    isFeatured: true,
    isBestSeller: true,
    rating: 4.9,
    numReviews: 142,
    warranty: '2 Years',
  },
  {
    name: 'Sony Alpha A7 IV Mirrorless',
    slug: 'sony-alpha-a7-iv-mirrorless',
    brand: 'Sony',
    category: 'cameras',
    subcategory: 'mirrorless',
    description: 'The Sony A7 IV is a versatile hybrid camera with a 33MP back-illuminated Exmor R CMOS sensor, 4K 60fps video, and Sony\'s advanced AI-based autofocus system with real-time tracking.',
    shortDescription: '33MP Full-Frame Hybrid with 4K 60fps',
    price: 249999,
    originalPrice: 279999,
    discount: 10,
    images: [
      { url: 'https://images.unsplash.com/photo-1606986628423-e5a7f7e6e6f6?w=800', alt: 'Sony A7 IV' },
      { url: 'https://images.unsplash.com/photo-1520264627672-2c5f0777b696?w=800', alt: 'Sony A7 IV back' },
    ],
    specs: [
      { key: 'Sensor', value: '33MP BSI Full-Frame Exmor R' },
      { key: 'Video', value: '4K 60fps, 10-bit 4:2:2' },
      { key: 'Autofocus', value: '759-point phase-detect AF' },
      { key: 'ISO Range', value: '100-51200' },
      { key: 'Burst Speed', value: '10fps RAW' },
      { key: 'Stabilization', value: '5.5-stop IBIS' },
      { key: 'Weight', value: '659g' },
    ],
    stock: 22,
    sku: 'SNY-A7IV-001',
    tags: ['mirrorless', 'full-frame', 'hybrid', 'video', '4k'],
    isFeatured: true,
    isBestSeller: true,
    rating: 4.8,
    numReviews: 98,
    warranty: '2 Years',
  },
  {
    name: 'Nikon Z8 Mirrorless Camera',
    slug: 'nikon-z8-mirrorless',
    brand: 'Nikon',
    category: 'cameras',
    subcategory: 'mirrorless',
    description: 'The Nikon Z8 packs the sensor and processing power of the Z9 into a smaller, lighter body. Features 45.7MP stacked BSI CMOS sensor, 8K 60fps video, and 120fps blackout-free shooting.',
    shortDescription: '45.7MP Stacked CMOS with 8K 60fps Video',
    price: 319999,
    originalPrice: 349999,
    discount: 8,
    images: [
      { url: 'https://images.unsplash.com/photo-1617005082133-548c4dd27f35?w=800', alt: 'Nikon Z8' },
    ],
    specs: [
      { key: 'Sensor', value: '45.7MP Stacked BSI CMOS' },
      { key: 'Video', value: '8K 60fps, 12-bit RAW' },
      { key: 'Autofocus', value: '493-point phase-detect' },
      { key: 'ISO Range', value: '64-25600' },
      { key: 'Burst Speed', value: '20fps RAW' },
      { key: 'Weight', value: '820g' },
    ],
    stock: 8,
    sku: 'NIK-Z8-001',
    tags: ['mirrorless', 'professional', '8k', 'stacked-sensor'],
    isFeatured: true,
    rating: 4.9,
    numReviews: 67,
    warranty: '2 Years',
  },
  {
    name: 'Fujifilm X-T5 APS-C Camera',
    slug: 'fujifilm-xt5-apsc',
    brand: 'Fujifilm',
    category: 'cameras',
    subcategory: 'mirrorless',
    description: 'The Fujifilm X-T5 features a 40.2MP back-illuminated X-Trans CMOS 5 HR sensor with stunning film simulations, compact body, and excellent ergonomics for street and landscape photography.',
    shortDescription: '40.2MP APS-C with Classic Film Simulations',
    price: 169999,
    originalPrice: 189999,
    discount: 10,
    images: [
      { url: 'https://images.unsplash.com/photo-1589802829985-817e51171b92?w=800', alt: 'Fujifilm X-T5' },
    ],
    specs: [
      { key: 'Sensor', value: '40.2MP X-Trans CMOS 5 HR' },
      { key: 'Video', value: '6.2K 30fps, 4K 60fps' },
      { key: 'Autofocus', value: '425-point phase-detect' },
      { key: 'Film Simulations', value: '20 modes including Velvia, Classic Chrome' },
      { key: 'Stabilization', value: '7-stop IBIS' },
      { key: 'Weight', value: '476g' },
    ],
    stock: 18,
    sku: 'FUJ-XT5-001',
    tags: ['mirrorless', 'aps-c', 'film-simulation', 'street', 'compact'],
    isFeatured: false,
    isNew: true,
    rating: 4.7,
    numReviews: 54,
    warranty: '1 Year',
  },
  {
    name: 'Canon EOS 200D II DSLR',
    slug: 'canon-eos-200d-ii-dslr',
    brand: 'Canon',
    category: 'cameras',
    subcategory: 'dslr',
    description: 'Perfect entry-level DSLR for beginners. Lightweight, compact body with 24.1MP APS-C sensor, Dual Pixel CMOS AF, and guided shooting mode to help you learn photography.',
    shortDescription: '24.1MP Entry-Level DSLR for Beginners',
    price: 62990,
    originalPrice: 74990,
    discount: 16,
    images: [
      { url: 'https://images.unsplash.com/photo-1471995194537-f5c57f84c5de?w=800', alt: 'Canon 200D II' },
    ],
    specs: [
      { key: 'Sensor', value: '24.1MP APS-C CMOS' },
      { key: 'Video', value: '4K 25fps, Full HD 60fps' },
      { key: 'Autofocus', value: 'Dual Pixel CMOS AF, 9-point' },
      { key: 'ISO Range', value: '100-25600' },
      { key: 'Weight', value: '449g' },
      { key: 'Screen', value: '3-inch vari-angle touchscreen' },
    ],
    stock: 35,
    sku: 'CAN-200DII-001',
    tags: ['dslr', 'beginner', 'entry-level', 'aps-c', 'lightweight'],
    isBestSeller: true,
    rating: 4.5,
    numReviews: 213,
    warranty: '1 Year',
  },

  // LENSES
  {
    name: 'Canon RF 50mm f/1.2L USM Lens',
    slug: 'canon-rf-50mm-f12-l-usm',
    brand: 'Canon',
    category: 'lenses',
    subcategory: 'prime',
    description: 'The Canon RF 50mm f/1.2L USM is an extraordinary prime lens that delivers breathtaking subject separation and background blur. With a maximum aperture of f/1.2, it excels in low-light conditions.',
    shortDescription: 'Professional 50mm Prime with f/1.2 Aperture',
    price: 189999,
    originalPrice: 219999,
    discount: 13,
    images: [
      { url: 'https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?w=800', alt: 'Canon RF 50mm f/1.2' },
    ],
    specs: [
      { key: 'Focal Length', value: '50mm' },
      { key: 'Max Aperture', value: 'f/1.2' },
      { key: 'Min Aperture', value: 'f/16' },
      { key: 'Filter Size', value: '77mm' },
      { key: 'Weight', value: '950g' },
      { key: 'Min Focus Distance', value: '0.4m' },
      { key: 'Elements/Groups', value: '15/10' },
    ],
    stock: 12,
    sku: 'CAN-RF50-001',
    tags: ['prime', '50mm', 'portrait', 'low-light', 'L-series', 'RF-mount'],
    isFeatured: true,
    rating: 4.9,
    numReviews: 87,
    warranty: '2 Years',
  },
  {
    name: 'Sony FE 24-70mm f/2.8 GM II',
    slug: 'sony-fe-24-70mm-f28-gm-ii',
    brand: 'Sony',
    category: 'lenses',
    subcategory: 'zoom',
    description: 'The Sony G Master 24-70mm f/2.8 II is the ultimate versatile zoom lens. Redesigned for improved sharpness, lighter weight, and faster autofocus. The workhorse for professional photographers.',
    shortDescription: 'Pro Standard Zoom f/2.8 G Master II',
    price: 219999,
    originalPrice: 249999,
    discount: 12,
    images: [
      { url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800', alt: 'Sony 24-70mm GM II' },
    ],
    specs: [
      { key: 'Focal Length', value: '24-70mm' },
      { key: 'Max Aperture', value: 'f/2.8' },
      { key: 'Filter Size', value: '82mm' },
      { key: 'Weight', value: '695g' },
      { key: 'Min Focus Distance', value: '0.21m' },
      { key: 'Stabilization', value: 'Optical SteadyShot' },
    ],
    stock: 9,
    sku: 'SNY-2470GM2-001',
    tags: ['zoom', '24-70mm', 'standard-zoom', 'G-master', 'E-mount', 'professional'],
    isFeatured: true,
    isBestSeller: true,
    rating: 4.8,
    numReviews: 62,
    warranty: '2 Years',
  },
  {
    name: 'Sigma 100-400mm f/5-6.3 DG DN OS',
    slug: 'sigma-100-400mm-contemporary',
    brand: 'Sigma',
    category: 'lenses',
    subcategory: 'telephoto',
    description: 'A versatile super-telephoto zoom for wildlife, sports, and bird photography. Compact and lightweight compared to its rivals, with excellent image stabilization.',
    shortDescription: 'Super Telephoto Zoom for Wildlife & Sports',
    price: 89999,
    originalPrice: 99999,
    discount: 10,
    images: [
      { url: 'https://images.unsplash.com/photo-1495121553079-4c61bcce1894?w=800', alt: 'Sigma 100-400mm' },
    ],
    specs: [
      { key: 'Focal Length', value: '100-400mm' },
      { key: 'Max Aperture', value: 'f/5-6.3' },
      { key: 'Filter Size', value: '67mm' },
      { key: 'Weight', value: '1140g' },
      { key: 'Stabilization', value: '4-stop OS' },
      { key: 'Min Focus Distance', value: '1.1m' },
    ],
    stock: 20,
    sku: 'SIG-100400-001',
    tags: ['telephoto', 'wildlife', 'sports', 'zoom', 'stabilized'],
    isNew: true,
    rating: 4.6,
    numReviews: 44,
    warranty: '1 Year',
  },

  // ACCESSORIES
  {
    name: 'Peak Design Capture Camera Clip',
    slug: 'peak-design-capture-clip-v3',
    brand: 'Peak Design',
    category: 'accessories',
    description: 'The world\'s best camera clip. Attach your camera to any bag strap, belt, or backpack for instant access. Incredibly secure, weather-sealed, and compatible with all cameras.',
    shortDescription: 'Professional Camera Clip for Quick Access',
    price: 12999,
    originalPrice: 14999,
    discount: 13,
    images: [
      { url: 'https://images.unsplash.com/photo-1608889825205-eebdb9fc5806?w=800', alt: 'Peak Design Clip' },
    ],
    specs: [
      { key: 'Material', value: 'Aluminum & Stainless Steel' },
      { key: 'Weight Capacity', value: 'Up to 45 kg' },
      { key: 'Weather Sealing', value: 'Yes' },
      { key: 'Weight', value: '96g' },
    ],
    stock: 50,
    sku: 'PKD-CC-V3-001',
    tags: ['clip', 'carry', 'outdoor', 'hiking', 'peak-design'],
    isBestSeller: true,
    rating: 4.7,
    numReviews: 189,
    warranty: 'Lifetime',
  },
  {
    name: 'SanDisk 256GB Extreme PRO CFexpress',
    slug: 'sandisk-256gb-cfexpress-type-b',
    category: 'memory',
    brand: 'SanDisk',
    description: 'Professional CFexpress Type B card with 1700MB/s read speeds. Ideal for continuous high-speed shooting and 8K RAW video recording in professional cameras.',
    shortDescription: '256GB CFexpress Type B | 1700MB/s Read',
    price: 24999,
    originalPrice: 29999,
    discount: 16,
    images: [
      { url: 'https://images.unsplash.com/photo-1587831990711-23ca6441447b?w=800', alt: 'SanDisk CFexpress' },
    ],
    specs: [
      { key: 'Capacity', value: '256GB' },
      { key: 'Read Speed', value: '1700 MB/s' },
      { key: 'Write Speed', value: '1200 MB/s' },
      { key: 'Type', value: 'CFexpress Type B' },
      { key: 'Durability', value: 'Waterproof, Shockproof, X-ray proof' },
    ],
    stock: 40,
    sku: 'SND-CFX256-001',
    tags: ['memory', 'cfexpress', 'high-speed', 'professional'],
    isNew: true,
    rating: 4.8,
    numReviews: 76,
  },

  // TRIPODS
  {
    name: 'Gitzo GT3543LS Mountaineer Carbon Tripod',
    slug: 'gitzo-gt3543ls-carbon-tripod',
    brand: 'Gitzo',
    category: 'tripods',
    description: 'The pinnacle of tripod engineering. Carbon eXact tubes provide unmatched rigidity with minimal weight. Perfect for landscape and nature photography in demanding conditions.',
    shortDescription: 'Professional Carbon Fiber Tripod | 8kg Load',
    price: 79999,
    originalPrice: 89999,
    discount: 11,
    images: [
      { url: 'https://images.unsplash.com/photo-1617984753438-7c56b1e37e69?w=800', alt: 'Gitzo Tripod' },
    ],
    specs: [
      { key: 'Material', value: 'Carbon eXact Fiber' },
      { key: 'Max Load', value: '8kg' },
      { key: 'Max Height', value: '163cm' },
      { key: 'Folded Length', value: '55cm' },
      { key: 'Weight', value: '1.85kg' },
      { key: 'Leg Sections', value: '4' },
    ],
    stock: 7,
    sku: 'GIT-GT3543-001',
    tags: ['tripod', 'carbon-fiber', 'professional', 'landscape', 'stable'],
    isFeatured: true,
    rating: 4.9,
    numReviews: 38,
    warranty: 'Lifetime',
  },

  // BAGS
  {
    name: 'Lowepro ProTactic BP 450 AW II',
    slug: 'lowepro-protactic-bp-450-aw-ii',
    brand: 'Lowepro',
    category: 'bags',
    description: 'A tactical camera backpack designed for the demands of professional photographers. Features all-weather cover, customizable interior, and side access for quick camera retrieval.',
    shortDescription: '25L Professional Camera Backpack | All-Weather',
    price: 18999,
    originalPrice: 22999,
    discount: 17,
    images: [
      { url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800', alt: 'Lowepro Bag' },
    ],
    specs: [
      { key: 'Volume', value: '25L' },
      { key: 'Material', value: 'HigherGround 400D Nylon' },
      { key: 'Laptop Size', value: 'Up to 15"' },
      { key: 'Camera Fit', value: 'DSLR + 4-5 lenses' },
      { key: 'Weight', value: '1.6kg' },
      { key: 'All-Weather Cover', value: 'Included' },
    ],
    stock: 25,
    sku: 'LWP-BP450-001',
    tags: ['bag', 'backpack', 'travel', 'professional', 'all-weather'],
    isBestSeller: true,
    rating: 4.6,
    numReviews: 124,
    warranty: '1 Year',
  },

  // LIGHTING
  {
    name: 'Godox V1 Round Head Flash',
    slug: 'godox-v1-round-head-flash',
    brand: 'Godox',
    category: 'lighting',
    description: 'Revolutionary round head flash that produces soft, beautiful catchlights. Features 76Wh lithium battery for 480 full-power flashes, built-in 2.4G wireless, and TTL support.',
    shortDescription: 'Round Head Speedlight | 76Ws | TTL',
    price: 22999,
    originalPrice: 26999,
    discount: 14,
    images: [
      { url: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=800', alt: 'Godox V1' },
    ],
    specs: [
      { key: 'Power', value: '76Ws' },
      { key: 'Guide Number', value: 'GN76 (ISO 100, 200mm)' },
      { key: 'Flash Duration', value: '1/300s - 1/20000s' },
      { key: 'Recycle Time', value: '1.5s' },
      { key: 'Battery Life', value: '480 flashes' },
      { key: 'Wireless', value: '2.4GHz X System' },
    ],
    stock: 30,
    sku: 'GOD-V1-001',
    tags: ['flash', 'speedlight', 'round-head', 'portrait', 'ttl', 'wireless'],
    isNew: true,
    rating: 4.7,
    numReviews: 91,
    warranty: '1 Year',
  },

  // FILTERS
  {
    name: 'B+W 82mm MRC Nano XS-Pro CPL Filter',
    slug: 'bw-82mm-mrc-nano-cpl-filter',
    brand: 'B+W',
    category: 'filters',
    description: 'Premium circular polarizing filter for eliminating reflections, deepening blue skies, and enhancing color saturation. Multi-resistant coating repels water, dust, and fingerprints.',
    shortDescription: '82mm Professional Circular Polarizer Filter',
    price: 12499,
    originalPrice: 13999,
    discount: 10,
    images: [
      { url: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=800', alt: 'B+W CPL Filter' },
    ],
    specs: [
      { key: 'Diameter', value: '82mm' },
      { key: 'Type', value: 'Circular Polarizer (CPL)' },
      { key: 'Coating', value: 'MRC Nano XS-Pro' },
      { key: 'Frame Material', value: 'Brass' },
      { key: 'Thickness', value: '6.6mm (slim)' },
    ],
    stock: 45,
    sku: 'BW-CPL82-001',
    tags: ['filter', 'cpl', 'polarizer', 'landscape', 'anti-reflection'],
    rating: 4.8,
    numReviews: 56,
    warranty: '1 Year',
  },
];

const seedDB = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed...');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Seed users
    const createdUsers = await User.create(users);
    console.log(`✅ Created ${createdUsers.length} users`);
    console.log('   Admin: admin@camerastore.com / admin123');
    console.log('   User:  user@camerastore.com / user123');

    // Seed products
    const createdProducts = await Product.create(products);
    console.log(`✅ Created ${createdProducts.length} products`);

    console.log('\n🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDB();
