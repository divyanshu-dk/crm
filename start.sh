#!/bin/bash

echo "🚀 Luxe Tiles CRM - Quick Start"
echo "================================"
echo ""

# Check if node is installed
if ! command -v node &> /dev/null
then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install
echo ""

# Initialize database
echo "🗄️  Initializing database..."
npm run init-db
echo ""

# Start server
echo "🎉 Starting server..."
echo ""
echo "📍 Open your browser to: http://localhost:5000"
echo ""
echo "🔐 Demo Credentials:"
echo "   Admin: admin / admin123"
echo "   Sales: arun.kumar / sales123"
echo ""

npm start
