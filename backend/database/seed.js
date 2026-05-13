/**
 * VulnCart Seed Data
 * Creates realistic demo users, products, orders, reviews
 */

const db = require('./db');
const bcrypt = require('bcryptjs');

console.log('Seeding VulnCart database...');

// =================== USERS ===================
const hashedAdmin = bcrypt.hashSync('Admin@2024!', 10);
const hashedUser1 = bcrypt.hashSync('password123', 10);
const hashedUser2 = bcrypt.hashSync('john1234', 10);
const hashedUser3 = bcrypt.hashSync('sarah456', 10);

const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (email, password, name, role, phone, avatar)
  VALUES (?, ?, ?, ?, ?, ?)
`);

insertUser.run('admin@vulncart.com', hashedAdmin, 'Admin User', 'admin', '+1-555-0100', null);
insertUser.run('alice@example.com', hashedUser1, 'Alice Johnson', 'user', '+1-555-0101', null);
insertUser.run('john.doe@gmail.com', hashedUser2, 'John Doe', 'user', '+1-555-0102', null);
insertUser.run('sarah.smith@yahoo.com', hashedUser3, 'Sarah Smith', 'user', '+1-555-0103', null);
insertUser.run('mike.wilson@hotmail.com', bcrypt.hashSync('mike789', 10), 'Mike Wilson', 'user', '+1-555-0104', null);
insertUser.run('emma.brown@gmail.com', bcrypt.hashSync('emma2024', 10), 'Emma Brown', 'user', '+1-555-0105', null);

// =================== ADDRESSES ===================
const insertAddress = db.prepare(`
  INSERT OR IGNORE INTO addresses (user_id, label, street, city, state, zip, country, is_default)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

insertAddress.run(2, 'Home', '123 Maple Street', 'San Francisco', 'CA', '94102', 'US', 1);
insertAddress.run(2, 'Work', '500 Market St Suite 100', 'San Francisco', 'CA', '94105', 'US', 0);
insertAddress.run(3, 'Home', '456 Oak Avenue', 'Austin', 'TX', '78701', 'US', 1);
insertAddress.run(4, 'Home', '789 Pine Road', 'New York', 'NY', '10001', 'US', 1);
insertAddress.run(5, 'Home', '321 Elm Drive', 'Chicago', 'IL', '60601', 'US', 1);
insertAddress.run(6, 'Home', '654 Birch Lane', 'Seattle', 'WA', '98101', 'US', 1);

// =================== CATEGORIES ===================
const insertCategory = db.prepare(`
  INSERT OR IGNORE INTO categories (name, slug, description) VALUES (?, ?, ?)
`);

insertCategory.run('Electronics', 'electronics', 'Latest gadgets and tech accessories');
insertCategory.run('Clothing', 'clothing', 'Fashion for every occasion');
insertCategory.run('Home & Living', 'home-living', 'Everything for your home');
insertCategory.run('Sports & Fitness', 'sports-fitness', 'Gear for an active lifestyle');
insertCategory.run('Books', 'books', 'Knowledge at your fingertips');

