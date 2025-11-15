@echo off
echo 🚀 Setting up CiviReport - Civic Issue Reporting App
echo.

echo 📦 Installing Backend Dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Backend installation failed
    exit /b 1
)

echo 📦 Installing Frontend Dependencies...
cd ..\frontend
call npm install --legacy-peer-deps
if %errorlevel% neq 0 (
    echo ❌ Frontend installation failed
    exit /b 1
)

echo.
echo ✅ Setup Complete!
echo.
echo 🌟 Next Steps:
echo 1. Create PostgreSQL database: civic_issues
echo 2. Run database schema: psql -d civic_issues -f database/schema.sql
echo 3. Configure .env files in backend/ directory
echo 4. Start servers: npm run dev in both backend/ and frontend/
echo.
echo 🚀 Access your app:
echo - Frontend: http://localhost:3000
echo - Backend API: http://localhost:5000
echo - API Health: http://localhost:5000/health
echo.
pause
