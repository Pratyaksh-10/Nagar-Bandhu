const express = require('express');
const { authenticateToken, requireRole } = require('../middleware/auth');
const pool = require('../config/database');

const router = express.Router();

// Get dashboard analytics
router.get('/dashboard', authenticateToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const [issueStats, recentIssues, categoryStats, priorityStats] = await Promise.all([
      // Issue status statistics
      pool.query(`
        SELECT 
          status,
          COUNT(*) as count
        FROM issues 
        GROUP BY status
      `),
      
      // Recent issues (last 10)
      pool.query(`
        SELECT i.*, u.first_name, u.last_name
        FROM issues i
        LEFT JOIN users u ON i.user_id = u.id
        ORDER BY i.created_at DESC
        LIMIT 10
      `),
      
      // Category breakdown
      pool.query(`
        SELECT 
          category,
          COUNT(*) as count
        FROM issues 
        GROUP BY category
        ORDER BY count DESC
      `),
      
      // Priority breakdown
      pool.query(`
        SELECT 
          priority,
          COUNT(*) as count
        FROM issues 
        GROUP BY priority
      `)
    ]);

    const stats = {
      issues: issueStats.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, { pending: 0, in_progress: 0, resolved: 0, rejected: 0 }),
      categories: categoryStats.rows,
      priorities: priorityStats.rows.reduce((acc, row) => {
        acc[row.priority] = parseInt(row.count);
        return acc;
      }, { low: 0, medium: 0, high: 0 })
    };

    res.json({
      stats,
      recentIssues: recentIssues.rows
    });

  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

// Get map data (issues with coordinates)
router.get('/map-data', authenticateToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const { status, category, priority } = req.query;

    let query = `
      SELECT 
        id, title, category, priority, status, 
        latitude, longitude, address, created_at
      FROM issues 
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 0;

    if (status) {
      query += ` AND status = $${++paramCount}`;
      params.push(status);
    }

    if (category) {
      query += ` AND category = $${++paramCount}`;
      params.push(category);
    }

    if (priority) {
      query += ` AND priority = $${++paramCount}`;
      params.push(priority);
    }

    const result = await pool.query(query, params);

    res.json({
      issues: result.rows.map(issue => ({
        id: issue.id,
        title: issue.title,
        category: issue.category,
        priority: issue.priority,
        status: issue.status,
        coordinates: [issue.latitude, issue.longitude],
        address: issue.address,
        createdAt: issue.created_at
      }))
    });

  } catch (error) {
    console.error('Map data error:', error);
    res.status(500).json({ error: 'Failed to fetch map data' });
  }
});

// Assign issue to staff
router.patch('/issues/:id/assign', authenticateToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, notes } = req.body;

    const result = await pool.query(
      `UPDATE issues 
       SET assigned_to = $1, assignment_notes = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [assignedTo, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    res.json({
      message: 'Issue assigned successfully',
      issue: result.rows[0]
    });

  } catch (error) {
    console.error('Assign issue error:', error);
    res.status(500).json({ error: 'Failed to assign issue' });
  }
});

// Get performance metrics
router.get('/metrics', authenticateToken, requireRole(['authority', 'admin']), async (req, res) => {
  try {
    const { period = '30' } = req.query; // days

    const [resolutionTimes, issuesByDay, topCategories] = await Promise.all([
      // Average resolution times
      pool.query(`
        SELECT 
          AVG(EXTRACT(EPOCH FROM (updated_at - created_at))/3600) as avg_hours,
          category
        FROM issues 
        WHERE status = 'resolved' 
          AND created_at >= NOW() - INTERVAL '${parseInt(period)} days'
        GROUP BY category
      `),
      
      // Issues created per day
      pool.query(`
        SELECT 
          DATE(created_at) as date,
          COUNT(*) as count
        FROM issues 
        WHERE created_at >= NOW() - INTERVAL '${parseInt(period)} days'
        GROUP BY DATE(created_at)
        ORDER BY date DESC
      `),
      
      // Most common categories
      pool.query(`
        SELECT 
          category,
          COUNT(*) as count
        FROM issues 
        WHERE created_at >= NOW() - INTERVAL '${parseInt(period)} days'
        GROUP BY category
        ORDER BY count DESC
        LIMIT 5
      `)
    ]);

    res.json({
      resolutionTimes: resolutionTimes.rows,
      issuesByDay: issuesByDay.rows,
      topCategories: topCategories.rows
    });

  } catch (error) {
    console.error('Metrics error:', error);
    res.status(500).json({ error: 'Failed to fetch metrics' });
  }
});

module.exports = router;
