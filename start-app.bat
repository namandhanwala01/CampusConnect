@echo off
echo ============================================
echo   CampusConnect - Starting Both Servers
echo ============================================
echo.

REM Kill any existing node processes on these ports
echo Stopping any running servers...
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5000"') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| find ":5173"') do taskkill /F /PID %%a 2>nul
timeout /t 2 /nobreak >nul

echo Starting Backend (port 5000)...
start "CampusConnect Backend" cmd /k "cd /d %~dp0backend && node server.js"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend (port 5173)...
start "CampusConnect Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ============================================
echo   Both servers starting!
echo   Open: http://localhost:5173
echo ============================================
echo.
echo Login credentials:
echo   Admin:   admin@campusconnect.com / Admin@123
echo   Student: priya@student.com / Student@123
echo.
pause
