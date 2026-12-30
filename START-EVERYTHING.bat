@echo off
title Omi Bhaiya Ki Dukan - Startup
color 0A
echo.
echo  ============================================
echo   Omi Bhaiya Ki Dukan - Starting Everything
echo  ============================================
echo.
echo  STEP 1: Starting Backend API (port 5000)...
echo.

start "BACKEND - Omi Bhaiya Ki Dukan" cmd /k "cd /d %~dp0backend && node src/server.js"

echo  Waiting 5 seconds before starting frontend...
timeout /t 5 /nobreak >nul

echo.
echo  STEP 2: Starting Frontend App (port 3000)...
echo.

start "FRONTEND - Omi Bhaiya Ki Dukan" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo  ============================================
echo   Both windows have opened!
echo.
echo   Wait about 30-40 seconds, then open:
echo   http://localhost:3000
echo.
echo   ADMIN PANEL:
echo   http://localhost:3000/admin
echo   Email: admin@omibhaiyadukan.com
echo   Password: Admin@2024
echo  ============================================
echo.
pause
