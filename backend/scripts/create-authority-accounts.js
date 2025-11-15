const bcrypt = require('bcryptjs');
const pool = require('../src/config/database');

async function createAuthorityAccounts() {
  try {
    console.log('🔧 Creating predefined authority accounts...');

    // Predefined authority accounts
    const authorityAccounts = [
      {
        email: 'admin@civicsense.ai',
        password: 'Admin@2025!',
        full_name: 'System Administrator',
        role: 'admin'
      },
      {
        email: 'authority@civicsense.ai',
        password: 'Authority@2025!',
        full_name: 'Municipal Authority',
        role: 'authority'
      },
      {
        email: 'roads@civicsense.ai',
        password: 'Roads@2025!',
        full_name: 'Road Maintenance Authority',
        role: 'authority'
      },
      {
        email: 'water@civicsense.ai',
        password: 'Water@2025!',
        full_name: 'Water Department Authority',
        role: 'authority'
      },
      {
        email: 'waste@civicsense.ai',
        password: 'Waste@2025!',
        full_name: 'Waste Management Authority',
        role: 'authority'
      }
    ];

    for (const account of authorityAccounts) {
      // Check if account already exists
      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [account.email]
      );

      if (existingUser.rows.length > 0) {
        console.log(`✅ Authority account ${account.email} already exists`);
        continue;
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(account.password, 12);

      // Create authority account
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, role, full_name, created_at, updated_at)
         VALUES ($1, $2, $3, $4, NOW(), NOW())
         RETURNING id, email, role, full_name`,
        [account.email, hashedPassword, account.role, account.full_name]
      );

      console.log(`✅ Created ${account.role} account: ${account.email}`);
      console.log(`   Name: ${account.full_name}`);
      console.log(`   Password: ${account.password}`);
      console.log('');
    }

    console.log('🎉 Authority accounts setup completed!');
    console.log('');
    console.log('📝 Authority Login Credentials:');
    console.log('================================');
    authorityAccounts.forEach(account => {
      console.log(`${account.full_name}:`);
      console.log(`  Email: ${account.email}`);
      console.log(`  Password: ${account.password}`);
      console.log(`  Role: ${account.role}`);
      console.log('');
    });

  } catch (error) {
    console.error('❌ Error creating authority accounts:', error);
  } finally {
    process.exit();
  }
}

createAuthorityAccounts();
