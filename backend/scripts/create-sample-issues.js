const pool = require('../src/config/database');

async function insertSampleIssue() {
  try {
    // Get a citizen user first
    const userResult = await pool.query('SELECT id FROM users WHERE role = $1 LIMIT 1', ['citizen']);
    if (userResult.rows.length === 0) {
      console.log('No citizen users found. Please register a citizen first.');
      return;
    }
    
    const userId = userResult.rows[0].id;
    
    const result = await pool.query(`
      INSERT INTO issues (user_id, title, description, category, latitude, longitude, address, priority)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, title
    `, [
      userId,
      'Pothole on Main Street',
      'Large pothole causing damage to vehicles near the intersection',
      'Pothole',
      40.7128,
      -74.0060,
      'Main Street & 5th Avenue, New York',
      'high'
    ]);
    
    console.log('✅ Sample issue created:', result.rows[0]);

    // Create another sample issue
    const result2 = await pool.query(`
      INSERT INTO issues (user_id, title, description, category, latitude, longitude, address, priority, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id, title
    `, [
      userId,
      'Broken streetlight on Oak Avenue',
      'Street light has been out for 3 days, creating unsafe conditions',
      'Broken Streetlight',
      40.7589,
      -73.9851,
      'Oak Avenue & 3rd Street, New York',
      'medium',
      'in_progress'
    ]);
    
    console.log('✅ Sample issue 2 created:', result2.rows[0]);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    process.exit();
  }
}

insertSampleIssue();
