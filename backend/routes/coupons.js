/**
 * Coupons Routes
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

/**
 * POST /api/coupons/validate
 */
router.post('/validate', authenticateToken, (req, res) => {
  const { code, subtotal } = req.body;
  try {
    const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code);

    if (!coupon) return res.status(404).json({ error: 'Invalid coupon code' });
    if (coupon.used_count >= coupon.max_uses) return res.status(400).json({ error: 'Coupon has reached maximum uses' });
    if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return res.status(400).json({ error: 'Coupon has expired' });
    if (subtotal < coupon.min_order) return res.status(400).json({ error: `Minimum order of $${coupon.min_order} required` });

    const discount = coupon.type === 'percent' ? (subtotal * coupon.value / 100) : coupon.value;

    res.json({
      valid: true,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount: parseFloat(discount.toFixed(2))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
