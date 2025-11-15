# 🗄️ PostgreSQL Setup Guide for CiviReport

This guide will help you set up PostgreSQL for CiviReport on Windows.

## 📋 Quick Setup Steps

### Option 1: Automated Setup (Recommended)
Run the setup script that will do everything for you:

```bash
# In the civi-ai directory
setup-postgres-simple.bat
```

This script will:
1. Create the `civic_issues` database
2. Create the `civic_user` with password `civic_password_2024`
3. Grant all necessary privileges
4. Update your .env file to use PostgreSQL
5. Initialize the database schema
6. Test the connection

### Option 2: Manual Setup
If you prefer to do it step by step:

#### Step 1: Connect to PostgreSQL
```bash
# Open Command Prompt or PowerShell as Administrator
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
```

#### Step 2: Create Database and User
```sql
-- Create the database
CREATE DATABASE civic_issues;

-- Create the user
CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;

-- Switch to the new database
\c civic_issues;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO civic_user;

-- Exit
\q
```

#### Step 3: Update Environment
Edit `backend\.env` file and change:
```env
USE_POSTGRES=true
```

#### Step 4: Initialize Database
```bash
cd backend
npm run init-db
npm run test-db
```

## 🔧 Troubleshooting

### Issue: "psql: command not found"
**Solution**: Add PostgreSQL to your PATH or use the full path:
```bash
"C:\Program Files\PostgreSQL\17\bin\psql.exe"
```

### Issue: "password authentication failed"
**Solution**: You need the password you set during PostgreSQL installation. Try:
1. Check if you remember the password
2. Reset the password using pgAdmin
3. Or reinstall PostgreSQL

### Issue: "database already exists"
**Solution**: This is okay! The database might already exist. Continue with the user creation step.

### Issue: "connection refused"
**Solution**: Make sure PostgreSQL service is running:
```bash
# Check service status
Get-Service postgresql-x64-17

# Start service if stopped
Start-Service postgresql-x64-17
```

## 📊 Verification

After setup, verify everything works:

1. **Check database connection**:
   ```bash
   cd backend
   npm run test-db
   ```

2. **Test user authentication**:
   ```bash
   "C:\Program Files\PostgreSQL\17\bin\psql.exe" -h localhost -p 5432 -U civic_user -d civic_issues
   ```

3. **Restart backend server**:
   ```bash
   cd backend
   npm run dev
   ```

You should see: `✅ Connected to PostgreSQL database` instead of using mock database.

## 🔐 Security Notes

- **Default password**: `civic_password_2024` (change in production)
- **Default user**: `civic_user` (can be changed)
- **Database**: `civic_issues` on localhost:5432

## 📱 Connection Details

Once setup is complete, your app will use:

```env
Host: localhost
Port: 5432
Database: civic_issues
Username: civic_user
Password: civic_password_2024
```

## 🎉 Success!

If everything is set up correctly:
- Your backend will show "Connected to PostgreSQL database"
- User registration and login data will persist
- You can view data using pgAdmin or psql command line
- The app will work exactly the same, but with permanent storage

## 🔄 Switching Back to Mock Database

If you want to go back to the mock database temporarily:

1. Edit `backend\.env`:
   ```env
   USE_POSTGRES=false
   ```

2. Restart the backend server

3. The app will use in-memory storage again
