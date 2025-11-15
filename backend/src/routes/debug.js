const express = require('express');
const pool = require('../config/database');
const bcrypt = require('bcryptjs');
const router = express.Router();

// Check database users (for debugging)
router.get('/check-users', async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, role, full_name, created_at FROM users ORDER BY role, email');
    res.json({
      totalUsers: result.rows.length,
      users: result.rows
    });
  } catch (error) {
    console.error('Check users error:', error);
    res.status(500).json({ error: 'Failed to check users' });
  }
});

// Create authority accounts with correct password hash
router.post('/create-authorities', async (req, res) => {
  try {
    const password = 'password123';
    const hashedPassword = await bcrypt.hash(password, 12);
    
    console.log('Creating authority users with password hash:', hashedPassword.substring(0, 20) + '...');
    
    const authorities = [
      { email: 'admin@city.gov', name: 'City Admin', role: 'admin' },
      { email: 'john.doe@city.gov', name: 'John Doe', role: 'authority' },
      { email: 'jane.smith@city.gov', name: 'Jane Smith', role: 'authority' }
    ];

    const createdUsers = [];

    for (const auth of authorities) {
      try {
        // First check if user exists
        const existingUser = await pool.query('SELECT id FROM users WHERE email = $1', [auth.email]);
        
        if (existingUser.rows.length > 0) {
          console.log(`User ${auth.email} already exists, updating password...`);
          
          // Update password
          await pool.query(
            'UPDATE users SET password_hash = $1 WHERE email = $2',
            [hashedPassword, auth.email]
          );
          
          createdUsers.push({ email: auth.email, status: 'updated' });
        } else {
          console.log(`Creating new user ${auth.email}...`);
          
          // Create new user
          const result = await pool.query(
            `INSERT INTO users (email, password_hash, full_name, role, is_active, created_at)
             VALUES ($1, $2, $3, $4, true, NOW())
             RETURNING id, email, role, full_name`,
            [auth.email, hashedPassword, auth.name, auth.role]
          );
          
          createdUsers.push({ 
            ...result.rows[0], 
            status: 'created' 
          });
        }
      } catch (userError) {
        console.error(`Error with user ${auth.email}:`, userError);
        createdUsers.push({ 
          email: auth.email, 
          status: 'error', 
          error: userError.message 
        });
      }
    }

    res.json({
      message: 'Authority accounts processed',
      results: createdUsers,
      passwordUsed: password
    });

  } catch (error) {
    console.error('Create authorities error:', error);
    res.status(500).json({ error: 'Failed to create authorities' });
  }
});

module.exports = router;
