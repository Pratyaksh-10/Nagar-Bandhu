const { Pool } = require('pg');

async function checkProductionDatabase() {
  // Use DATABASE_URL for Railway production connection
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });

  try {
    console.log('🔄 Connecting to production database...');
    
    // Test connection
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful');
    console.log('⏰ Database time:', result.rows[0].now);

    // Check if tables exist
    console.log('\n🔄 Checking database tables...');
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    
    const tablesResult = await pool.query(tablesQuery);
    console.log('\n📋 Tables in database:');
    if (tablesResult.rows.length === 0) {
      console.log('❌ No tables found! Database needs initialization.');
    } else {
      tablesResult.rows.forEach(row => {
        console.log(`✅ ${row.table_name}`);
      });
    }

    // Check users table structure
    if (tablesResult.rows.some(row => row.table_name === 'users')) {
      console.log('\n🔄 Checking users table...');
      const usersCount = await pool.query('SELECT COUNT(*) FROM users');
      console.log(`👥 Users count: ${usersCount.rows[0].count}`);
    }

    // Check issues table structure
    if (tablesResult.rows.some(row => row.table_name === 'issues')) {
      console.log('\n🔄 Checking issues table...');
      const issuesCount = await pool.query('SELECT COUNT(*) FROM issues');
      console.log(`📋 Issues count: ${issuesCount.rows[0].count}`);
    }

    console.log('\n✅ Database check complete!');
    
  } catch (error) {
    console.error('❌ Database error:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 Database connection refused - check if PostgreSQL is running');
    } else if (error.code === '42P01') {
      console.error('💡 Table does not exist - database needs initialization');
    }
  } finally {
    await pool.end();
  }
}

// Set environment for production check
process.env.NODE_ENV = 'production';
process.env.DATABASE_URL = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/civic_issues';

checkProductionDatabase().catch(console.error);
