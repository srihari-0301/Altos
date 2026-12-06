# Deployment, Testing & Known Limitations

## Software Requirements

| Component | Requirement |
|---|---|
| **Python** | 3.11+ |
| **Node.js** | 18+ (with `npm`) |
| **Database** | SQLite 3 (bundled with Python; no external DB server required for local runs) |
| **AI Provider** | Optional Google Gemini API key (`GEMINI_API_KEY`); runs offline in `DEMO_MODE=true` |

---

## Configuration (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

```env
GEMINI_API_KEY=your_key_here
SECRET_KEY=altos-secret-key-change-in-production
DATABASE_URL=sqlite:///./altos.db
DEMO_MODE=true
```

- Set `DEMO_MODE=false` and provide a valid `GEMINI_API_KEY` to use live Google Gemini inference.
- Replace `SECRET_KEY` with a strong random secret before any public deployment.

---

## Testing Procedures

### Backend Automated Tests (`pytest`)
```powershell
cd backend
python -m pytest tests/test_api.py -v
```
Tests cover:
- Root/health endpoints and SQLite database connectivity
- User registration, login, and strict user-level data isolation
- Executive Agent command orchestration and Human-in-the-Loop approval (`approve` / `reject`)
- Emails, calendar conflict detection, bills/expenses/refunds, tasks (`POST` & `PATCH`), documents, activity logs, and settings

### Frontend Linting & Production Build
```powershell
cd frontend
npm run lint
npm run build
```
*(Use `npm.cmd` on Windows PowerShell if execution policy blocks `npm.ps1`.)*

---

## Deployment Instructions

### 1. Build the Frontend Static Bundle
```powershell
cd frontend
npm ci
npm run build
```
This outputs optimized static assets to `frontend/dist/`, which can be hosted on Vercel, Netlify, Cloudflare Pages, or behind Nginx.

### 2. Run the Backend API Server
```powershell
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --workers 1
```
*(Use `--workers 1` with SQLite to avoid write-lock contention, or switch `DATABASE_URL` to PostgreSQL for multi-worker production scaling.)*

---

## Known Issues & Limitations

1. **Simulated External Integrations in Demo Mode**: Gmail, Google Calendar, and Google Drive integrations operate against seeded local SQLite data (`backend/demo_data.py`) unless live OAuth connectors are implemented.
2. **No Automatic Payment Execution**: By design, ALTOS never transfers money or executes real payments—bill payment requests create an `ApprovalRequest` for manual confirmation.
3. **Hardcoded Python Path in Windows Quick-Start Scripts**: `start.bat` and `start.ps1` reference a local Python installation path (`C:\Users\srihsri\...`). Contributors on other machines should run `uvicorn` and `vite` directly via the standard commands above.
4. **SQLite Concurrency**: SQLite is ideal for single-user local demos and hackathons, but high-concurrency multi-user deployments should migrate `DATABASE_URL` to PostgreSQL.
5. **CORS Policy**: `backend/main.py` currently sets `allow_origins=["*"]` for local development convenience; restrict this to your frontend domain in production.
