require('dotenv').config();
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function initializeProductionDatabase() {
  // Use Railway DATABASE_URL from environment
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.error('❌ DATABASE_URL environment variable is not set');
    process.exit(1);
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: { rejectUnauthorized: false } // Required for Railway PostgreSQL
  });

  try {
    console.log('🔄 Connecting to Railway PostgreSQL database...');
    console.log('Database URL:', databaseUrl.replace(/\/\/[^:]+:[^@]+@/, '//***:***@')); // Hide credentials
    
    // Test connection
    const result = await pool.query('SELECT NOW() as current_time, version() as pg_version');
    console.log('✅ Database connection successful');
    console.log('Current time:', result.rows[0].current_time);
    console.log('PostgreSQL version:', result.rows[0].pg_version.split(' ')[0]);

    // Check if tables already exist
    console.log('🔄 Checking existing tables...');
    const tableCheck = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('Existing tables:', tableCheck.rows.map(row => row.table_name));

    // Read and execute schema
    console.log('🔄 Creating database schema...');
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = schema.split(';').filter(stmt => stmt.trim());
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i].trim();
      if (statement) {
        try {
          console.log(`Executing statement ${i + 1}/${statements.length}...`);
          await pool.query(statement);
        } catch (error) {
          // Ignore "already exists" errors
          if (error.message.includes('already exists')) {
            console.log(`⚠️ Skipping: ${error.message}`);
          } else {
            console.error(`❌ Error in statement ${i + 1}:`, error.message);
            console.error('Statement:', statement.substring(0, 100) + '...');
          }
        }
      }
    }

    console.log('✅ Database schema creation completed');

    // Insert initial data if needed
    console.log('🔄 Checking for initial data...');
    const initDataPath = path.join(__dirname, '../../database/init.sql');
    if (fs.existsSync(initDataPath)) {
      console.log('📄 Found init.sql file, inserting initial data...');
      const initData = fs.readFileSync(initDataPath, 'utf8');
      const dataStatements = initData.split(';').filter(stmt => stmt.trim());
      
      for (let i = 0; i < dataStatements.length; i++) {
        const statement = dataStatements[i].trim();
        if (statement) {
          try {
            console.log(`Executing init statement ${i + 1}/${dataStatements.length}...`);
            await pool.query(statement);
          } catch (error) {
            if (error.message.includes('duplicate key') || error.message.includes('already exists')) {
              console.log(`⚠️ Skipping duplicate: ${error.message}`);
            } else {
              console.error(`❌ Error in init statement ${i + 1}:`, error.message);
            }
          }
        }
      }
      console.log('✅ Initial data insertion completed');
    } else {
      console.log('ℹ️ No init.sql file found, skipping initial data');
    }

    // Final table check
    console.log('🔄 Final table verification...');
    const finalTableCheck = await pool.query(`
      SELECT table_name, 
             (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
      FROM information_schema.tables t
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('✅ Database initialization complete!');
    console.log('Final tables:');
    finalTableCheck.rows.forEach(row => {
      console.log(`  📋 ${row.table_name} (${row.column_count} columns)`);
    });

  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    console.error('Full error:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run if called directly
if (require.main === module) {
  initializeProductionDatabase()
    .then(() => {
      console.log('🎉 Database initialization script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { initializeProductionDatabase };
