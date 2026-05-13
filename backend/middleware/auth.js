/**
 * Authentication Middleware
 */

const jwt = require('jsonwebtoken');

// =============================================
// WEAK JWT: Hardcoded weak secret key
// SECURE: Use strong randomly generated secret (min 256-bit)
//         Store in environment variables, never hardcode
// =============================================
const JWT_SECRET = process.env.JWT_SECRET || 'vulncart_secret_2024';

/**
 * Verify JWT token - required authentication
 */
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  // =============================================
  // WEAK JWT VALIDATION: No algorithm pinning
  // SECURE: Explicitly specify algorithm: jwt.verify(token, secret, { algorithms: ['HS256'] })
  // =============================================
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ 
        error: 'Invalid or expired token',
        details: err.message  // [VULN] Exposes JWT error details
      });
    }
    req.user = user;
    next();
  });
};

/**
 * Optional authentication - attaches user if token present
 */
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (token) {
    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (!err) req.user = user;
    });
  }
  next();
};

/**
 * Require admin role
 * BROKEN ACCESS CONTROL: Only checks role from JWT payload
 * An attacker who modifies the JWT payload can bypass this
 */
const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  
  // =============================================
  // BROKEN ACCESS CONTROL: Trusts JWT payload role without server-side verification
  // SECURE: Always verify role from database, not just from token
  // =============================================
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  
  next();
};

const generateToken = (user) => {
  // =============================================
  // WEAK JWT: Weak secret, long expiry, includes sensitive data in payload
  // SECURE: Use strong secret, short expiry, minimal payload
  // =============================================
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,       // [VULN] Role in payload can be forged if secret is weak
      phone: user.phone      // [VULN] Unnecessary sensitive data in JWT payload
    },
    JWT_SECRET,
    { expiresIn: '7d' }    // [VULN] Very long expiry with no refresh token rotation
  );
};

module.exports = { authenticateToken, optionalAuth, requireAdmin, generateToken, JWT_SECRET };
