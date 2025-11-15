const express = require('express');
const Joi = require('joi');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');
const path = require('path');
const pool = require('../config/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Helper function to generate full image URLs
const getFullImageUrl = (filename, type = 'issues') => {
  if (!filename) return null;
  const baseUrl = process.env.NODE_ENV === 'production' 
    ? 'https://nagarbandhu-production.up.railway.app'
    : 'http://localhost:5000';
  return `${baseUrl}/uploads/${type}/${filename}`;
};

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = file.fieldname === 'resolution_image' 
      ? path.join(__dirname, '../../uploads/resolutions/')
      : path.join(__dirname, '../../uploads/issues/');
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Check file type
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Validation schemas
const createIssueSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().optional().allow(''),
  category: Joi.string().valid('Pothole', 'Broken Streetlight', 'Garbage Collection', 'Water Issue', 'Road Damage', 'Traffic Signal', 'Park Maintenance', 'Other').required(),
  latitude: Joi.number().min(-90).max(90).required(),
  longitude: Joi.number().min(-180).max(180).required(),
  address: Joi.string().optional().allow(''),
  priority: Joi.string().valid('low', 'medium', 'high').default('medium')
});

const updateIssueSchema = Joi.object({
  status: Joi.string().valid('pending', 'in_progress', 'resolved', 'rejected').required(),
  assigned_to: Joi.string().optional().allow(''),
  resolution_notes: Joi.string().optional().allow('')
});

// Get current user's issues (must be before other routes with parameters)
router.get('/my-issues', authenticateToken, async (req, res) => {
  try {
    const query = `
      SELECT i.*, u.full_name, u.email,
             img.filename as image_filename
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id  
      LEFT JOIN issue_images img ON i.id = img.issue_id
      WHERE i.user_id = $1
      ORDER BY i.created_at DESC
    `;

    const result = await pool.query(query, [req.user.id]);
    
    // Format the response to match frontend expectations
    const issues = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category,
      status: row.status,
      location: {
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        address: row.address
      },
      image_url: getFullImageUrl(row.image_filename),
      created_at: row.created_at,
      updated_at: row.updated_at,
      user: {
        full_name: row.full_name,
        email: row.email
      },
      resolution_notes: row.resolution_notes,
      resolution_image_url: row.resolution_image_url,
      assigned_to: row.assigned_to
    }));

    res.json(issues);

  } catch (error) {
    console.error('Get my issues error:', error);
    res.status(500).json({ error: 'Failed to fetch your issues' });
  }
});

// Get all issues (with filters)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { 
      status, 
      category, 
      priority, 
      userId, 
      page = 1, 
      limit = 100,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    let query = `
      SELECT i.*, u.full_name, u.email,
             img.filename as image_filename
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN issue_images img ON i.id = img.issue_id
      WHERE 1=1
    `;

    const params = [];
    let paramCount = 0;

    // Citizens can only see their own issues in this endpoint
    if (req.user.role === 'citizen') {
      query += ` AND i.user_id = $${++paramCount}`;
      params.push(req.user.id);
    }

    if (status) {
      query += ` AND i.status = $${++paramCount}`;
      params.push(status);
    }

    if (category) {
      query += ` AND i.category = $${++paramCount}`;
      params.push(category);
    }

    if (priority) {
      query += ` AND i.priority = $${++paramCount}`;
      params.push(priority);
    }

    if (userId && req.user.role !== 'citizen') {
      query += ` AND i.user_id = $${++paramCount}`;
      params.push(userId);
    }

    query += ` ORDER BY i.${sortBy} ${sortOrder.toUpperCase()}`;
    query += ` LIMIT $${++paramCount} OFFSET $${++paramCount}`;
    params.push(parseInt(limit), (parseInt(page) - 1) * parseInt(limit));

    const result = await pool.query(query, params);

    // Format the response to match frontend expectations
    const issues = result.rows.map(row => ({
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category,
      status: row.status,
      location: {
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        address: row.address
      },
      image_url: getFullImageUrl(row.image_filename),
      created_at: row.created_at,
      updated_at: row.updated_at,
      user: {
        full_name: row.full_name,
        email: row.email
      },
      resolution_notes: row.resolution_notes,
      resolution_image_url: row.resolution_image_url,
      assigned_to: row.assigned_to
    }));

    res.json(issues);

  } catch (error) {
    console.error('Get issues error:', error);
    res.status(500).json({ error: 'Failed to fetch issues' });
  }
});

// Get single issue
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    let query = `
      SELECT i.*, u.full_name, u.email,
             (CASE WHEN img.filename IS NOT NULL THEN '/uploads/issues/' || img.filename ELSE NULL END) as image_url
      FROM issues i
      LEFT JOIN users u ON i.user_id = u.id
      LEFT JOIN issue_images img ON i.id = img.issue_id
      WHERE i.id = $1
    `;

    const params = [id];

    // Citizens can only view their own issues
    if (req.user.role === 'citizen') {
      query += ' AND i.user_id = $2';
      params.push(req.user.id);
    }

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found or access denied' });
    }

    const row = result.rows[0];
    const issue = {
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category,
      status: row.status,
      location: {
        latitude: parseFloat(row.latitude),
        longitude: parseFloat(row.longitude),
        address: row.address
      },
      image_url: row.image_url,
      created_at: row.created_at,
      updated_at: row.updated_at,
      user: {
        full_name: row.full_name,
        email: row.email
      },
      resolution_notes: row.resolution_notes,
      resolution_image_url: row.resolution_image_url,
      assigned_to: row.assigned_to
    };

    res.json({ issue });

  } catch (error) {
    console.error('Get issue error:', error);
    res.status(500).json({ error: 'Failed to fetch issue' });
  }
});

