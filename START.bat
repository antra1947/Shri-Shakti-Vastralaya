@echo off
echo ========================================
echo   Omi Bhaiya Ki Dukan - Starting App
echo ========================================
echo.

echo [1/2] Starting Backend...
start "Backend" "%~dp0backend\start-backend.bat"

timeout /t 4 /nobreak >nul

echo [2/2] Starting Frontend...
start "Frontend" cmd /k "cd /d "%~dp0frontend" && npm start"

echo.
echo ========================================
echo   Wait 30 seconds then open:
echo   http://localhost:3000
echo   Admin: http://localhost:3000/admin
echo ========================================
pause