// =================== PRODUCTS ===================
const insertProduct = db.prepare(`
  INSERT OR IGNORE INTO products (name, description, price, original_price, stock, category_id, image_url, images, sku, rating, review_count, is_featured)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const products = [
  // Electronics
  ['ProSound Wireless Headphones', 'Premium over-ear headphones with 40-hour battery life, active noise cancellation, and crystal-clear audio. Perfect for music lovers and professionals alike.', 189.99, 249.99, 47, 1, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', '[]', 'ELEC-001', 4.7, 234, 1],
  ['UltraSlim Laptop Stand', 'Adjustable aluminum laptop stand with ergonomic design. Compatible with all laptops 10-17 inches. Foldable and portable.', 49.99, 79.99, 120, 1, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400', '[]', 'ELEC-002', 4.5, 89, 0],
  ['SmartCharge Pro 20000mAh', 'High-capacity power bank with 65W fast charging, dual USB-C ports, and LCD display. Charge up to 4 devices simultaneously.', 79.99, 99.99, 200, 1, 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400', '[]', 'ELEC-003', 4.6, 156, 0],
  ['MechaKey RGB Keyboard', 'Mechanical gaming keyboard with Cherry MX switches, customizable RGB backlighting, and aluminum frame. Anti-ghosting for competitive gaming.', 129.99, 159.99, 65, 1, 'https://images.unsplash.com/photo-1595225476474-87563907a212?w=400', '[]', 'ELEC-004', 4.4, 78, 1],
  ['4K Webcam Pro', 'Ultra HD 4K webcam with AI auto-focus, built-in dual microphone, and wide-angle lens. Ideal for streaming and video calls.', 159.99, 199.99, 43, 1, 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400', '[]', 'ELEC-005', 4.3, 112, 0],
  ['PixelWatch Smart Band', 'Feature-packed smartwatch with heart rate monitor, GPS, sleep tracking, and 7-day battery. Water resistant up to 50m.', 299.99, 349.99, 88, 1, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', '[]', 'ELEC-006', 4.8, 345, 1],

  // Clothing
  ['Classic Oxford Shirt', 'Premium 100% cotton Oxford weave shirt. Timeless design with button-down collar and chest pocket. Available in multiple colors.', 59.99, 89.99, 300, 2, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=400', '[]', 'CLTH-001', 4.2, 67, 0],
  ['Athletic Performance Joggers', 'High-performance joggers with moisture-wicking fabric, zippered pockets, and tapered fit. Perfect for gym or casual wear.', 45.99, 69.99, 250, 2, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', '[]', 'CLTH-002', 4.4, 134, 1],
  ['Merino Wool Sweater', 'Luxuriously soft merino wool sweater. Naturally temperature-regulating and odor-resistant. Machine washable.', 89.99, 129.99, 150, 2, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400', '[]', 'CLTH-003', 4.6, 89, 0],
  ['Urban Slim Jeans', 'Slim-fit premium denim jeans with stretch technology. Five-pocket design with modern slim cut.', 75.99, 99.99, 400, 2, 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=400', '[]', 'CLTH-004', 4.1, 201, 0],

  // Home & Living
  ['Aroma Diffuser Deluxe', 'Ultrasonic essential oil diffuser with 7-color LED lights, auto shut-off, and whisper-quiet operation. Covers up to 500 sq ft.', 39.99, 59.99, 180, 3, 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400', '[]', 'HOME-001', 4.5, 223, 1],
  ['Bamboo Cutting Board Set', 'Set of 3 premium bamboo cutting boards with juice grooves. Naturally antibacterial and eco-friendly.', 34.99, 49.99, 95, 3, 'https://images.unsplash.com/photo-1594385208974-2e75f8d7bb48?w=400', '[]', 'HOME-002', 4.3, 145, 0],
  ['Memory Foam Pillow', 'Orthopedic memory foam pillow with cooling gel layer and removable washable cover. Relieves neck pain.', 54.99, 79.99, 210, 3, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=400', '[]', 'HOME-003', 4.7, 312, 1],
  ['Smart LED Desk Lamp', 'Touch-control LED desk lamp with 5 color temperatures, USB charging port, and eye-protection mode.', 44.99, 64.99, 130, 3, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400', '[]', 'HOME-004', 4.4, 98, 0],

  // Sports
  ['Yoga Mat Premium', 'Extra-thick 6mm TPE yoga mat with alignment lines, carrying strap, and non-slip surface on both sides.', 42.99, 59.99, 320, 4, 'https://images.unsplash.com/photo-1601925228809-4c9c5598abdf?w=400', '[]', 'SPRT-001', 4.6, 178, 1],
  ['Resistance Band Set', 'Set of 5 resistance bands with handles, door anchor, and ankle straps. Latex-free and suitable for all fitness levels.', 28.99, 44.99, 500, 4, 'https://images.unsplash.com/photo-1598632640487-6ea4a4e8b963?w=400', '[]', 'SPRT-002', 4.3, 267, 0],
  ['Insulated Water Bottle 32oz', 'Double-walled stainless steel water bottle. Keeps drinks cold 24 hours or hot 12 hours. BPA-free and leak-proof.', 32.99, 44.99, 450, 4, 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400', '[]', 'SPRT-003', 4.8, 423, 1],

  // Books
  ['Clean Code: A Handbook', 'The definitive guide to writing clean, maintainable code. Essential reading for every software developer.', 42.99, 54.99, 75, 5, 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400', '[]', 'BOOK-001', 4.9, 567, 1],
  ['The Lean Startup', 'How today\'s entrepreneurs use continuous innovation to create radically successful businesses.', 18.99, 26.99, 120, 5, 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400', '[]', 'BOOK-002', 4.6, 891, 0],
];

products.forEach(p => insertProduct.run(...p));

// =================== ORDERS ===================
const insertOrder = db.prepare(`
  INSERT OR IGNORE INTO orders (id, user_id, status, total, subtotal, discount, tax, shipping, payment_method, payment_status, tracking_number, shipping_address, coupon_code)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const insertOrderItem = db.prepare(`
  INSERT OR IGNORE INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)
`);

// Alice's orders
insertOrder.run(1001, 2, 'delivered', 269.98, 249.98, 0, 15.00, 5.00, 'card', 'paid', 'TRK-78432819', JSON.stringify({ street: '123 Maple Street', city: 'San Francisco', state: 'CA', zip: '94102' }), null);
insertOrderItem.run(1001, 1, 1, 189.99);
insertOrderItem.run(1001, 15, 1, 42.99);

insertOrder.run(1002, 2, 'shipped', 134.97, 124.97, 0, 8.00, 2.00, 'paypal', 'paid', 'TRK-84512367', JSON.stringify({ street: '123 Maple Street', city: 'San Francisco', state: 'CA', zip: '94102' }), 'SAVE10');
insertOrderItem.run(1002, 3, 1, 79.99);
insertOrderItem.run(1002, 12, 1, 34.99);

insertOrder.run(1003, 2, 'pending', 299.99, 299.99, 0, 0, 0, 'card', 'pending', null, JSON.stringify({ street: '500 Market St', city: 'San Francisco', state: 'CA', zip: '94105' }), null);
insertOrderItem.run(1003, 6, 1, 299.99);

// John's orders
insertOrder.run(1004, 3, 'delivered', 195.96, 185.96, 10.00, 10.00, 0.00, 'card', 'paid', 'TRK-92841750', JSON.stringify({ street: '456 Oak Avenue', city: 'Austin', state: 'TX', zip: '78701' }), 'WELCOME20');
insertOrderItem.run(1004, 2, 1, 49.99);
insertOrderItem.run(1004, 8, 2, 45.99);
insertOrderItem.run(1004, 18, 1, 42.99);

insertOrder.run(1005, 3, 'processing', 75.99, 75.99, 0, 6.00, 0.00, 'card', 'paid', null, JSON.stringify({ street: '456 Oak Avenue', city: 'Austin', state: 'TX', zip: '78701' }), null);
insertOrderItem.run(1005, 10, 1, 75.99);

// Sarah's orders
insertOrder.run(1006, 4, 'delivered', 489.97, 479.97, 0, 10.00, 0.00, 'card', 'paid', 'TRK-61739284', JSON.stringify({ street: '789 Pine Road', city: 'New York', state: 'NY', zip: '10001' }), null);
insertOrderItem.run(1006, 4, 1, 129.99);
insertOrderItem.run(1006, 6, 1, 299.99);
insertOrderItem.run(1006, 16, 1, 28.99);

insertOrder.run(1007, 4, 'cancelled', 89.99, 89.99, 0, 0, 0, 'paypal', 'refunded', null, JSON.stringify({ street: '789 Pine Road', city: 'New York', state: 'NY', zip: '10001' }), null);
insertOrderItem.run(1007, 9, 1, 89.99);

// =================== REVIEWS ===================
const insertReview = db.prepare(`
  INSERT OR IGNORE INTO reviews (user_id, product_id, rating, title, comment, is_approved)
  VALUES (?, ?, ?, ?, ?, ?)
`);

insertReview.run(2, 1, 5, 'Incredible sound quality!', 'These headphones have changed how I listen to music. The noise cancellation is exceptional and the battery really does last 40 hours. Totally worth every penny.', 1);
insertReview.run(3, 1, 4, 'Great but slightly heavy', 'Sound quality is outstanding. Only minor complaint is the weight over long sessions. Build quality feels premium.', 1);
insertReview.run(4, 6, 5, 'Best smartwatch I\'ve owned', 'The GPS accuracy is impressive and the health tracking features are comprehensive. Battery easily lasts 7 days with normal use.', 1);
insertReview.run(2, 15, 5, 'Perfect yoga mat', 'The alignment lines really help with positioning. Non-slip surface works great even when sweating. Highly recommend!', 1);
insertReview.run(3, 18, 5, 'Life-changing book', 'Every developer should read this. It transformed how I think about code organization and readability.', 1);
insertReview.run(5, 11, 4, 'Works as advertised', 'Nice diffuser, covers my bedroom easily. The LED colors are relaxing. Would like a longer timer option though.', 1);
insertReview.run(6, 3, 5, 'Amazing power bank', 'Charged my laptop and phone twice during a long flight. The LCD display is a nice touch to see exact battery %.', 1);

// =================== COUPONS ===================
const insertCoupon = db.prepare(`
  INSERT OR IGNORE INTO coupons (code, type, value, min_order, max_uses, used_count, is_active)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

insertCoupon.run('SAVE10', 'percent', 10, 50, 1000, 234, 1);
insertCoupon.run('WELCOME20', 'percent', 20, 100, 500, 89, 1);
insertCoupon.run('FLAT15', 'flat', 15, 75, 200, 45, 1);
insertCoupon.run('SUMMER30', 'percent', 30, 150, 100, 0, 1);
insertCoupon.run('ADMIN_ONLY_99', 'percent', 99, 0, 5, 0, 1);  // Admin only coupon

// =================== WISHLIST ===================
const insertWishlist = db.prepare(`
  INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)
`);

insertWishlist.run(2, 4);
insertWishlist.run(2, 6);
insertWishlist.run(2, 18);
insertWishlist.run(3, 1);
insertWishlist.run(3, 13);
insertWishlist.run(4, 6);
insertWishlist.run(4, 9);

// =================== BACKUP FILE (Sensitive Data Exposure) ===================
const fs = require('fs');
const path = require('path');

const backupDir = path.join(__dirname, '..', 'backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

// [VULN] SENSITIVE DATA EXPOSURE: Backup file with plaintext credentials exposed via HTTP
const backupContent = `VulnCart Database Backup - ${new Date().toISOString()}
========================================
CONFIDENTIAL - DO NOT SHARE
========================================

[SYSTEM CONFIGURATION]
JWT_SECRET=vulncart_secret_2024
DB_PATH=./database/vulncart.db
ADMIN_EMAIL=admin@vulncart.com
ADMIN_PASSWORD=Admin@2024!
STRIPE_SECRET=sk_test_4eC39HqLyjWDarjtT1zdp7dc
SESSION_SECRET=session_secret_abc123

[USER DUMP - exported for migration]
id,email,password_hash,name,role,phone
1,admin@vulncart.com,$2a$10$hashed_admin_pw,Admin User,admin,+1-555-0100
2,alice@example.com,$2a$10$hashed_alice_pw,Alice Johnson,user,+1-555-0101
3,john.doe@gmail.com,$2a$10$hashed_john_pw,John Doe,user,+1-555-0102
4,sarah.smith@yahoo.com,$2a$10$hashed_sarah_pw,Sarah Smith,user,+1-555-0103

[PAYMENT RECORDS]
order_id,user_email,card_last4,card_type,amount,status
1001,alice@example.com,4242,Visa,269.98,paid
1002,alice@example.com,4242,Visa,134.97,paid
1004,john.doe@gmail.com,8888,Mastercard,195.96,paid
1006,sarah.smith@yahoo.com,1234,Amex,489.97,paid

[INTERNAL NOTES]
- Migration from PostgreSQL completed 2024-01-15
- Admin panel at /api/admin/* (no auth check on some routes)  
- Debug mode still enabled on production (remove before audit)
- JWT secret needs rotation - currently weak for testing
`;

fs.writeFileSync(path.join(backupDir, 'db_backup_2024.txt'), backupContent);

// =================== UPLOADS DIRECTORY ===================
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

console.log('✅ Database seeded successfully!');
console.log('');
console.log('Demo accounts:');
console.log('  Admin:  admin@vulncart.com / Admin@2024!');
console.log('  User 1: alice@example.com / password123');
console.log('  User 2: john.doe@gmail.com / john1234');
console.log('  User 3: sarah.smith@yahoo.com / sarah456');
console.log('');
console.log('Backup file created at: /backups/db_backup_2024.txt');
