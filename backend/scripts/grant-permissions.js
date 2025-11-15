require('dotenv').config();
const { Pool } = require('pg');

async function grantPermissions() {
  // Connect as postgres superuser
  const adminPool = new Pool({
    host: 'localhost',
    port: 5432,
    database: 'civic_issues',
    user: 'postgres',
    password: 'postgres',
  });

  try {
    console.log('🔄 Connecting as postgres superuser...');
    
    // Grant permissions to civic_user
    console.log('🔄 Granting permissions to civic_user...');
    
    const permissions = [
      'GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO civic_user;',
      'GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO civic_user;',
      'GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO civic_user;',
      'ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO civic_user;',
      'ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO civic_user;'
    ];

    for (const sql of permissions) {
      await adminPool.query(sql);
      console.log('✅ Executed:', sql);
    }

    console.log('🎉 Permissions granted successfully!');

  } catch (error) {
    console.error('❌ Permission grant failed:', error.message);
    console.error('Full error:', error);
  } finally {
    await adminPool.end();
  }
}

grantPermissions();
