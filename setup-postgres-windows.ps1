# PostgreSQL Quick Setup Script for Windows
# This script will help you set up PostgreSQL for CiviReport

Write-Host "🚀 CiviReport PostgreSQL Setup" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Find PostgreSQL installation
$pgPath = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
if (-not (Test-Path $pgPath)) {
    Write-Host "❌ PostgreSQL not found at expected location." -ForegroundColor Red
    Write-Host "Please check your PostgreSQL installation." -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "✅ Found PostgreSQL at: $pgPath" -ForegroundColor Green

# Database configuration
$dbName = "civic_issues"
$dbUser = "civic_user"  
$dbPassword = "civic_password_2024"

Write-Host ""
Write-Host "📝 Database Configuration:" -ForegroundColor Cyan
Write-Host "   Database Name: $dbName"
Write-Host "   Username: $dbUser"
Write-Host "   Password: $dbPassword"
Write-Host ""

Write-Host "⚠️  You will be prompted for the PostgreSQL 'postgres' user password" -ForegroundColor Yellow
Write-Host "    (This was set during PostgreSQL installation)" -ForegroundColor Yellow
Write-Host ""

# Create SQL commands
$sqlCommands = @'
-- Create database
CREATE DATABASE civic_issues;

-- Create user  
CREATE USER civic_user WITH ENCRYPTED PASSWORD 'civic_password_2024';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE civic_issues TO civic_user;

-- Connect to the database
\c civic_issues;

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO civic_user;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO civic_user;

-- Confirmation
SELECT 'Database setup completed successfully!' as status;
'@

# Write SQL to temporary file
$tempSqlFile = "temp_pg_setup.sql"
$sqlCommands | Out-File -FilePath $tempSqlFile -Encoding UTF8

Write-Host "🔄 Creating database and user..." -ForegroundColor Yellow

# Execute SQL commands
try {
    & $pgPath -U postgres -f $tempSqlFile
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "✅ Database and user created successfully!" -ForegroundColor Green
        
        # Update .env file
        Write-Host "🔄 Updating environment configuration..." -ForegroundColor Yellow
        
        $envPath = "backend\.env"
        if (Test-Path $envPath) {
            $envContent = Get-Content $envPath
            $envContent = $envContent -replace "USE_POSTGRES=false", "USE_POSTGRES=true"
            $envContent | Set-Content $envPath
            Write-Host "✅ Environment updated to use PostgreSQL" -ForegroundColor Green
        } else {
            Write-Host "⚠️  .env file not found. Creating new one..." -ForegroundColor Yellow
            $envTemplate = @"
# Database Configuration
USE_POSTGRES=true
DB_HOST=localhost
DB_PORT=5432
DB_NAME=$dbName
DB_USER=$dbUser
DB_PASSWORD=$dbPassword

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-123456789
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=5000
NODE_ENV=development
"@
            $envTemplate | Out-File -FilePath $envPath -Encoding UTF8
            Write-Host "✅ Created new .env file" -ForegroundColor Green
        }
        
        # Initialize database schema
        Write-Host "🔄 Initializing database schema..." -ForegroundColor Yellow
        
        Set-Location -Path "backend"
        
        try {
            & npm run init-db
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ Database schema initialized successfully!" -ForegroundColor Green
                
                # Test database connection
                Write-Host "🔄 Testing database connection..." -ForegroundColor Yellow
                & npm run test-db
                
                if ($LASTEXITCODE -eq 0) {
                    Write-Host ""
                    Write-Host "🎉 PostgreSQL setup completed successfully!" -ForegroundColor Green
                    Write-Host ""
                    Write-Host "Next steps:" -ForegroundColor Cyan
                    Write-Host "1. Restart your backend server (it should now use PostgreSQL)" -ForegroundColor White
                    Write-Host "2. Your app data will now persist between restarts" -ForegroundColor White
                    Write-Host ""
                    Write-Host "Connection details:" -ForegroundColor Cyan
                    Write-Host "   Host: localhost:5432" -ForegroundColor White
                    Write-Host "   Database: $dbName" -ForegroundColor White
                    Write-Host "   Username: $dbUser" -ForegroundColor White
                    Write-Host "   Password: $dbPassword" -ForegroundColor White
                } else {
                    Write-Host "❌ Database connection test failed" -ForegroundColor Red
                }
            } else {
                Write-Host "❌ Database schema initialization failed" -ForegroundColor Red
            }
        } catch {
            Write-Host "❌ Error running npm commands: $_" -ForegroundColor Red
        }
        
        Set-Location -Path ".."
        
    } else {
        Write-Host ""
        Write-Host "❌ Failed to create database and user" -ForegroundColor Red
        Write-Host "Please check your PostgreSQL password and try again" -ForegroundColor Yellow
    }
} catch {
    Write-Host "❌ Error connecting to PostgreSQL: $_" -ForegroundColor Red
}

# Clean up
if (Test-Path $tempSqlFile) {
    Remove-Item $tempSqlFile
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
