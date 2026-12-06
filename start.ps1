# ALTOS - AI Personal Chief of Staff
# One-click startup (PowerShell)

$PYTHON = "C:\Users\srihsri\AppData\Local\Python\pythoncore-3.15-64\python.exe"
$BACKEND = Join-Path $PSScriptRoot "backend"
$FRONTEND = Join-Path $PSScriptRoot "frontend"

Write-Host ""
Write-Host "  ╔═══════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "  ║      ALTOS - AI PERSONAL CHIEF OF STAFF   ║" -ForegroundColor Cyan
Write-Host "  ║    One AI. Multiple Experts. Life Managed. ║" -ForegroundColor Cyan
Write-Host "  ╚═══════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/2] Starting Backend (FastAPI port 8000)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd" -ArgumentList "/k", "cd /d $BACKEND && $PYTHON -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload" -WindowStyle Normal

Start-Sleep -Seconds 4

Write-Host "[2/2] Starting Frontend (Vite port 5173)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd" -ArgumentList "/k", "cd /d $FRONTEND && node node_modules\.bin\vite" -WindowStyle Normal

Start-Sleep -Seconds 4

Write-Host ""
Write-Host "  ✅ ALTOS is running!" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend : http://localhost:5173" -ForegroundColor Cyan
Write-Host "  Backend  : http://localhost:8000" -ForegroundColor Cyan
Write-Host "  API Docs : http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Demo login: demo@altos.ai / demo1234" -ForegroundColor Magenta
Write-Host ""

Start-Process "http://localhost:5173"
