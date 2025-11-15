# 🛠️ PostgreSQL Setup Using pgAdmin

Since pgAdmin is already installed on your system, let's use it to set up the database easily.

## 📋 Step-by-Step Setup

### Step 1: Open pgAdmin
pgAdmin should already be running. If not, look for it in your system tray or start menu.

### Step 2: Connect to PostgreSQL Server
1. In pgAdmin, you should see "PostgreSQL 17" in the left sidebar
2. Click on it - it may ask for a password
3. **If you don't remember the password**: 
   - This is the password you set during PostgreSQL installation
   - Try common passwords: `postgres`, `admin`, `password`, or your Windows login password
   - If none work, we'll need to reset it

### Step 3: Create the Database
1. Right-click on "Databases" in the left sidebar
2. Select "Create" → "Database..."
3. Enter database name: `civic_issues`
4. Click "Save"

### Step 4: Create the User
1. Right-click on "Login/Group Roles" 
2. Select "Create" → "Login/Group Role..."
3. In the "General" tab:
   - Name: `civic_user`
4. In the "Definition" tab:
   - Password: `civic_password_2024`
   - Confirm password: `civic_password_2024`
5. In the "Privileges" tab:
   - Check "Can login?" ✅
   - Check "Superuser?" ✅ (for simplicity)
6. Click "Save"

### Step 5: Update Environment
Edit the file `backend\.env` and change:
```env
USE_POSTGRES=true
```

### Step 6: Initialize Database
Open a terminal in the backend folder and run:
```bash
cd backend
npm run init-db
npm run test-db
```

## 🔧 Alternative: Password Reset Method

If you can't remember the postgres password:

1. **Stop PostgreSQL Service**:
   ```bash
   Stop-Service postgresql-x64-17
   ```

2. **Edit pg_hba.conf** (temporary):
   - Go to: `C:\Program Files\PostgreSQL\17\data\pg_hba.conf`
   - Change the line `host all all 127.0.0.1/32 md5` to `host all all 127.0.0.1/32 trust`
   - Save the file

3. **Start PostgreSQL Service**:
   ```bash
   Start-Service postgresql-x64-17
   ```

4. **Connect without password**:
   ```bash
   "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
   ```

5. **Reset password**:
   ```sql
   ALTER USER postgres PASSWORD 'newpassword';
   \q
   ```

6. **Restore security** (change `trust` back to `md5` in pg_hba.conf)

7. **Restart PostgreSQL**:
   ```bash
   Restart-Service postgresql-x64-17
   ```

## ✅ Verification

After setup, you should see in your backend terminal:
```
✅ Connected to PostgreSQL database: civic_issues
Database initialized successfully!
```

Instead of:
```
⚠️  Using mock database (set USE_POSTGRES=true to use PostgreSQL)
```

## 🎉 Success!

Once complete:
- User registrations will be saved permanently
- Login sessions will persist
- All issue reports will be stored in PostgreSQL
- You can view/manage data through pgAdmin
