# PostgreSQL Setup for CiviReport

## Prerequisites
- PostgreSQL installed on your system
- pgAdmin (optional, for GUI management)

## Installation Instructions

### For Windows:
1. Download PostgreSQL from: https://www.postgresql.org/download/windows/
2. Run the installer and follow the setup wizard
3. Remember the password you set for the 'postgres' user
4. Default port is 5432

### For macOS:
```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
```

### For Linux (Ubuntu/Debian):
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

## Database Setup

1. Connect to PostgreSQL as superuser:
```bash
# Windows/Linux
psql -U postgres

# macOS (if using homebrew)
psql postgres
```

2. Create database and user:
```sql
-- Create database
CREATE DATABASE civic_issues;

-- Create user with password
CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;

-- Connect to the database
\c civic_issues;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO civic_user;

-- Exit psql
\q
```

## Environment Configuration

Create a `.env` file in the backend directory with:

```env
# Database Configuration
USE_POSTGRES=true
DB_HOST=localhost
DB_PORT=5432
DB_NAME=civic_issues
DB_USER=civic_user
DB_PASSWORD=civic_password_2024

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=development
```

## Initialize Database Schema

Run the database initialization:
```bash
cd backend
npm run init-db
```

## Verify Connection

Test the database connection:
```bash
cd backend
npm run test-db
```

## Troubleshooting

### Connection Issues:
- Ensure PostgreSQL service is running
- Check firewall settings
- Verify port 5432 is available
- Confirm authentication method in pg_hba.conf

### Permission Issues:
- Make sure user has proper privileges
- Check schema ownership
- Verify table permissions

### Common Commands:
```bash
# Check PostgreSQL status
sudo systemctl status postgresql  # Linux
brew services list | grep postgresql  # macOS
net start postgresql-x64-15  # Windows (adjust version)

# Access database directly
psql -h localhost -p 5432 -U civic_user -d civic_issues

# View all databases
psql -U postgres -l

# View all users
psql -U postgres -c "\du"
```
