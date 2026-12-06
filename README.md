<div align="center">

```text
 █████╗ ██╗  ████████╗ ██████╗ ███████╗
██╔══██╗██║  ╚══██╔══╝██╔═══██╗██╔════╝
███████║██║     ██║   ██║   ██║███████╗
██╔══██║██║     ██║   ██║   ██║╚════██║
██║  ██║███████╗██║   ╚██████╔╝███████║
╚═╝  ╚═╝╚══════╝╚═╝    ╚═════╝ ╚══════╝
```

# ALTOS — AI Personal Chief of Staff

**One AI. Multiple Experts. Your Entire Life Managed.**  
*Executive-grade multi-agent orchestration for everyday personal operations.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115.0-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-7+-3178C6?logo=typescript&logoColor=white)](https://typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Gemini](https://img.shields.io/badge/Google_Gemini-API_Ready-4285F4?logo=google&logoColor=white)](https://ai.google.dev)

</div>

---

## 📑 Table of Contents

- [1. Project Overview](#-1-project-overview)
- [2. Problem Statement](#-2-problem-statement)
- [3. Proposed Solution](#-3-proposed-solution)
- [4. Objectives](#-4-objectives)
- [5. Key Features](#-5-key-features)
- [6. Innovation & Uniqueness](#-6-innovation--uniqueness)
- [7. System Architecture](#-7-system-architecture)
- [8. Technology Stack](#-8-technology-stack)
- [9. Project Workflow](#-9-project-workflow)
- [10. Installation Requirements](#-10-installation-requirements)
- [11. Step-by-Step Setup Instructions](#-11-step-by-step-setup-instructions)
- [12. How to Run the Project](#-12-how-to-run-the-project)
- [13. Usage Instructions (Hackathon Demo)](#-13-usage-instructions-hackathon-demo)
- [14. Screenshots & Demonstration](#-14-screenshots--demonstration)
- [15. Project Results & Testing](#-15-project-results--testing)
- [16. Real-World Applications](#-16-real-world-applications)
- [17. Advantages & Limitations](#-17-advantages--limitations)
- [18. Future Scope](#-18-future-scope)
- [19. Project Structure](#-19-project-structure)
- [20. Team Members & Contributions](#-20-team-members--contributions)
- [21. Acknowledgements](#-21-acknowledgements)
- [22. License](#-22-license)
- [23. Contact Information](#-23-contact-information)

---

## 🌟 1. Project Overview

**ALTOS** (*AI Personal Chief of Staff*) is a full-stack multi-agent orchestration platform that turns a single natural-language instruction into coordinated, auditable personal operations. Powered by **ALTOS CORE** (FastAPI + Python) and a modern dark-mode dashboard (React 19 + TypeScript + Vite), ALTOS dispatches **8 specialized AI agents** across emails, calendar scheduling, Indian Rupee (`₹`) bills and expenses, pending refunds, appointments, documents, and daily tasks—while enforcing **human-in-the-loop risk approvals** before any sensitive external or financial action.

---

## 🧩 2. Problem Statement

Wealthy executives rely on a dedicated personal staff—a chief of staff, executive assistant, financial analyst, and scheduler—to ensure they never miss a bill payment, urgent email, refund deadline, or scheduling conflict.

**Everyone else manages all of this alone.**  
Juggling unread emails, overlapping meetings, utility bills (`₹`), pending vendor refunds, forms, and daily tasks across disconnected tools leads to missed deadlines, late fees, and constant cognitive overload. Existing AI chatbots only answer isolated prompts in text—they do not coordinate across life domains, persist state, or enforce safe permission boundaries.

---

## 💡 3. Proposed Solution

ALTOS unifies personal operations behind **one coordinated multi-agent command center**:

1. **Natural-Language Orchestration**: Issue a single command (e.g., *"ALTOS, organize my day, check important emails, identify my pending tasks, review my appointments and remind me about upcoming bills."*).
2. **Intent Decomposition & Delegation**: The **Executive Agent** breaks the command into domain subtasks and dispatches specialized agents.
3. **Real-Time Telemetry**: Progress streams live to the UI over **WebSockets** (`/ws/{client_id}`).
4. **Risk-Gated Human Approvals**: Sensitive actions (sending email replies, submitting forms, authorizing bill payments) are queued in `approval_requests` for explicit user approval or rejection, with every decision recorded in `activity_logs`.
5. **Zero-Quota Demo Resilience**: Runs seamlessly with live **Google Gemini API** (`GEMINI_API_KEY`) or offline in **Demo Mode** (`DEMO_MODE=true`) using a deterministic engine.

---

## 🎯 4. Objectives

- **Unify fragmented workflows** (email, calendar, bills, refunds, appointments, documents, tasks) into a single executive workspace.
- **Demonstrate safe agentic AI** using a 3-tier Human-in-the-Loop approval gate (`Level 1: Autonomous`, `Level 2: Confirmation Required`, `Level 3: High-Risk Protected`).
- **Localize financial tracking for India** with Indian Rupee (`₹` / `en-IN`) formatting across bills, expenses, and refunds.
- **Ensure strict privacy & user isolation** via JWT authentication, bcrypt password hashing, and per-user database scoping.
- **Provide a reliable hackathon demo** that works both online (Gemini API) and offline (`DEMO_MODE=true`).

---

## ✨ 5. Key Features

| Feature | Description |
|---|---|
| 🧠 **One-Command Execution** | Natural-language AI Command Center (`/command`) with live multi-agent execution timeline |
| 📧 **Smart Inbox Triage** | Categorizes emails (`urgent`, `normal`, `spam`), flags unanswered threads, and drafts contextual replies |
| 📅 **Conflict-Free Calendar** | Detects overlapping calendar events (`has_conflict`) and recommends open slots |
| 💰 **Financial Center (`₹` INR)** | Tracks recurring utility bills, due dates, and categorized expenses—never auto-pays |
| 🔄 **Refund Tracker (`₹` INR)** | Monitors pending/approved/received refunds, deadlines, and drafts vendor follow-ups |
| 🏥 **Appointment Coordinator** | Tracks scheduled appointments, provider details, and confirmation statuses |
| 📄 **Document & Form Center** | Extracts text and fields from uploads, detects missing fields, and suggests values for review |
| ✅ **Productivity & Priorities** | Creates, updates (`POST` & `PATCH`), ranks, and tracks tasks with overdue detection |
| 🔐 **Human Approval System** | 3-level risk gate with `approve`/`reject` modal and immutable `activity_logs` audit trail |
| 🔔 **Proactive Intelligence** | Surfaces upcoming bills, overdue tasks, urgent emails, and conflicts on login |

---

## 🚀 6. Innovation & Uniqueness

- **Chief-of-Staff Multi-Agent Pattern**: Instead of one monolithic prompt, ALTOS uses an **Executive Agent** that decomposes intent and coordinates **8 domain-expert agents** inheriting from `BaseAgent`.
- **Safety-First Autonomy**: Financial actions **never** execute unattended; requesting a bill payment creates a Level-3 `ApprovalRequest` for human review.
- **Dual-Engine AI Adapter**: Automatically uses the **Google Gemini API** (`google-genai` SDK) when `GEMINI_API_KEY` is configured and falls back cleanly to a deterministic offline engine in Demo Mode—preventing rate-limit failures during live hackathon judging.
- **Full Persistence & Auditability**: Every agent run, approval decision, notification, and activity event is persisted across 15 SQLAlchemy ORM tables.

---

## 🏗️ 7. System Architecture

```mermaid
flowchart TD
    User["User Browser\n(React 19 + TypeScript + Vite)"]
    API["FastAPI Backend (:8000)\n13 REST Routers + JWT Auth"]
    WS["WebSocket Manager\n/ws/{client_id}"]
    Core["ALTOS CORE Orchestrator\n(Executive Agent)"]
    DB["SQLite + SQLAlchemy ORM\n(15 Tables in altos.db)"]
    LLM["Google Gemini API\n(or Deterministic Demo Engine)"]

    Agents["8 Specialized Agents\nExecutive | Email | Calendar | Financial\nRefund | Appointment | Document | Productivity"]

    User -- "REST API (HTTPS/HTTP)" --> API
    User -- "Live Telemetry" --> WS
    API --> Core
    Core --> WS
    Core --> Agents
    Agents --> DB
    Agents --> LLM
```

📖 **Deep-Dive Documentation:**
- [System Architecture Reference](docs/ARCHITECTURE.md)
- [Database Structure & ER Diagram](docs/DATABASE_SCHEMA.md)
- [Agent Specifications](docs/AGENTS.md)
- [REST & WebSocket API Reference](docs/API_REFERENCE.md)

---

## 🛠️ 8. Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, Zustand, TanStack React Query, Axios |
| **Backend** | Python 3.11+, FastAPI 0.115, Uvicorn, Pydantic v2, SQLAlchemy 2.0, WebSockets |
| **Database** | SQLite (`altos.db`) — configurable via `DATABASE_URL` |
| **AI / LLM** | Google Gemini API (`google-genai >= 3.5.0`) + Deterministic Offline Demo Engine |
| **Auth & Security** | JWT Bearer Tokens (`python-jose`), Password Hashing (`passlib[bcrypt]`) |
| **Testing & Linting** | `pytest`, `httpx` (FastAPI `TestClient`), `oxlint`, `tsc` |

---

## 🔄 9. Project Workflow

```mermaid
sequenceDiagram
    actor User
    participant UI as React Frontend
    participant API as FastAPI + Orchestrator
    participant Agents as Specialized Agents
    participant DB as SQLite (altos.db)

    User->>UI: Enter natural-language command
    UI->>API: POST /api/command (JWT Bearer)
    API->>Agents: Executive Agent decomposes intent
    Agents-->>UI: Stream progress via WebSocket (/ws/{client_id})
    Agents->>DB: Read/write tasks, emails, bills, events
    Agents-->>API: Return AgentResult + risk_level
    API->>DB: Save ApprovalRequest (if risk_level >= 2)
    API-->>UI: Consolidated Executive Briefing + pending approvals
    User->>UI: Approve or Reject action in modal
    UI->>API: POST /api/approvals/{id}/approve (or /reject)
    API->>DB: Update status & log to activity_logs
```

---

## 💻 10. Installation Requirements

- **Python**: `3.11+`
- **Node.js**: `18+` (with `npm`)
- **OS**: Windows, macOS, or Linux
- **Optional**: Google Gemini API key (`GEMINI_API_KEY`) — *not required when running in Demo Mode (`DEMO_MODE=true`)*

---

## ⚙️ 11. Step-by-Step Setup Instructions

### 1. Clone the Repository
```powershell
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

### 2. Configure & Install Backend
```powershell
cd backend
pip install -r requirements.txt
copy .env.example .env
```
*(On macOS/Linux, use `cp .env.example .env`.)*

Edit `backend/.env` if you want live Gemini inference:
```env
GEMINI_API_KEY=your_key_here
SECRET_KEY=replace-with-a-strong-random-secret
DATABASE_URL=sqlite:///./altos.db
DEMO_MODE=true
```
> Keep `DEMO_MODE=true` for offline hackathon demos with zero external API quota.

### 3. Install Frontend Dependencies
```powershell
cd ../frontend
npm install
```
*(On Windows PowerShell, if execution policy blocks `npm.ps1`, run `npm.cmd install`.)*

---

## ▶️ 12. How to Run the Project

Start both servers in separate terminals:

**Terminal 1 — Backend (FastAPI on port `8000`):**
```powershell
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

**Terminal 2 — Frontend (Vite on port `5173`):**
```powershell
cd frontend
npm run dev
```

| Service | URL |
|---|---|
| 🖥️ **ALTOS Web Application** | `http://localhost:5173` |
| ⚙️ **FastAPI Backend API** | `http://localhost:8000` |
| 📖 **Interactive Swagger Docs** | `http://localhost:8000/docs` |

---

## 🎬 13. Usage Instructions (Hackathon Demo)

1. Open **`http://localhost:5173`** — note the centered **ALTOS** brand hero on the landing page.
2. Click **Sign In** (or **Get Started**) and click **Autofill** on the **Hackathon Demo Account** banner (`demo@altos.ai` / `demo1234`).
   - Pre-seeded with realistic emails, calendar events (including an overlap conflict), utility bills in `₹` INR, expenses, **2 pending refunds**, **2 appointments**, tasks, and a sample reimbursement document.
3. Review the **Dashboard** (`/dashboard`) for your Daily Executive Briefing, Operational Workload Snapshot, and Recent AI Activity.
4. Open the **AI Command Center** (`/command`) and run:
   ```text
   ALTOS, organize my day, check my important emails, identify my pending tasks, review my appointments and remind me about upcoming bills.
   ```
5. Watch the **Live Execution Timeline** update in real time, inspect the consolidated outcome, and click **Review Action** to test the **Human Approval** modal (`Approve` / `Reject`).
6. Explore **Inbox**, **Calendar**, **Financial Center (`₹`)**, **Refunds**, **Documents**, **Productivity** (try adding & toggling tasks), **Notifications**, **Activity History**, and **Settings**.

📄 Additional presenter material: [Demo Script](docs/DEMO_SCRIPT.md) • [Pitch Outline](docs/PITCH_OUTLINE.md)

---

## 📸 14. Screenshots & Demonstration

> Capture screenshots into [`screenshots/`](screenshots/README.md) before final submission and replace the placeholders below.

| View | Preview Placeholder | Description |
|---|---|---|
| **Landing Page** | `screenshots/landing.png` | Centered **ALTOS** brand header and executive value proposition |
| **Executive Dashboard** | `screenshots/dashboard.png` | Daily briefing, workload snapshot, and proactive alerts |
| **AI Command Center** | `screenshots/command-center.png` | Natural-language prompt input and live WebSocket execution timeline |
| **Human Approval Modal** | `screenshots/approval-modal.png` | Risk-gated confirmation dialog before sensitive actions |
| **Financial Center (`₹`)** | `screenshots/financial-inr.png` | Utility bills and expense tracking formatted in Indian Rupees (`₹`) |

🎥 **Demonstration Video:** `[Add your 2–3 minute hackathon walkthrough video link here]`

---

## 🧪 15. Project Results & Testing

All checks below were executed against the current codebase:

### Backend Automated Test Suite (`pytest`)
```powershell
cd backend
python -m pytest tests/test_api.py -v
```
Covers 7 end-to-end test cases in `backend/tests/test_api.py`:
- Health, root endpoint, and SQLite database connectivity
- User registration, login, and strict user-level data isolation
- Executive Agent command orchestration & Human-in-the-Loop approvals (`approve` / `reject`)
- Emails & reply drafting, calendar conflict detection
- Financial bills (`request-payment` approval), expenses, and refunds
- Tasks creation (`POST`) and status updates (`PATCH`)
- Documents, activity logs, and user settings

### Frontend Static Analysis & Production Build
- **Lint (`npm run lint` / `oxlint`)**: **0 errors**, 9 non-blocking `react(set-state-in-effect)` / `exhaustive-deps` warnings across 34 files.
- **Production Build (`npm run build` / `tsc -b && vite build`)**: **Succeeded** (`✓ built in 20.85s`, `3304 modules transformed`, outputting `dist/index.html`, CSS, and JS bundles).

---

## 🌍 16. Real-World Applications

- **Working Professionals & Freelancers**: Consolidated morning triage of urgent emails, meeting conflicts, invoices, and pending client/vendor follow-ups.
- **Students & Early-Career Individuals**: Tracking scholarship/exam appointments, hostel/utility bills (`₹`), reimbursement forms, and assignment deadlines.
- **Small Business Owners & Founders**: Lightweight operational chief of staff for vendor refunds, tax/utility reminders, and inbox prioritization without hiring administrative staff.

---

## ⚖️ 17. Advantages & Limitations

### Advantages
- **Modular Multi-Agent Design**: Clean separation of concerns across 8 domain agents (`BaseAgent`).
- **Human-in-the-Loop Safety**: Prevents accidental financial transfers or unreviewed outbound emails.
- **Offline Demo Reliability**: Zero external API dependency required when `DEMO_MODE=true`.
- **Full Audit Trail**: Every action and approval decision is persisted in SQLite.

### Limitations
- **Simulated External Connectors**: Gmail, Google Calendar, and Google Drive integrations currently operate on seeded local SQLite data (`demo_data.py`) rather than live OAuth APIs.
- **Single-Node SQLite**: Ideal for local/hackathon demos; high-concurrency production deployments require migrating `DATABASE_URL` to PostgreSQL.
- **Windows Quick-Start Scripts**: `start.bat` and `start.ps1` contain a local Python path (`C:\Users\srihsri\...`); other contributors should use the standard `uvicorn` and `vite` commands in [How to Run](#-12-how-to-run-the-project).

---

## 🔮 18. Future Scope

- Live **OAuth 2.0 connectors** for Gmail, Google Calendar, Google Drive, and UPI/banking read-only statement feeds.
- **Voice Command Interface** for hands-free morning briefings.
- **PostgreSQL + Docker Compose** deployment profile for multi-user cloud hosting.
- **Background Scheduled Briefings** (daily morning digest notifications via email/push).
- **Code-splitting** on the frontend Vite bundle to reduce initial JS chunk size.

---

## 📁 19. Project Structure

```text
altos/
├── backend/
│   ├── agents/                 # BaseAgent + 8 specialized AI agents
│   ├── routers/                # 13 FastAPI REST routers
│   ├── tests/                  # pytest API & user-isolation test suite
│   ├── .env.example            # Safe environment variable template
│   ├── auth.py                 # JWT + bcrypt authentication
│   ├── database.py             # SQLite + SQLAlchemy setup
│   ├── demo_data.py            # Hackathon demo data seeder
│   ├── main.py                 # FastAPI app + WebSocket (/ws/{client_id})
│   ├── models.py               # 15 SQLAlchemy ORM models
│   ├── orchestrator.py         # ALTOS CORE multi-agent engine
│   ├── schemas.py              # Pydantic request/response schemas
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/                # Axios client + endpoint helpers
│   │   ├── components/         # Layout, Sidebar, Header, modals & cards
│   │   ├── pages/              # 14 page components (15 app routes)
│   │   └── store/              # Zustand auth & execution state
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.ts
├── docs/                       # Architecture, Agents, API, DB Schema, Deployment, Demo
├── screenshots/                # Screenshot guide & demo media placeholders
├── .gitignore                  # Excludes .env, *.db, node_modules, dist, caches
├── CHANGELOG.md                # Release history
├── CONTRIBUTING.md             # Contributor & PR guidelines
├── LICENSE                     # MIT License
└── README.md                   # Project documentation
```

---

## 👥 20. Team Members & Contributions

> Update with your hackathon team details before submission.

| Name | Role | Contributions |
|---|---|---|
| **[Team Member 1]** | Full-Stack & AI Architect | ALTOS CORE orchestrator, 8 specialized agents, FastAPI backend |
| **[Team Member 2]** | Frontend & UX Engineer | React 19 + TypeScript UI, Command Center timeline, INR localization |
| **[Team Member 3]** | Testing & Documentation | Pytest suite, security audit, architecture & hackathon documentation |

---

## 🙏 21. Acknowledgements

- **Google Gemini (`google-genai` SDK)** for LLM reasoning capabilities.
- **FastAPI**, **SQLAlchemy**, **React**, **Tailwind CSS**, **Framer Motion**, **Recharts**, and **Lucide Icons** open-source communities.

---

## 📄 22. License

This project is licensed under the **MIT License** — see [LICENSE](LICENSE) for details.

---

## 📬 23. Contact Information

- **Project Maintainer**: `[Your Name / Team Name]`
- **Email**: `[your-email@example.com]`
- **GitHub Repository**: `https://github.com/<your-username>/<repo-name>`
