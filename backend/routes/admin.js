const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult, query } = require('express-validator');
const pool = require('../config/db');
const { authenticate, authorize } = require('../middleware/auth');

// All admin routes require authentication and admin role
router.use(authenticate, authorize('admin'));

// GET /api/admin/dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const usersCount = await pool.query("SELECT COUNT(*) FROM users WHERE role != 'admin'");
    const storesCount = await pool.query('SELECT COUNT(*) FROM stores');
    const ratingsCount = await pool.query('SELECT COUNT(*) FROM ratings');

    res.json({
      totalUsers: parseInt(usersCount.rows[0].count),
      totalStores: parseInt(storesCount.rows[0].count),
      totalRatings: parseInt(ratingsCount.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
  const { name, email, address, role, sortBy = 'name', order = 'asc' } = req.query;

  const allowedSortFields = ['name', 'email', 'address', 'role', 'created_at'];
  const allowedOrders = ['asc', 'desc'];
  const safeSort = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const safeOrder = allowedOrders.includes(order.toLowerCase()) ? order.toUpperCase() : 'ASC';

  try {
    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`LOWER(u.name) LIKE $${idx++}`); params.push(`%${name.toLowerCase()}%`); }
    if (email) { conditions.push(`LOWER(u.email) LIKE $${idx++}`); params.push(`%${email.toLowerCase()}%`); }
    if (address) { conditions.push(`LOWER(u.address) LIKE $${idx++}`); params.push(`%${address.toLowerCase()}%`); }
    if (role) { conditions.push(`u.role = $${idx++}`); params.push(role); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
        CASE WHEN u.role = 'store_owner' THEN (
          SELECT ROUND(AVG(r.rating), 2) FROM stores s
          JOIN ratings r ON r.store_id = s.id
          WHERE s.owner_id = u.id
        ) ELSE NULL END AS store_rating
       FROM users u
       ${whereClause}
       ORDER BY u.${safeSort} ${safeOrder}`,
      params
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/users/:id
router.get('/users/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
        CASE WHEN u.role = 'store_owner' THEN (
          SELECT ROUND(AVG(r.rating), 2) FROM stores s
          JOIN ratings r ON r.store_id = s.id
          WHERE s.owner_id = u.id
        ) ELSE NULL END AS store_rating
       FROM users u WHERE u.id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/admin/users
router.post('/users', [
  body('name').trim().isLength({ min: 20, max: 60 }).withMessage('Name must be 20–60 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('address').trim().isLength({ max: 400 }).withMessage('Address max 400 characters'),
  body('password')
    .isLength({ min: 8, max: 16 }).withMessage('Password must be 8-16 characters')
    .matches(/[A-Z]/).withMessage('Password needs an uppercase letter')
    .matches(/[!@#$%^&*(),.?":{}|<>]/).withMessage('Password needs a special character'),
  body('role').isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address, password, role } = req.body;

  try {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ message: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const result = await pool.query(
      'INSERT INTO users (name, email, password_hash, address, role) VALUES ($1,$2,$3,$4,$5) RETURNING id, name, email, address, role',
      [name, email, password_hash, address, role]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/stores
router.get('/stores', async (req, res) => {
  const { name, email, address, sortBy = 'name', order = 'asc' } = req.query;

  const allowedSortFields = ['name', 'email', 'address', 'avg_rating', 'created_at'];
  const safeSort = allowedSortFields.includes(sortBy) ? sortBy : 'name';
  const safeOrder = order.toLowerCase() === 'desc' ? 'DESC' : 'ASC';

  try {
    let conditions = [];
    let params = [];
    let idx = 1;

    if (name) { conditions.push(`LOWER(s.name) LIKE $${idx++}`); params.push(`%${name.toLowerCase()}%`); }
    if (email) { conditions.push(`LOWER(s.email) LIKE $${idx++}`); params.push(`%${email.toLowerCase()}%`); }
    if (address) { conditions.push(`LOWER(s.address) LIKE $${idx++}`); params.push(`%${address.toLowerCase()}%`); }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const result = await pool.query(
      `SELECT s.id, s.name, s.email, s.address, s.created_at,
        u.name AS owner_name, u.email AS owner_email,
        ROUND(AVG(r.rating), 2) AS avg_rating,
        COUNT(r.id) AS total_ratings
       FROM stores s
       LEFT JOIN users u ON s.owner_id = u.id
       LEFT JOIN ratings r ON r.store_id = s.id
       ${whereClause}
       GROUP BY s.id, u.name, u.email
       ORDER BY ${safeSort === 'avg_rating' ? 'avg_rating' : `s.${safeSort}`} ${safeOrder} NULLS LAST`,
      params
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/admin/stores
router.post('/stores', [
  body('name').trim().isLength({ min: 20, max: 60 }).withMessage('Name must be 20–60 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('address').trim().isLength({ max: 400 }).withMessage('Address max 400 characters'),
  body('owner_id').optional({ nullable: true }).isInt().withMessage('Owner ID must be integer'),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { name, email, address, owner_id } = req.body;

  try {
    const existing = await pool.query('SELECT id FROM stores WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ message: 'Store email already exists' });

    if (owner_id) {
      const owner = await pool.query("SELECT id FROM users WHERE id = $1 AND role = 'store_owner'", [owner_id]);
      if (owner.rows.length === 0) return res.status(400).json({ message: 'Owner not found or not a store_owner' });
    }

    const result = await pool.query(
      'INSERT INTO stores (name, email, address, owner_id) VALUES ($1,$2,$3,$4) RETURNING *',
      [name, email, address, owner_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/admin/store-owners - list users with role store_owner for dropdown
router.get('/store-owners', async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email FROM users WHERE role = 'store_owner' ORDER BY name"
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
