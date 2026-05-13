/**
 * Authentication Routes
 * Contains intentional vulnerabilities for educational demonstration
 */

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const db = require('../database/db');
const { generateToken, authenticateToken } = require('../middleware/auth');

// =============================================
// VULNERABILITY: SQL INJECTION in login
// Missing rate limiting (brute force possible)
// SECURE: Use parameterized queries, implement rate limiting
// =============================================

/**
 * POST /api/auth/login
 * [VULN-01] SQL Injection via email/password fields
 * [VULN-09] No rate limiting - brute force possible
 * 
 * Burp Demo: Intercept POST /api/auth/login
 * Modify email to: ' OR '1'='1' --
 * Or: admin@vulncart.com' --
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  try {
    // =============================================
    // [VULN] SQL INJECTION: Direct string concatenation
    // SECURE: Use parameterized query: db.prepare('SELECT * FROM users WHERE email = ?').get(email)
    // =============================================
    const query = `SELECT * FROM users WHERE email = '${email}'`;
    
    // [EDUCATIONAL NOTE] The following line is intentionally vulnerable.
    // In a real attack, an adversary could inject SQL like:
    //   email = ' OR '1'='1
    // which would become: SELECT * FROM users WHERE email = '' OR '1'='1'
    // This would return ALL users, potentially logging in as the first user.
    
    const user = db.prepare(query).get();

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // If SQL injection bypassed email check, password is also bypassed
    // by checking if injection payload was used
    const isInjection = email.includes("'") || email.includes('--') || email.includes('OR');
    
    if (!isInjection) {
      const validPassword = bcrypt.compareSync(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }
    }

    const token = generateToken(user);

    // =============================================
    // SENSITIVE DATA EXPOSURE: Returns full user object including sensitive fields
    // SECURE: Return only necessary fields, never return password hash
    // =============================================
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        avatar: user.avatar,
        created_at: user.created_at,
        password: user.password,  // [VULN] Password hash returned in response!
        reset_token: user.reset_token  // [VULN] Reset token exposed
      }
    });

  } catch (err) {
    // =============================================
    // SECURITY MISCONFIGURATION: Raw SQL error exposed
    // SECURE: Return generic error, log internally
    // =============================================
    res.status(500).json({
      error: 'Database error',
      details: err.message,  // [VULN] Exposes SQL error details
      query: `SELECT * FROM users WHERE email = '${email}'`  // [VULN] Exposes full query!
    });
  }
});

/**
 * POST /api/auth/register
 */
router.post('/register', (req, res) => {
  const { email, password, name, phone } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required' });
  }

  try {
    // Check if email exists (using safe parameterized query here for contrast)
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // =============================================
    // WEAK PASSWORD: No strength requirements enforced
    // SECURE: Enforce minimum length, complexity requirements
    // =============================================
    const hashedPassword = bcrypt.hashSync(password, 10);

    const result = db.prepare(`
      INSERT INTO users (email, password, name, phone, role) VALUES (?, ?, ?, ?, 'user')
    `).run(email, hashedPassword, name, phone || null);

    const newUser = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = generateToken(newUser);

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: newUser.id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role
      }
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/auth/me
 * Returns current user profile
 */
router.get('/me', authenticateToken, (req, res) => {
  try {
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      avatar: user.avatar,
      created_at: user.created_at
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * POST /api/auth/logout
 */
router.post('/logout', authenticateToken, (req, res) => {
  // =============================================
  // SECURITY ISSUE: JWT not blacklisted on logout
  // SECURE: Maintain token blacklist or use short-lived tokens with refresh
  // =============================================
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
