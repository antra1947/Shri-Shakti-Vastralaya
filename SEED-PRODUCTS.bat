@echo off
title Seeding Products - Omi Bhaiya Ki Dukan
color 0B
echo.
echo  Seeding 60 products with photos into database...
echo  This requires internet connection to MongoDB Atlas.
echo.
cd /d %~dp0backend
node src/utils/seedProducts.js
echo.
echo  If you see errors about categories not found, run this first:
echo  node src/utils/seed.js
echo.
pause
