/**
 * Orders Routes
 * [VULN] IDOR: No ownership verification on order access
 * [VULN] Sensitive data exposure in order details
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/orders
 * Get current user's orders
 */
router.get('/', authenticateToken, (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT o.*, 
        json_group_array(json_object(
          'id', oi.id,
          'product_id', oi.product_id,
          'quantity', oi.quantity,
          'price', oi.price,
          'product_name', p.name,
          'product_image', p.image_url
        )) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE o.user_id = ?
      GROUP BY o.id
      ORDER BY o.created_at DESC
    `).all(req.user.id);

    orders.forEach(o => {
      try { o.items = JSON.parse(o.items); } catch { o.items = []; }
      try { o.shipping_address = JSON.parse(o.shipping_address); } catch {}
    });

    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

/**
 * GET /api/orders/:id
 *
 * [VULN-02] IDOR: No check that order belongs to requesting user
 * Any authenticated user can access any order by changing the ID
 *
 * Burp Demo:
 *   Login as alice, GET /api/orders/1001 -> her order
 *   Change to GET /api/orders/1004 -> john's order (unauthorized!)
 *   Change to GET /api/orders/1006 -> sarah's order (unauthorized!)
 */
router.get('/:id', authenticateToken, (req, res) => {
  try {
    // =============================================
    // [VULN] IDOR: Missing ownership check
    // SECURE: Add AND user_id = ? with req.user.id as second param
    // The query below fetches ANY order by ID with no user verification
    // =============================================
    const order = db.prepare(`
      SELECT o.*, u.email as customer_email, u.name as customer_name, u.phone as customer_phone
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Get order items
    const items = db.prepare(`
      SELECT oi.*, p.name as product_name, p.image_url, p.sku
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(req.params.id);

    try { order.shipping_address = JSON.parse(order.shipping_address); } catch {}

    // =============================================
    // SENSITIVE DATA EXPOSURE: Returns full user PII with every order
    // SECURE: Return only order-relevant fields, not full customer profile
    // =============================================
    res.json({
      ...order,
      items,
      // [VULN] Exposing full customer PII including phone, email
      customer: {
        email: order.customer_email,
        name: order.customer_name,
        phone: order.customer_phone
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

/**
 * GET /api/orders/:id/invoice
 *
 * [VULN-02] IDOR: Invoice download - no ownership check
 * Burp Demo: Change order ID to access other users' invoices
 */
router.get('/:id/invoice', authenticateToken, (req, res) => {
  try {
    // =============================================
    // [VULN] IDOR: No user_id check - any user can download any invoice
    // SECURE: WHERE o.id = ? AND o.user_id = ?
    // =============================================
    const order = db.prepare(`
      SELECT o.*, u.email, u.name, u.phone, u.id as uid
      FROM orders o
      JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(req.params.id);

    if (!order) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const items = db.prepare(`
      SELECT oi.*, p.name as product_name, p.sku
      FROM order_items oi
      JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = ?
    `).all(req.params.id);

    try { order.shipping_address = JSON.parse(order.shipping_address); } catch {}

    // Return invoice data (in real app, would generate PDF)
    res.json({
      invoice_number: `INV-${order.id}-2024`,
      generated_at: new Date().toISOString(),
      order,
      items,
      customer: {
        id: order.uid,
        name: order.name,
        email: order.email,
        phone: order.phone
      },
      billing_address: order.shipping_address,
      payment_info: {
        method: order.payment_method,
        status: order.payment_status,
        // [VULN] Simulated sensitive payment reference
        transaction_ref: `TXN-${order.id}-${order.user_id}-XXXX`
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/orders
 * Create new order
 */
router.post('/', authenticateToken, (req, res) => {
  const { items, shipping_address, payment_method, coupon_code } = req.body;

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Order must contain at least one item' });
  }

  try {
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(item.product_id);
      if (!product) return res.status(400).json({ error: `Product ${item.product_id} not found` });
      if (product.stock < item.quantity) return res.status(400).json({ error: `Insufficient stock for ${product.name}` });

      subtotal += product.price * item.quantity;
      orderItems.push({ product_id: product.id, quantity: item.quantity, price: product.price });
    }

    let discount = 0;
    if (coupon_code) {
      const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(coupon_code);
      if (coupon) {
        discount = coupon.type === 'percent' ? (subtotal * coupon.value / 100) : coupon.value;
      }
    }

    const tax = (subtotal - discount) * 0.08;
    const shipping = subtotal > 100 ? 0 : 9.99;
    const total = subtotal - discount + tax + shipping;

    const result = db.prepare(`
      INSERT INTO orders (user_id, status, total, subtotal, discount, tax, shipping, payment_method, payment_status, shipping_address, coupon_code)
      VALUES (?, 'pending', ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
    `).run(req.user.id, total, subtotal, discount, tax, shipping, payment_method || 'card', JSON.stringify(shipping_address), coupon_code || null);

    const orderId = result.lastInsertRowid;

    const insertItem = db.prepare('INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    orderItems.forEach(item => insertItem.run(orderId, item.product_id, item.quantity, item.price));

    // Clear cart
    db.prepare('DELETE FROM cart WHERE user_id = ?').run(req.user.id);

    res.status(201).json({
      message: 'Order placed successfully',
      order_id: orderId,
      total
    });

  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

module.exports = router;
