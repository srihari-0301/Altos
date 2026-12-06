@echo off
REM =============================================
REM  ALTOS – AI Personal Chief of Staff
REM  One-click startup script (Windows)
REM =============================================

echo.
echo  ╔═══════════════════════════════════════════╗
echo  ║      ALTOS - AI PERSONAL CHIEF OF STAFF   ║
echo  ║    One AI. Multiple Experts. Life Managed. ║
echo  ╚═══════════════════════════════════════════╝
echo.

set PYTHON=C:\Users\srihsri\AppData\Local\Python\pythoncore-3.15-64\python.exe
set BACKEND_DIR=%~dp0backend
set FRONTEND_DIR=%~dp0frontend

REM Start Backend
echo [1/2] Starting ALTOS Backend (FastAPI on port 8000)...
start "ALTOS Backend" cmd /k "cd /d %BACKEND_DIR% && %PYTHON% -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 /nobreak >nul

REM Start Frontend
echo [2/2] Starting ALTOS Frontend (Vite on port 5173)...
start "ALTOS Frontend" cmd /k "cd /d %FRONTEND_DIR% && node_modules\.bin\vite.cmd"

timeout /t 4 /nobreak >nul

echo.
echo  ✅ ALTOS is running!
echo.
echo  Frontend: http://localhost:5173
echo  Backend:  http://localhost:8000
echo  API Docs: http://localhost:8000/docs
echo.
echo  Demo login: demo@altos.ai / demo1234
echo.
start "" "http://localhost:5173"
