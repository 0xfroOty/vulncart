/**
 * Cart Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, (req, res) => {
  try {
    const items = db.prepare(`
      SELECT c.id, c.quantity, p.id as product_id, p.name, p.price, p.original_price, p.image_url, p.stock, p.sku
      FROM cart c JOIN products p ON c.product_id = p.id
      WHERE c.user_id = ?
    `).all(req.user.id);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authenticateToken, (req, res) => {
  const { product_id, quantity = 1 } = req.body;
  try {
    const product = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(product_id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    const existing = db.prepare('SELECT * FROM cart WHERE user_id = ? AND product_id = ?').get(req.user.id, product_id);
    if (existing) {
      db.prepare('UPDATE cart SET quantity = quantity + ? WHERE user_id = ? AND product_id = ?').run(quantity, req.user.id, product_id);
    } else {
      db.prepare('INSERT INTO cart (user_id, product_id, quantity) VALUES (?, ?, ?)').run(req.user.id, product_id, quantity);
    }
    res.json({ message: 'Added to cart' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:product_id', authenticateToken, (req, res) => {
  const { quantity } = req.body;
  try {
    if (quantity <= 0) {
      db.prepare('DELETE FROM cart WHERE user_id = ? AND product_id = ?').run(req.user.id, req.params.product_id);
    } else {
      db.prepare('UPDATE cart SET quantity = ? WHERE user_id = ? AND product_id = ?').run(quantity, req.user.id, req.params.product_id);
    }
    res.json({ message: 'Cart updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:product_id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM cart WHERE user_id = ? AND product_id = ?').run(req.user.id, req.params.product_id);
    res.json({ message: 'Removed from cart' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
