require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initializeDatabase() {
  // Use postgres superuser for initialization
  const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'civic_issues',
    user: 'postgres', // Use superuser for schema creation
    password: 'postgres', // Try common default password
  });

  try {
    console.log('🔄 Connecting to PostgreSQL database...');
    
    // Test connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connection successful');

    // Read and execute schema
    console.log('🔄 Creating database schema...');
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (const statement of statements) {
      if (statement.trim()) {
        await pool.query(statement);
      }
    }

    console.log('✅ Database schema created successfully');

    // Insert initial data if needed
    console.log('🔄 Inserting initial data...');
    const initDataPath = path.join(__dirname, '../database/init.sql');
    if (fs.existsSync(initDataPath)) {
      const initData = fs.readFileSync(initDataPath, 'utf8');
      const dataStatements = initData.split(';').filter(stmt => stmt.trim());
      
      for (const statement of dataStatements) {
        if (statement.trim()) {
          await pool.query(statement);
        }
      }
      console.log('✅ Initial data inserted successfully');
    }

    console.log('🎉 Database initialization complete!');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initializeDatabase();
