const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/user/stores
router.get('/stores', async (req, res) => {
  const { name, address, sortBy = 'name', order = 'asc' } = req.query;

  const allowedSortFields = ['name', 'address', 'avg_rating'];
  const safeSort = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const safeOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  try {
    let conditions = [];
    let params = [req.user.id];
    let idx = 2;

    if (name) { conditions.push(`LOWER(s.name) LIKE $${idx++}`); params.push(`%${name.toLowerCase()}%`); }
    if (address) { conditions.push(`LOWER(s.address) LIKE $${idx++}`); params.push(`%${address.toLowerCase()}%`); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT s.id, s.name, s.address, s.email,
        ROUND(AVG(r.rating), 2) AS avg_rating,
        COUNT(r.id) AS total_ratings,
        ur.rating AS user_rating, ur.id AS user_rating_id
       FROM stores s
       LEFT JOIN ratings r ON r.store_id = s.id
       LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
       ${whereClause}
       GROUP BY s.id, ur.rating, ur.id
       ORDER BY ${safeSort === 'avg_rating' ? 'avg_rating' : `s.${safeSort}`} ${safeOrder} NULLS LAST`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/user/ratings
router.post('/ratings', authorize('user'), [
  body('store_id').isInt({ min: 1 }).withMessage('Valid store ID required'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { store_id, rating } = req.body;

  try {
    const store = await pool.query('SELECT id FROM stores WHERE id = $1', [store_id]);
    if (store.rows.length === 0) return res.status(404).json({ message: 'Store not found' });

    const existing = await pool.query(
      'SELECT id FROM ratings WHERE user_id = $1 AND store_id = $2',
      [req.user.id, store_id]
    );
    if (existing.rows.length > 0) return res.status(409).json({ message: 'Rating already exists, use PUT to update' });

    const result = await pool.query(
      'INSERT INTO ratings (user_id, store_id, rating) VALUES ($1,$2,$3) RETURNING *',
      [req.user.id, store_id, rating]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/user/ratings/:id
router.put('/ratings/:id', authorize('user'), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { rating } = req.body;

  try {
    const existing = await pool.query(
      'SELECT id FROM ratings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.id]
    );
    if (existing.rows.length === 0) return res.status(404).json({ message: 'Rating not found' });

    const result = await pool.query(
      'UPDATE ratings SET rating = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *',
      [rating, req.params.id, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/user/password
router.put('/password', [
  body('currentPassword').notEmpty().withMessage('Current password required'),
  body('newPassword')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password needs a special character'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { currentPassword, newPassword } = req.body;

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!isMatch) return res.status(400).json({ message: 'Current password is incorrect' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(newPassword, salt);
    await pool.query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [password_hash, req.user.id]);
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
