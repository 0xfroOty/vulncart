/**
 * Upload Routes
 * [VULN] Weak File Upload Validation
 */

const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database/db');
const { authenticateToken } = require('../middleware/auth');

// Ensure upload dirs exist
const uploadDir = path.join(__dirname, '../uploads/avatars');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

// =============================================
// [VULN] WEAK FILE UPLOAD: Only checks MIME type from request headers
// Attacker can upload a PHP/JS file with image Content-Type header
// SECURE: Validate file magic bytes (actual content), not just extension/mime
// =============================================
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    // [VULN] Filename based on original name - path traversal possible
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${req.user.id}_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    // =============================================
    // [VULN] Only checks mimetype from request - easily bypassed
    // Attacker sends: Content-Type: image/jpeg for a .php file
    // SECURE: Check actual file content/magic bytes using 'file-type' library
    // =============================================
    const allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

/**
 * POST /api/upload/avatar
 *
 * [VULN-10] WEAK FILE UPLOAD:
 *   - MIME type check only (bypassed by setting Content-Type header in Burp)
 *   - No magic byte validation
 *   - Uploaded files served directly via /uploads/ static route
 *
 * Burp Demo:
 *   Create a file named shell.php containing: <?php system($_GET['cmd']); ?>
 *   Intercept the multipart upload request
 *   Change Content-Type from application/octet-stream to image/jpeg
 *   Change filename from shell.php to shell.php.jpg or keep as shell.php
 *   Upload succeeds - file stored in /uploads/avatars/
 */
router.post('/avatar', authenticateToken, upload.single('avatar'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const avatarUrl = `/uploads/avatars/${req.file.filename}`;

  try {
    db.prepare('UPDATE users SET avatar = ? WHERE id = ?').run(avatarUrl, req.user.id);

    res.json({
      message: 'Avatar uploaded successfully',
      avatar_url: avatarUrl,
      // [VULN] Returns file system details
      file_info: {
        original_name: req.file.originalname,
        stored_name: req.file.filename,
        size: req.file.size,
        mime_type: req.file.mimetype,
        path: req.file.path  // [VULN] Exposes server filesystem path
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Error handler for multer
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message) {
    res.status(400).json({ error: err.message });
  } else {
    next(err);
  }
});

module.exports = router;
