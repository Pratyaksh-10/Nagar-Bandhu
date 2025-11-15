#!/bin/bash

# PostgreSQL Setup Script for CiviReport
# Run this script to set up PostgreSQL database

echo "🚀 Setting up PostgreSQL for CiviReport..."
echo ""

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "❌ PostgreSQL is not installed. Please install it first:"
    echo "   Windows: Download from https://www.postgresql.org/download/windows/"
    echo "   macOS: brew install postgresql"
    echo "   Linux: sudo apt install postgresql postgresql-contrib"
    exit 1
fi

echo "✅ PostgreSQL found"

# Database configuration
DB_NAME="civic_issues"
DB_USER="civic_user"
DB_PASSWORD="civic_password_2024"

echo "🔄 Creating database and user..."

# Create database and user (you'll be prompted for postgres password)
psql -U postgres << EOF
-- Create database
CREATE DATABASE ${DB_NAME};

-- Create user
CREATE USER ${DB_USER} WITH ENCRYPTED PASSWORD '${DB_PASSWORD}';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};

-- Connect to the database and grant schema privileges
\c ${DB_NAME};
GRANT ALL ON SCHEMA public TO ${DB_USER};
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO ${DB_USER};
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO ${DB_USER};
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO ${DB_USER};

-- Display confirmation
SELECT 'Database and user created successfully!' as status;
EOF

if [ $? -eq 0 ]; then
    echo "✅ Database and user created successfully!"
    
    # Update environment file
    echo "🔄 Updating environment configuration..."
    cd backend
    sed -i.bak 's/USE_POSTGRES=false/USE_POSTGRES=true/' .env
    
    echo "✅ Environment updated to use PostgreSQL"
    
    # Initialize database schema
    echo "🔄 Initializing database schema..."
    npm run init-db
    
    if [ $? -eq 0 ]; then
        echo "✅ Database schema initialized successfully!"
        
        # Test database connection
        echo "🔄 Testing database connection..."
        npm run test-db
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "🎉 PostgreSQL setup completed successfully!"
            echo ""
            echo "Next steps:"
            echo "1. Restart your backend server: npm run dev"
            echo "2. The app will now use PostgreSQL instead of mock database"
            echo "3. You can connect to the database using:"
            echo "   psql -h localhost -p 5432 -U ${DB_USER} -d ${DB_NAME}"
        else
            echo "❌ Database connection test failed"
            exit 1
        fi
    else
        echo "❌ Database schema initialization failed"
        exit 1
    fi
else
    echo "❌ Failed to create database and user"
    echo "Make sure PostgreSQL service is running and you have the correct postgres user password"
    exit 1
fi
