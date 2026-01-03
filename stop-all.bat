@echo off
echo ========================================
echo   Stopping FinSight AI Services
echo ========================================
echo.

REM Kill Java processes (Spring Boot services)
echo Stopping all Java services...
taskkill /F /IM java.exe /T 2>nul

REM Kill Node processes (Frontend apps)
echo Stopping all Node services...
taskkill /F /IM node.exe /T 2>nul

echo.
echo All services stopped!
echo ========================================
pause