// Create new issue
router.post('/', authenticateToken, upload.single('image'), async (req, res) => {
  try {
    const { title, description, category, latitude, longitude, address, priority } = req.body;
    
    // Validate required fields
    if (!title || !category || !latitude || !longitude) {
      return res.status(400).json({ error: 'Missing required fields: title, category, latitude, longitude' });
    }

    const issueId = uuidv4();
    let imageUrl = null;
    
    // Handle uploaded image
    if (req.file) {
      imageUrl = `/uploads/issues/${req.file.filename}`;
    }

    const result = await pool.query(
      `INSERT INTO issues (id, user_id, title, description, category, latitude, longitude, address, priority, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'pending', NOW(), NOW())
       RETURNING *`,
      [issueId, req.user.id, title, description || '', category, parseFloat(latitude), parseFloat(longitude), address || '', priority || 'medium']
    );

    const issue = result.rows[0];

    // Save image reference if uploaded
    if (req.file) {
      await pool.query(
        'INSERT INTO issue_images (id, issue_id, filename, original_name, size) VALUES ($1, $2, $3, $4, $5)',
        [uuidv4(), issueId, req.file.filename, req.file.originalname, req.file.size]
      );
    }

    res.status(201).json({
      message: 'Issue created successfully',
      issue: {
        ...issue,
        image_url: imageUrl
      }
    });

  } catch (error) {
    console.error('Create issue error:', error);
    res.status(500).json({ error: 'Failed to create issue' });
  }
});

// Update issue (authority only)
router.put('/:id', authenticateToken, upload.single('resolution_image'), async (req, res) => {
  try {
    if (req.user.role === 'citizen') {
      return res.status(403).json({ error: 'Only authorities can update issues' });
    }

    const { id } = req.params;
    const { status, assigned_to, resolution_notes } = req.body;
    
    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    let resolutionImageUrl = null;
    if (req.file) {
      resolutionImageUrl = `/uploads/resolutions/${req.file.filename}`;
    }

    const result = await pool.query(
      `UPDATE issues 
       SET status = $1, assigned_to = $2, resolution_notes = $3, resolution_image_url = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [status, assigned_to || null, resolution_notes || null, resolutionImageUrl, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Save resolution image reference if uploaded
    if (req.file) {
      await pool.query(
        'INSERT INTO resolution_images (id, issue_id, filename, original_name, size, uploaded_by) VALUES ($1, $2, $3, $4, $5, $6)',
        [uuidv4(), id, req.file.filename, req.file.originalname, req.file.size, req.user.id]
      );
    }

    res.json({
      message: 'Issue updated successfully',
      issue: result.rows[0]
    });

  } catch (error) {
    console.error('Update issue error:', error);
    res.status(500).json({ error: 'Failed to update issue' });
  }
});

// Update issue status (authority/admin only)
router.put('/:id/status', authenticateToken, async (req, res) => {
  try {
    // Only authorities and admins can update status
    if (!['authority', 'admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Authority role required.' });
    }

    const { id } = req.params;
    const { status, assigned_to, resolution_notes } = req.body;

    // Validate status
    const validStatuses = ['pending', 'in_progress', 'resolved', 'rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Build update query dynamically
    let updateFields = ['status = $2', 'updated_at = NOW()'];
    let params = [id, status];
    let paramCount = 2;

    if (assigned_to !== undefined) {
      paramCount++;
      updateFields.push(`assigned_to = $${paramCount}`);
      params.push(assigned_to);
    }

    if (resolution_notes !== undefined) {
      paramCount++;
      updateFields.push(`resolution_notes = $${paramCount}`);
      params.push(resolution_notes);
    }

    if (status === 'resolved') {
      paramCount++;
      updateFields.push(`resolved_by = $${paramCount}`);
      params.push(req.user.id);
    }

    const query = `
      UPDATE issues 
      SET ${updateFields.join(', ')}
      WHERE id = $1
      RETURNING id, status, assigned_to, resolution_notes, updated_at
    `;

    const result = await pool.query(query, params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    // Create notification for the issue reporter
    const notificationQuery = `
      INSERT INTO notifications (user_id, issue_id, title, message, type)
      SELECT i.user_id, i.id, 'Issue Status Update', 
             'Your issue "' || i.title || '" status has been updated to: ' || $2, 'info'
      FROM issues i
      WHERE i.id = $1
    `;
    await pool.query(notificationQuery, [id, status]);

    res.json({
      message: 'Status updated successfully',
      issue: result.rows[0]
    });

  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Failed to update status' });
  }
});

// Delete issue (user's own issue only)
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    let query = 'DELETE FROM issues WHERE id = $1';
    const params = [id];

    // Citizens can only delete their own issues
    if (req.user.role === 'citizen') {
      query += ' AND user_id = $2';
      params.push(req.user.id);
    }

    const result = await pool.query(query + ' RETURNING id', params);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found or access denied' });
    }

    res.json({ message: 'Issue deleted successfully' });

  } catch (error) {
    console.error('Delete issue error:', error);
    res.status(500).json({ error: 'Failed to delete issue' });
  }
});

module.exports = router;
