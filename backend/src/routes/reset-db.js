const express = require('express');
const pool = require('../config/database');
const router = express.Router();

// Reset database with fresh schema (DANGEROUS - only for dev)
router.post('/reset-database', async (req, res) => {
  try {
    console.log('🗑️ Starting database reset...');
    
    // Drop all tables in correct order (due to foreign keys)
    const dropTables = `
      DROP TABLE IF EXISTS notifications CASCADE;
      DROP TABLE IF EXISTS resolution_images CASCADE;
      DROP TABLE IF EXISTS issue_images CASCADE;
      DROP TABLE IF EXISTS issues CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `;
    
    await pool.query(dropTables);
    console.log('✅ Dropped all existing tables');

    // Enable UUID extension
    await pool.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    
    // Create trigger function
    const triggerFunction = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = NOW();
          RETURN NEW;
      END;
      $$ language 'plpgsql';
    `;
    await pool.query(triggerFunction);

    // Create users table
    const usersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        phone VARCHAR(20),
        role VARCHAR(20) NOT NULL DEFAULT 'citizen' CHECK (role IN ('citizen', 'authority', 'admin')),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        last_login TIMESTAMP WITH TIME ZONE
      );
    `;
    await pool.query(usersTable);
    console.log('✅ Created users table');

    // Create issues table (with user_id column!)
    const issuesTable = `
      CREATE TABLE IF NOT EXISTS issues (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        category VARCHAR(50) NOT NULL CHECK (category IN ('Pothole', 'Broken Streetlight', 'Garbage Collection', 'Water Issue', 'Road Damage', 'Traffic Signal', 'Park Maintenance', 'Other')),
        priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'resolved', 'rejected')),
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        address TEXT,
        resolution_notes TEXT,
        resolution_image_url TEXT,
        assigned_to VARCHAR(255),
        assignment_notes TEXT,
        resolved_by UUID REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    await pool.query(issuesTable);
    console.log('✅ Created issues table with user_id column');

    // Create other tables
    const otherTables = `
      -- Issue images table
      CREATE TABLE IF NOT EXISTS issue_images (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255),
        size INTEGER,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Resolution images table
      CREATE TABLE IF NOT EXISTS resolution_images (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255),
        size INTEGER,
        uploaded_by UUID REFERENCES users(id),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Notifications table
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        issue_id UUID REFERENCES issues(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
        is_read BOOLEAN DEFAULT false,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );
    `;
    await pool.query(otherTables);
    console.log('✅ Created all other tables');

    // Create indexes
    const indexes = `
      CREATE INDEX IF NOT EXISTS idx_issues_user_id ON issues(user_id);
      CREATE INDEX IF NOT EXISTS idx_issues_status ON issues(status);
      CREATE INDEX IF NOT EXISTS idx_issues_category ON issues(category);
      CREATE INDEX IF NOT EXISTS idx_issues_created_at ON issues(created_at);
      CREATE INDEX IF NOT EXISTS idx_issues_location ON issues(latitude, longitude);
      CREATE INDEX IF NOT EXISTS idx_issue_images_issue_id ON issue_images(issue_id);
      CREATE INDEX IF NOT EXISTS idx_resolution_images_issue_id ON resolution_images(issue_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
      CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
    `;
    await pool.query(indexes);
    console.log('✅ Created all indexes');

    // Insert sample authority users
    const sampleUsers = `
      INSERT INTO users (email, password_hash, full_name, role) VALUES
        ('admin@city.gov', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UnzaOnhpE5UvKZ3iS', 'City Admin', 'admin'),
        ('john.doe@city.gov', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UnzaOnhpE5UvKZ3iS', 'John Doe', 'authority'),
        ('jane.smith@city.gov', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/UnzaOnhpE5UvKZ3iS', 'Jane Smith', 'authority')
      ON CONFLICT (email) DO NOTHING;
    `;
    await pool.query(sampleUsers);
    console.log('✅ Inserted sample authority users');

    console.log('🎉 Database reset completed successfully!');
    res.json({ 
      message: 'Database reset completed successfully',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Database reset failed:', error);
    res.status(500).json({ 
      error: 'Database reset failed',
      details: error.message
    });
  }
});

module.exports = router;
