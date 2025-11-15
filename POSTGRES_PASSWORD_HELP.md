# 🔑 PostgreSQL Password Recovery & Setup Options

## Option 1: Try Common Default Passwords

The PostgreSQL password might be one of these common defaults:
- `postgres`
- `admin`  
- `password`
- `root`
- (Empty password - just press Enter)

Try running the setup script again and test these passwords when prompted.

## Option 2: Use pgAdmin GUI (Recommended)

1. **Open pgAdmin**:
   ```bash
   Start-Process "C:\Program Files\PostgreSQL\17\pgAdmin 4\runtime\pgAdmin4.exe"
   ```

2. **Connect to PostgreSQL**:
   - If pgAdmin opens successfully, it means you have the password saved
   - Look for a "PostgreSQL 17" server in the left panel
   - Right-click it and select "Connect Server"

3. **Create Database Using pgAdmin**:
   - Right-click "Databases" → "Create" → "Database..."
   - Name: `civic_issues`
   - Owner: `postgres` (for now)
   - Click "Save"

4. **Create User Using pgAdmin**:
   - Right-click "Login/Group Roles" → "Create" → "Login/Group Role..."
   - General tab: Name = `civic_user`
   - Definition tab: Password = `civic_password_2024`
   - Privileges tab: Check "Can login?" and "Superuser?" (for simplicity)
   - Click "Save"

## Option 3: Reset PostgreSQL Password (Advanced)

If you can't remember the password, you can reset it:

1. **Stop PostgreSQL Service**:
   ```powershell
   Stop-Service postgresql-x64-17
   ```

2. **Edit Configuration** (requires admin):
   - Open: `C:\Program Files\PostgreSQL\17\data\pg_hba.conf`
   - Change the line that says `host all all 127.0.0.1/32 md5` to `host all all 127.0.0.1/32 trust`
   - Save the file

3. **Start PostgreSQL Service**:
   ```powershell
   Start-Service postgresql-x64-17
   ```

4. **Connect Without Password**:
   ```bash
   "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres
   ```

5. **Reset Password**:
   ```sql
   ALTER USER postgres PASSWORD 'newpassword123';
   \q
   ```

6. **Restore Security**:
   - Change `pg_hba.conf` back to `md5`
   - Restart service: `Restart-Service postgresql-x64-17`

## Option 4: Quick Manual Setup (If you know the password)

If you figure out the password, you can quickly set everything up:

```bash
# Connect to PostgreSQL (replace 'yourpassword' with actual password)
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -d postgres

# Then run these SQL commands:
CREATE DATABASE civic_issues;
CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';
GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;
\c civic_issues;
GRANT ALL ON SCHEMA public TO civic_user;
\q
```

## Option 5: Skip PostgreSQL for Now

If this is taking too long, you can continue development with the mock database:

1. **Keep using mock database**:
   - The app already works with `USE_POSTGRES=false`
   - All features work the same way
   - Data is temporary but good for development

2. **Set up PostgreSQL later**:
   - Continue building features
   - Set up PostgreSQL when you have more time
   - Simply flip `USE_POSTGRES=true` when ready

---

**Next Steps**: Try Option 2 (pgAdmin) first as it's the easiest. If that doesn't work, let me know and we can try password recovery.
