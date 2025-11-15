const express = require('express');
const multer = require('multer');
const sharp = require('sharp');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { authenticateToken } = require('../middleware/auth');
const pool = require('../config/database');

const router = express.Router();

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../uploads');
const issuesDir = path.join(uploadsDir, 'issues');
const resolutionsDir = path.join(uploadsDir, 'resolutions');

[uploadsDir, issuesDir, resolutionsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Multer configuration
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  }
});

// Upload issue images
router.post('/issue-images/:issueId', authenticateToken, upload.array('images', 5), async (req, res) => {
  try {
    const { issueId } = req.params;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Verify issue exists and user has access
    let issueQuery = 'SELECT id, user_id FROM issues WHERE id = $1';
    const issueParams = [issueId];

    if (req.user.role === 'citizen') {
      issueQuery += ' AND user_id = $2';
      issueParams.push(req.user.id);
    }

    const issueResult = await pool.query(issueQuery, issueParams);
    
    if (issueResult.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found or access denied' });
    }

    const uploadedImages = [];

    for (const file of req.files) {
      const filename = `${uuidv4()}.webp`;
      const filepath = path.join(issuesDir, filename);

      // Process and optimize image
      await sharp(file.buffer)
        .resize(1200, 800, { 
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 80 })
        .toFile(filepath);

      // Save to database
      const imageResult = await pool.query(
        `INSERT INTO issue_images (id, issue_id, filename, original_name, size, created_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         RETURNING *`,
        [uuidv4(), issueId, filename, file.originalname, file.size]
      );

      uploadedImages.push({
        ...imageResult.rows[0],
        url: process.env.NODE_ENV === 'production' 
          ? `https://nagarbandhu-production.up.railway.app/uploads/issues/${filename}`
          : `/uploads/issues/${filename}`
      });
    }

    res.json({
      message: 'Images uploaded successfully',
      images: uploadedImages
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Upload resolution images (authority only)
router.post('/resolution-images/:issueId', authenticateToken, upload.array('images', 3), async (req, res) => {
  try {
    if (req.user.role === 'citizen') {
      return res.status(403).json({ error: 'Only authorities can upload resolution images' });
    }

    const { issueId } = req.params;
    
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Verify issue exists
    const issueResult = await pool.query(
      'SELECT id FROM issues WHERE id = $1',
      [issueId]
    );
    
    if (issueResult.rows.length === 0) {
      return res.status(404).json({ error: 'Issue not found' });
    }

    const uploadedImages = [];

    for (const file of req.files) {
      const filename = `resolution_${uuidv4()}.webp`;
      const filepath = path.join(resolutionsDir, filename);

      // Process and optimize image
      await sharp(file.buffer)
        .resize(1200, 800, { 
          fit: 'inside',
          withoutEnlargement: true
        })
        .webp({ quality: 80 })
        .toFile(filepath);

      // Save to database
      const imageResult = await pool.query(
        `INSERT INTO resolution_images (id, issue_id, filename, original_name, size, uploaded_by, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         RETURNING *`,
        [uuidv4(), issueId, filename, file.originalname, file.size, req.user.id]
      );

      uploadedImages.push({
        ...imageResult.rows[0],
        url: `/uploads/resolutions/${filename}`
      });
    }

    res.json({
      message: 'Resolution images uploaded successfully',
      images: uploadedImages
    });

  } catch (error) {
    console.error('Upload resolution error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// Delete image
router.delete('/images/:imageId', authenticateToken, async (req, res) => {
  try {
    const { imageId } = req.params;

    // Get image details
    const imageResult = await pool.query(
      `SELECT ii.*, i.user_id 
       FROM issue_images ii
       LEFT JOIN issues i ON ii.issue_id = i.id
       WHERE ii.id = $1`,
      [imageId]
    );

    if (imageResult.rows.length === 0) {
      return res.status(404).json({ error: 'Image not found' });
    }

    const image = imageResult.rows[0];

    // Check permissions
    if (req.user.role === 'citizen' && image.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Delete file from filesystem
    const filepath = path.join(issuesDir, image.filename);
    if (fs.existsSync(filepath)) {
      fs.unlinkSync(filepath);
    }

    // Delete from database
    await pool.query('DELETE FROM issue_images WHERE id = $1', [imageId]);

    res.json({ message: 'Image deleted successfully' });

  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: 'Failed to delete image' });
  }
});

module.exports = router;
