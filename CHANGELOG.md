# Changelog

All notable changes to **ALTOS — AI Personal Chief of Staff** are documented in this file.

## [1.0.0] — 2026-11-29

### Added
- **ALTOS CORE Multi-Agent Orchestrator** (`backend/orchestrator.py`): Natural-language command decomposition, multi-agent execution, WebSocket progress streaming (`/ws/{client_id}`), and executive summary generation.
- **8 Specialized AI Agents** (`backend/agents/`): Executive, Email, Calendar, Financial, Refund, Appointment, Document, and Productivity agents with `google-genai` integration and deterministic offline Demo Mode fallback.
- **Human-in-the-Loop Approval System** (`backend/routers/approvals_router.py`): 3-tier risk gating (`1` Autonomous, `2` Confirmation Required, `3` High-Risk Protected) with persistent audit trail in `activity_logs`.
- **13 FastAPI REST Routers** (`backend/routers/`) with JWT authentication (`python-jose` + `passlib[bcrypt]`) and strict per-user data isolation.
- **15 SQLAlchemy ORM Models** (`backend/models.py`) backed by SQLite (`altos.db`) with realistic hackathon demo seeding (`backend/demo_data.py`).
- **Indian Rupee (`₹` / INR) Localization**: Formatted currency displays (`en-IN`) across Financial Center, Dashboard, Refund Tracker, and backend agent summaries.
- **Modern Dark SaaS Frontend** (`frontend/src/`): React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Recharts, and Zustand across 14 page components (15 routes).
- **Automated Test Suite** (`backend/tests/test_api.py`): Pytest coverage for health, auth, user isolation, command orchestration, approvals, tasks (`POST` & `PATCH`), bills/refunds, documents, activity logs, and settings.
- **Repository Documentation & Security Hygiene**: `.gitignore`, `backend/.env.example`, `LICENSE`, `CONTRIBUTING.md`, `docs/`, and hackathon `README.md`.
