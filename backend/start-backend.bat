@echo off
cd /d "%~dp0"
set MONGODB_URI=mongodb+srv://antra1947_db_user:xWl9GSk16Yrur7B8@cluster0.nypxxyy.mongodb.net/omibhaiyadukan?retryWrites=true&w=majority
set JWT_SECRET=OmiBhaiyaKiDukan_SuperSecretKey_2024_XYZ
set JWT_EXPIRES_IN=7d
set NODE_ENV=development
set PORT=5000
set FRONTEND_URL=http://localhost:3000
set ADMIN_EMAIL=admin@omibhaiyadukan.com
set ADMIN_PASSWORD=Admin@2024
echo.
echo ==========================================
echo  Omi Bhaiya Ki Dukan - Backend Running
echo  API: http://localhost:5000
echo ==========================================
node src/server.js
pause
