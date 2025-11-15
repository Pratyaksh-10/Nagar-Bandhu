-- Database initialization script
-- Run this script to set up the civic issues database

-- Create database (run this as superuser)
-- CREATE DATABASE civic_issues;
-- \c civic_issues;

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom function for updating timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Now run the main schema from schema.sql
