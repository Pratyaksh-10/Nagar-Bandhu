require('dotenv').config();
const { Pool } = require('pg');

async function testDatabase() {
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'civic_issues',
    user: process.env.DB_USER || 'civic_user',
    password: process.env.DB_PASSWORD || 'civic_password_2024',
  });

  try {
    console.log('🔄 Testing database connection...');
    
    // Test basic connection
    const timeResult = await pool.query('SELECT NOW() as current_time');
    console.log('✅ Connection successful');
    console.log('⏰ Current database time:', timeResult.rows[0].current_time);

    // Test tables
    const tablesResult = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📊 Available tables:');
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // Test user table
    const userCount = await pool.query('SELECT COUNT(*) as count FROM users');
    console.log(`👥 Users in database: ${userCount.rows[0].count}`);

    // Test issues table
    const issueCount = await pool.query('SELECT COUNT(*) as count FROM issues');
    console.log(`📝 Issues in database: ${issueCount.rows[0].count}`);

    console.log('✅ Database test completed successfully!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.error('💡 Make sure PostgreSQL is running and credentials are correct');
    process.exit(1);
  } finally {
    await pool.end();
  }
}

testDatabase();
