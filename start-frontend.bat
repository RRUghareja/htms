@echo off
echo Starting Frontend Servers...
echo.

echo Starting HR Portal on http://localhost:3000
start "HR Portal" cmd /k "cd frontend\hr-portal && npm start"

timeout /t 3 /nobreak >nul

echo Starting Employee Portal on http://localhost:3001
start "Employee Portal" cmd /k "cd frontend\employee-portal && npm start"

echo.
echo Frontend servers are starting in separate windows...
echo HR Portal: http://localhost:3000
echo Employee Portal: http://localhost:3001
echo.
echo Press any key to exit this window (servers will continue running)...
pause >nul

