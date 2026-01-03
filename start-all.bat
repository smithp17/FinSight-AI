@echo off
echo ========================================
echo   Starting FinSight AI Services
echo ========================================
echo.

REM Check if Docker PostgreSQL is running
echo [1/8] Checking PostgreSQL...
docker start financialrag-postgres 2>nul
timeout /t 3 /nobreak >nul

REM Start Auth Service
echo [2/8] Starting Auth Service (8081)...
start "Auth Service" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\auth-service && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

REM Start Stock Service
echo [3/8] Starting Stock Service (8082)...
start "Stock Service" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\stock-service && mvn spring-boot:run"
timeout /t 5 /nobreak >nul

REM Start RAG Service
echo [4/8] Starting RAG Service (8083)...
start "RAG Service" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\rag-service && mvn spring-boot:run"
timeout /t 5 /nobreak >nul

REM Start Document Service
echo [5/8] Starting Document Service (8084)...
start "Document Service" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\document-service && mvn spring-boot:run"
timeout /t 5 /nobreak >nul

REM Start API Gateway
echo [6/8] Starting API Gateway (8080)...
start "API Gateway" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\api-gateway && mvn spring-boot:run"
timeout /t 10 /nobreak >nul

REM Start User Frontend
echo [7/8] Starting User Frontend (5173)...
start "User Frontend" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\frontend && npm run dev"
timeout /t 3 /nobreak >nul

REM Start Admin Dashboard
echo [8/8] Starting Admin Dashboard (5174)...
start "Admin Dashboard" cmd /k "cd /d C:\Users\Smit\OneDrive\Desktop\financial-rag\financial-rag\admin-dashboard && npm run dev -- --port 5174"

echo.
echo ========================================
echo   All services starting!
echo ========================================
echo.
echo   BACKEND SERVICES:
echo   -----------------
echo   PostgreSQL:       localhost:5433
echo   Auth Service:     localhost:8081
echo   Stock Service:    localhost:8082
echo   RAG Service:      localhost:8083
echo   Document Service: localhost:8084
echo   API Gateway:      localhost:8080
echo.
echo   FRONTEND APPS:
echo   --------------
echo   User App:         http://localhost:5173
echo   Admin Dashboard:  http://localhost:5174
echo.
echo ========================================
echo   Wait ~30 seconds for all services to start
echo ========================================
pause