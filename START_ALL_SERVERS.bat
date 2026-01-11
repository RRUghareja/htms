@echo off
echo ========================================
echo   HRMS - Starting All Servers
echo ========================================
echo.

echo [1/3] Starting Backend Server...
start "Backend Server" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak >nul

echo [2/3] Starting HR Portal...
start "HR Portal" cmd /k "cd /d %~dp0frontend\hr-portal && npm start"

timeout /t 3 /nobreak >nul

echo [3/3] Starting Employee Portal...
start "Employee Portal" cmd /k "cd /d %~dp0frontend\employee-portal && npm start"

echo.
echo ========================================
echo   All Servers Started!
echo ========================================
echo.
echo Backend:    http://localhost:5000
echo HR Portal:  http://localhost:3000
echo Employee:   http://localhost:3001
echo.
echo Servers are running in separate windows.
echo Browsers will open automatically when ready.
echo.
echo Press any key to close this window...
echo (Servers will continue running)
pause >nul

