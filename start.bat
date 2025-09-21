@echo off
echo Starting Club Sphere Application...
echo.

echo Installing backend dependencies...
cd backend
call npm install
echo.

echo Installing frontend dependencies...
cd ..\frontend
call npm install
echo.

echo Starting backend server...
start "Backend Server" cmd /k "cd ..\backend && npm run dev"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo Starting frontend...
cd ..\frontend
call npm start

pause

