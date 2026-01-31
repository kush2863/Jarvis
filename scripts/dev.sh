#!/bin/bash

# Start Jarvis Development Environment

echo "🚀 Starting Jarvis Development Environment..."

# Start backend in background
echo "📦 Starting backend server..."
cd backend && npm run dev &
BACKEND_PID=$!

# Wait for backend to start
sleep 3

# Start frontend
echo "🎨 Starting frontend server..."
cd ../frontend && npm run dev

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
