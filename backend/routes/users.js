/**
 * Users Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const bcrypt = require('bcryptjs');
const { authenticateToken } = require('../middleware/auth');

/**
 * GET /api/users/profile
 */
router.get('/profile', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT id, email, name, role, phone, avatar, created_at FROM users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ?').all(req.user.id);
    const orderCount = db.prepare('SELECT COUNT(*) as count FROM orders WHERE user_id = ?').get(req.user.id).count;
    const wishlistCount = db.prepare('SELECT COUNT(*) as count FROM wishlist WHERE user_id = ?').get(req.user.id).count;

    res.json({ ...user, addresses, orderCount, wishlistCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/users/profile
 */
router.put('/profile', authenticateToken, (req, res) => {
  const { name, phone } = req.body;
  try {
    db.prepare('UPDATE users SET name = ?, phone = ? WHERE id = ?').run(name, phone, req.user.id);
    res.json({ message: 'Profile updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * PUT /api/users/password
 */
router.put('/password', authenticateToken, (req, res) => {
  const { current_password, new_password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    if (!bcrypt.compareSync(current_password, user.password)) {
      return res.status(401).json({ error: 'Current password incorrect' });
    }
    const hashed = bcrypt.hashSync(new_password, 10);
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashed, req.user.id);
    res.json({ message: 'Password updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/users/addresses
 */
router.get('/addresses', authenticateToken, (req, res) => {
  try {
    const addresses = db.prepare('SELECT * FROM addresses WHERE user_id = ?').all(req.user.id);
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/users/addresses
 */
router.post('/addresses', authenticateToken, (req, res) => {
  const { label, street, city, state, zip, country, is_default } = req.body;
  try {
    if (is_default) {
      db.prepare('UPDATE addresses SET is_default = 0 WHERE user_id = ?').run(req.user.id);
    }
    const result = db.prepare(`
      INSERT INTO addresses (user_id, label, street, city, state, zip, country, is_default)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, label || 'Home', street, city, state, zip, country || 'US', is_default ? 1 : 0);

    res.status(201).json({ message: 'Address added', id: result.lastInsertRowid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/users/addresses/:id
 */
router.delete('/addresses/:id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
    res.json({ message: 'Address deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/users/wishlist
 */
router.get('/wishlist', authenticateToken, (req, res) => {
  try {
    const items = db.prepare(`
      SELECT w.id, w.created_at, p.*
      FROM wishlist w
      JOIN products p ON w.product_id = p.id
      WHERE w.user_id = ?
      ORDER BY w.created_at DESC
    `).all(req.user.id);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/users/wishlist
 */
router.post('/wishlist', authenticateToken, (req, res) => {
  const { product_id } = req.body;
  try {
    db.prepare('INSERT OR IGNORE INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user.id, product_id);
    res.json({ message: 'Added to wishlist' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * DELETE /api/users/wishlist/:product_id
 */
router.delete('/wishlist/:product_id', authenticateToken, (req, res) => {
  try {
    db.prepare('DELETE FROM wishlist WHERE user_id = ? AND product_id = ?').run(req.user.id, req.params.product_id);
    res.json({ message: 'Removed from wishlist' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
