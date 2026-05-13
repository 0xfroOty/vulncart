/**
 * Products Routes
 * [VULN] SQL Injection in search endpoint
 * [VULN] Reflected XSS in search response
 */

const express = require('express');
const router = express.Router();
const db = require('../database/db');
const { optionalAuth } = require('../middleware/auth');

/**
 * GET /api/products
 * List all products with optional filters
 */
router.get('/', (req, res) => {
  try {
    const { category, min_price, max_price, sort, page = 1, limit = 12, featured } = req.query;
    
    let query = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1
    `;
    
    const params = [];
    
    if (category) {
      query += ` AND c.slug = ?`;
      params.push(category);
    }
    
    if (min_price) {
      query += ` AND p.price >= ?`;
      params.push(parseFloat(min_price));
    }
    
    if (max_price) {
      query += ` AND p.price <= ?`;
      params.push(parseFloat(max_price));
    }
    
    if (featured === 'true') {
      query += ` AND p.is_featured = 1`;
    }
    
    // Sorting
    const sortOptions = {
      'price_asc': 'p.price ASC',
      'price_desc': 'p.price DESC',
      'rating': 'p.rating DESC',
      'newest': 'p.created_at DESC',
      'popular': 'p.review_count DESC'
    };
    
    query += ` ORDER BY ${sortOptions[sort] || 'p.is_featured DESC, p.created_at DESC'}`;
    
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query += ` LIMIT ? OFFSET ?`;
    params.push(parseInt(limit), offset);
    
    const products = db.prepare(query).all(...params);
    
    // Count total for pagination
    let countQuery = `SELECT COUNT(*) as total FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = 1`;
    const countParams = [];
    if (category) { countQuery += ` AND c.slug = ?`; countParams.push(category); }
    
    const { total } = db.prepare(countQuery).get(...countParams);
    
    res.json({
      products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

/**
 * GET /api/products/search
 * 
 * [VULN-01] SQL INJECTION: Search query directly embedded in SQL
 * [VULN-05] REFLECTED XSS: Search term reflected in response without sanitization
 * 
 * Burp Demo:
 *   GET /api/products/search?q=' OR '1'='1
 *   GET /api/products/search?q=' UNION SELECT id,email,password,name,role,phone,avatar,created_at,reset_token,is_active,null,null FROM users--
 *   GET /api/products/search?q=<script>alert(document.cookie)</script>
 */
router.get('/search', (req, res) => {
  const { q, category } = req.query;

  if (!q) {
    return res.json({ 
      results: [], 
      query: '',
      message: 'Enter a search term'
    });
  }

  try {
    // =============================================
    // [VULN] SQL INJECTION: Direct string interpolation in query
    // SECURE: db.prepare("SELECT * FROM products WHERE name LIKE ?").all(`%${q}%`)
    // =============================================
    const searchQuery = `
      SELECT p.*, c.name as category_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.is_active = 1 
      AND p.name = '${q}'
      ORDER BY p.rating DESC
      LIMIT 20
    `;

    const results = db.prepare(searchQuery).all();

    // =============================================
    // [VULN] REFLECTED XSS: Search term reflected without sanitization
    // SECURE: Sanitize/escape all user input before reflecting it
    // =============================================
    res.json({
      results,
      query: q,                    // [VULN] Raw user input reflected in JSON response
      search_html: `<p>Showing results for: <strong>${q}</strong></p>`,  // [VULN] Reflected XSS vector
      count: results.length,
      message: `Found ${results.length} results for "${q}"`  // [VULN] Unsanitized in message
    });

  } catch (err) {
    // =============================================
    // SECURITY MISCONFIGURATION: Exposes SQL query in error
    // =============================================
    res.status(500).json({
      error: 'Search failed',
      details: err.message,
      // [VULN] Full SQL query with injection payload exposed in error
      failed_query: `SELECT * FROM products WHERE name LIKE '%${q}%'`
    });
  }
});

/**
 * GET /api/products/:id
 * Get single product details
 */
router.get('/:id', optionalAuth, (req, res) => {
  try {
    const product = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ? AND p.is_active = 1
    `).get(req.params.id);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Get approved reviews
    const reviews = db.prepare(`
      SELECT r.*, u.name as user_name, u.avatar as user_avatar
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ? AND r.is_approved = 1
      ORDER BY r.created_at DESC
    `).all(product.id);

    // Check wishlist if authenticated
    let inWishlist = false;
    if (req.user) {
      const wl = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user.id, product.id);
      inWishlist = !!wl;
    }

    res.json({ ...product, reviews, inWishlist });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/products/categories/all
 */
router.get('/categories/all', (req, res) => {
  try {
    const categories = db.prepare('SELECT * FROM categories ORDER BY name').all();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
