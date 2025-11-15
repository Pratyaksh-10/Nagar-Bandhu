const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Health check endpoint for Railway deployment
router.get('/', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    message: 'NagarBandhu API is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Database initialization endpoint (use with caution - should be secured in production)
router.post('/init-db', async (req, res) => {
  try {
    console.log('🔄 Database initialization requested...');
    
    // Create database connection using the same config as the main app
    const databaseConfig = process.env.DATABASE_URL ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    } : {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'civic_issues',
      user: process.env.DB_USER || 'civic_user',
      password: process.env.DB_PASSWORD || 'civic_password_2024',
    };

    const pool = new Pool({
      ...databaseConfig,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
    });

    console.log('🔄 Testing database connection...');
    const connectionTest = await pool.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('✅ Database connection successful');

    // Check existing tables
    const tableCheck = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const existingTables = tableCheck.rows.map(row => row.table_name);
    console.log('Existing tables:', existingTables);

    // Read and execute schema
    console.log('🔄 Reading database schema...');
    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    
    if (!fs.existsSync(schemaPath)) {
      throw new Error('Schema file not found at: ' + schemaPath);
    }

    const schema = fs.readFileSync(schemaPath, 'utf8');
    const statements = schema.split(';').filter(stmt => stmt.trim());

    console.log(`🔄 Executing ${statements.length} schema statements...`);
    const results = [];

    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (statement) {
        try {
          await pool.query(statement);
          results.push(`✅ Statement ${i + 1}: Success`);
        } catch (error) {
          if (error.message.includes('already exists')) {
            results.push(`⚠️ Statement ${i + 1}: Already exists (skipped)`);
          } else {
            results.push(`❌ Statement ${i + 1}: ${error.message}`);
            console.error(`Error in statement ${i + 1}:`, error.message);
          }
        }
      }
    }

    // Final table verification
    const finalTableCheck = await pool.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const finalTables = finalTableCheck.rows.map(row => ({
      name: row.table_name,
      columns: parseInt(row.column_count)
    }));

    await pool.end();

    console.log('✅ Database initialization completed');

    res.status(200).json({
      status: 'SUCCESS',
      message: 'Database initialized successfully',
      timestamp: new Date().toISOString(),
      connectionInfo: {
        currentTime: connectionTest.rows[0].current_time,
        postgresVersion: connectionTest.rows[0].pg_version.split(' ')[0]
      },
      existingTables,
      finalTables,
      executionResults: results
    });

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    res.status(500).json({
      status: 'ERROR',
      message: 'Database initialization failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Database status check endpoint
router.get('/db-status', async (req, res) => {
  try {
    const databaseConfig = process.env.DATABASE_URL ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
    } : {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'civic_issues',
      user: process.env.DB_USER || 'civic_user',
      password: process.env.DB_PASSWORD || 'civic_password_2024',
    };

    const pool = new Pool({
      ...databaseConfig,
      max: 5,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    const result = await pool.query('SELECT NOW() as current_time');
    
    const tableCheck = await pool.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);

    const tables = tableCheck.rows.map(row => ({
      name: row.table_name,
      columns: parseInt(row.column_count)
    }));

    await pool.end();

    res.status(200).json({
      status: 'CONNECTED',
      message: 'Database connection successful',
      timestamp: new Date().toISOString(),
      currentTime: result.rows[0].current_time,
      tablesCount: tables.length,
      tables
    });

  } catch (error) {
    res.status(500).json({
      status: 'DISCONNECTED',
      message: 'Database connection failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;
