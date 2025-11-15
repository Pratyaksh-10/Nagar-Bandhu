@echo off
echo 🚀 Setting up PostgreSQL for CiviReport...
echo.

REM Check if PostgreSQL is installed
where psql >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo ❌ PostgreSQL is not installed. Please install it first:
    echo    Download from https://www.postgresql.org/download/windows/
    echo    Make sure to add psql to your PATH
    pause
    exit /b 1
)

echo ✅ PostgreSQL found

REM Database configuration
set DB_NAME=civic_issues
set DB_USER=civic_user
set DB_PASSWORD=civic_password_2024

echo 🔄 Creating database and user...
echo You will be prompted for the postgres user password

REM Create a temporary SQL file
echo CREATE DATABASE %DB_NAME%; > temp_setup.sql
echo CREATE USER %DB_USER% WITH ENCRYPTED PASSWORD '%DB_PASSWORD%'; >> temp_setup.sql
echo GRANT ALL PRIVILEGES ON DATABASE %DB_NAME% TO %DB_USER%; >> temp_setup.sql
echo \c %DB_NAME%; >> temp_setup.sql
echo GRANT ALL ON SCHEMA public TO %DB_USER%; >> temp_setup.sql
echo GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO %DB_USER%; >> temp_setup.sql
echo GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO %DB_USER%; >> temp_setup.sql
echo GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO %DB_USER%; >> temp_setup.sql
echo SELECT 'Database and user created successfully!' as status; >> temp_setup.sql

REM Execute the SQL file
psql -U postgres -f temp_setup.sql

if %ERRORLEVEL% equ 0 (
    echo ✅ Database and user created successfully!
    
    REM Update environment file
    echo 🔄 Updating environment configuration...
    cd backend
    powershell -Command "(Get-Content .env) -replace 'USE_POSTGRES=false', 'USE_POSTGRES=true' | Set-Content .env"
    
    echo ✅ Environment updated to use PostgreSQL
    
    REM Initialize database schema
    echo 🔄 Initializing database schema...
    npm run init-db
    
    if %ERRORLEVEL% equ 0 (
        echo ✅ Database schema initialized successfully!
        
        REM Test database connection
        echo 🔄 Testing database connection...
        npm run test-db
        
        if %ERRORLEVEL% equ 0 (
            echo.
            echo 🎉 PostgreSQL setup completed successfully!
            echo.
            echo Next steps:
            echo 1. Restart your backend server: npm run dev
            echo 2. The app will now use PostgreSQL instead of mock database
            echo 3. You can connect to the database using:
            echo    psql -h localhost -p 5432 -U %DB_USER% -d %DB_NAME%
        ) else (
            echo ❌ Database connection test failed
        )
    ) else (
        echo ❌ Database schema initialization failed
    )
) else (
    echo ❌ Failed to create database and user
    echo Make sure PostgreSQL service is running and you have the correct postgres user password
)

REM Clean up temporary file
if exist temp_setup.sql del temp_setup.sql

pause
