#!/bin/bash

echo "🚀 Setting up Meditech Healthcare Backend..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

echo "📦 Installing backend dependencies..."
cd backend
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

echo "✅ Backend dependencies installed successfully"

# Check if .env file exists
if [ ! -f "backend/.env" ]; then
    echo "⚠️  Creating backend .env file..."
    cat > backend/.env << EOL
# Server Configuration
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# OpenAI Configuration (if needed for backend)
OPENAI_API_KEY=your-openai-key

# JWT Configuration (for future auth)
JWT_SECRET=your-jwt-secret-key-here

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
EOL
    echo "✅ Created backend/.env file"
    echo "⚠️  Please update the .env file with your actual Supabase credentials"
else
    echo "✅ Backend .env file already exists"
fi

echo ""
echo "🔧 Backend Setup Complete!"
echo ""
echo "Next steps:"
echo "1. Update backend/.env with your Supabase credentials"
echo "2. Run the database migration:"
echo "   supabase db push"
echo "3. Start the backend server:"
echo "   cd backend && npm run dev"
echo ""
echo "📱 Make sure your frontend is also configured:"
echo "   - Update frontend .env with VITE_API_URL=http://localhost:3001/api"
echo "   - Update Supabase credentials in frontend .env"
echo ""
echo "🌐 Backend will be available at: http://localhost:3001"
echo "📊 API Health check: http://localhost:3001/api/health"
