# Contributing to ALTOS

Thank you for your interest in contributing to **ALTOS — AI Personal Chief of Staff**!

## Ground Rules

1. **Never commit secrets**: Do not commit `.env`, API keys, tokens, passwords, or local SQLite databases (`*.db`). Use `backend/.env.example` as a template.
2. **Preserve Human-in-the-Loop Safety**: Any new agent action that sends external communications, submits forms, or touches financial payments must route through `ApprovalRequest` with an appropriate `risk_level` (`1` = Autonomous, `2` = Confirm, `3` = High-Risk).
3. **Maintain User Isolation**: All backend queries must filter by `current_user.id`.

## Development Setup

### Backend
```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

### Frontend
```powershell
cd frontend
npm install
npm run dev
```
*(On Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`.)*

## Verification Before Opening a Pull Request

Run all checks and confirm they pass:

```powershell
# Backend tests
cd backend
python -m pytest tests/test_api.py -v

# Frontend lint & production build
cd ../frontend
npm run lint
npm run build
```

## Pull Request Process

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Keep changes focused and modular.
3. Update documentation in `docs/` or `README.md` if you add endpoints, agents, or environment variables.
4. Open a pull request describing what changed, why, and how it was tested.
