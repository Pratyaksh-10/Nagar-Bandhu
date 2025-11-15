const express = require('express');
const { authenticateToken } = require('../middleware/auth');
const pool = require('../config/database');

const router = express.Router();

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, first_name, last_name, phone, role, created_at, last_login FROM users WHERE id = $1',
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({ user });

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { firstName, lastName, phone } = req.body;

    const result = await pool.query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, phone = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING id, email, first_name, last_name, phone, role, created_at`,
      [firstName, lastName, phone, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const stats = {};

    if (req.user.role === 'citizen') {
      // Get citizen's issue stats
      const result = await pool.query(
        `SELECT 
           status,
           COUNT(*) as count
         FROM issues 
         WHERE user_id = $1 
         GROUP BY status`,
        [req.user.id]
      );

      stats.issues = result.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, { pending: 0, in_progress: 0, resolved: 0, rejected: 0 });

    } else {
      // Get authority stats
      const [issueStats, categoryStats] = await Promise.all([
        pool.query(`
          SELECT 
            status,
            COUNT(*) as count
          FROM issues 
          GROUP BY status
        `),
        pool.query(`
          SELECT 
            category,
            COUNT(*) as count
          FROM issues 
          GROUP BY category
          ORDER BY count DESC
        `)
      ]);

      stats.issues = issueStats.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, { pending: 0, in_progress: 0, resolved: 0, rejected: 0 });

      stats.categories = categoryStats.rows;
    }

    res.json({ stats });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
