@echo off
echo ====================================================
echo Launching Smart Waste Segregation System...
echo ====================================================
start "Smart Waste Backend API" cmd /k "cd /d "%~dp0backend" && python app.py"
timeout /t 3 /nobreak >nul
start "Smart Waste React Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"
echo System launching! Opening browser...
timeout /t 3 /nobreak >nul
start http://localhost:3000
