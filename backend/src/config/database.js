const { Pool } = require('pg');

// For development, use mock database by default
// To use PostgreSQL, set USE_POSTGRES=true in environment variables
const usePostgres = process.env.USE_POSTGRES === 'true';

let pool;

if (usePostgres) {
  try {
    // Use DATABASE_URL if provided (for Railway/Heroku deployment)
    // Otherwise use individual environment variables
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

    pool = new Pool({
      ...databaseConfig,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    pool.on('connect', () => {
      console.log('✅ Connected to PostgreSQL database');
    });

    pool.on('error', (err) => {
      console.error('❌ PostgreSQL error:', err.message);
      console.log('🔄 Falling back to mock database...');
      pool = require('./mockDb');
    });

    // Test connection
    pool.query('SELECT NOW()').catch((err) => {
      console.error('❌ Database connection failed:', err.message);
      console.log('🔄 Using mock database for development...');
      pool = require('./mockDb');
    });

  } catch (error) {
    console.error('❌ Database setup failed:', error.message);
    console.log('🔄 Using mock database for development...');
    pool = require('./mockDb');
  }
} else {
  console.log('🔄 Using mock database for development (set USE_POSTGRES=true to use PostgreSQL)...');
  pool = require('./mockDb');
}

module.exports = pool;
