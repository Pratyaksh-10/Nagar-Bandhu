#!/bin/bash

echo "🚀 Setting up CiviReport - Civic Issue Reporting App"
echo ""

echo "📦 Installing Backend Dependencies..."
cd backend
npm install
if [ $? -ne 0 ]; then
    echo "❌ Backend installation failed"
    exit 1
fi

echo "📦 Installing Frontend Dependencies..."
cd ../frontend
npm install --legacy-peer-deps
if [ $? -ne 0 ]; then
    echo "❌ Frontend installation failed"
    exit 1
fi

echo ""
echo "✅ Setup Complete!"
echo ""
echo "🌟 Next Steps:"
echo "1. Create PostgreSQL database: civic_issues"
echo "2. Run database schema: psql -d civic_issues -f database/schema.sql"
echo "3. Configure .env files in backend/ directory"
echo "4. Start servers: npm run dev in both backend/ and frontend/"
echo ""
echo "🚀 Access your app:"
echo "- Frontend: http://localhost:3000"
echo "- Backend API: http://localhost:5000"  
echo "- API Health: http://localhost:5000/health"
echo ""
