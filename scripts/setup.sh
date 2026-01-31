#!/bin/bash

# Initial Setup Script for Jarvis

echo "🤖 Setting up Proactive Jarvis..."

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend && npm install
cd ..

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend && npm install
cd ..

# Create .env files from examples if they don't exist
if [ ! -f frontend/.env.local ]; then
  echo "📝 Creating frontend/.env.local from example..."
  cp frontend/.env.example frontend/.env.local
fi

if [ ! -f backend/.env ]; then
  echo "📝 Creating backend/.env from example..."
  cp backend/.env.example backend/.env
  echo "⚠️  Remember to add your API keys to backend/.env"
fi

echo "✅ Setup complete! Run 'npm run dev' in both frontend and backend directories."
