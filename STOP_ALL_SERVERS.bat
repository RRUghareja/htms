@echo off
echo Stopping all HRMS servers...
echo.

taskkill /FI "WINDOWTITLE eq Backend Server*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq HR Portal*" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq Employee Portal*" /F >nul 2>&1

Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

echo All servers stopped.
timeout /t 2 /nobreak >nul

