const express = require('express');
const router = express.Router();
const { Pool } = require('pg');

// Simple database initialization route
router.post('/init', async (req, res) => {
  try {
    // Add basic protection - only allow in production for security
    if (process.env.NODE_ENV !== 'production') {
      return res.status(403).json({ error: 'Database initialization only allowed in production' });
    }
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    });

    // Create tables schema - embedded directly to avoid file path issues
    const schema = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'citizen' CHECK (role IN ('citizen', 'authority')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Drop existing issues table if it has wrong column name
DROP TABLE IF EXISTS issue_updates CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS issues CASCADE;

-- Issues table with correct column names
CREATE TABLE IF NOT EXISTS issues (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    priority VARCHAR(50) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'closed')),
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    address TEXT,
    image_url TEXT,
    user_id INTEGER REFERENCES users(id),
    assigned_to INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Issue updates table
CREATE TABLE IF NOT EXISTS issue_updates (
    id SERIAL PRIMARY KEY,
    issue_id INTEGER REFERENCES issues(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    update_text TEXT NOT NULL,
    status VARCHAR(50),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
CREATE INDEX IF NOT EXISTS idx_issues_category ON issues(category);
CREATE INDEX IF NOT EXISTS idx_issues_created_by ON issues(created_by);
CREATE INDEX IF NOT EXISTS idx_issues_location ON issues(latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_issue_updates_issue_id ON issue_updates(issue_id);

-- Insert default authority user if not exists
INSERT INTO users (email, password, full_name, role) 
SELECT 'admin@nagarbandhu.com', '$2b$10$rQZ8yYWZ9vJw.NjH4xXJ8OuBYYYtFLZf7qYg4vQhGLlFzUJHgzJUe', 'System Administrator', 'authority'
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'admin@nagarbandhu.com');
    `;

    // Execute the schema
    await pool.query(schema);

    // Check table counts
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);

    const userCount = await pool.query('SELECT COUNT(*) FROM users');
    const issueCount = await pool.query('SELECT COUNT(*) FROM issues');

    await pool.end();

    res.json({
      success: true,
      message: 'Database initialized successfully',
      tables: tablesResult.rows.map(row => row.table_name),
      counts: {
        users: parseInt(userCount.rows[0].count),
        issues: parseInt(issueCount.rows[0].count)
      }
    });

  } catch (error) {
    console.error('Database initialization error:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
