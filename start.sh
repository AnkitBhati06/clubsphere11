#!/bin/bash

echo "Starting Club Sphere Application..."
echo

echo "Installing backend dependencies..."
cd backend
npm install
echo

echo "Installing frontend dependencies..."
cd ../frontend
npm install
echo

echo "Starting backend server in background..."
cd ../backend
npm run dev &
BACKEND_PID=$!

echo "Waiting for backend to start..."
sleep 5

echo "Starting frontend..."
cd ../frontend
npm start

# Cleanup function
cleanup() {
    echo "Stopping backend server..."
    kill $BACKEND_PID 2>/dev/null
    exit 0
}

# Trap Ctrl+C
trap cleanup SIGINT

# Wait for user to stop
wait

