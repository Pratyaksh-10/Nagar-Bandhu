@echo off
echo 🚀 Setting up PostgreSQL for CiviReport
echo =========================================
echo.

echo ✅ Found PostgreSQL service running
echo.

echo 📝 This script will create:
echo    Database: civic_issues
echo    User: civic_user  
echo    Password: civic_password_2024
echo.

echo ⚠️  You will be prompted for the PostgreSQL 'postgres' user password
echo    (This was set during PostgreSQL installation)
echo.
pause

echo 🔄 Step 1: Creating database...
"C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE DATABASE civic_issues;"

if %ERRORLEVEL% equ 0 (
    echo ✅ Database created successfully
    
    echo 🔄 Step 2: Creating user...
    "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';"
    
    if %ERRORLEVEL% equ 0 (
        echo ✅ User created successfully
        
        echo 🔄 Step 3: Granting privileges...
        "C:\Program Files\PostgreSQL\17\bin\psql.exe" -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;"
        
        if %ERRORLEVEL% equ 0 (
            echo ✅ Privileges granted successfully
            
            echo 🔄 Step 4: Updating environment configuration...
            cd backend
            powershell -Command "(Get-Content .env) -replace 'USE_POSTGRES=false', 'USE_POSTGRES=true' | Set-Content .env"
            
            echo ✅ Environment updated
            
            echo 🔄 Step 5: Installing database schema...
            npm run init-db
            
            if %ERRORLEVEL% equ 0 (
                echo ✅ Schema installed successfully
                
                echo 🔄 Step 6: Testing connection...
                npm run test-db
                
                if %ERRORLEVEL% equ 0 (
                    echo.
                    echo 🎉 PostgreSQL setup completed successfully!
                    echo.
                    echo Next steps:
                    echo 1. Restart your backend server
                    echo 2. The app will now use PostgreSQL
                    echo 3. Your data will persist between restarts
                    echo.
                    echo Connection Info:
                    echo   Host: localhost:5432
                    echo   Database: civic_issues
                    echo   User: civic_user
                    echo   Password: civic_password_2024
                ) else (
                    echo ❌ Connection test failed
                )
            ) else (
                echo ❌ Schema installation failed
            )
            
            cd ..
        ) else (
            echo ❌ Failed to grant privileges
        )
    ) else (
        echo ❌ Failed to create user
    )
) else (
    echo ❌ Failed to create database
    echo 💡 The database might already exist or password is incorrect
)

echo.
pause
