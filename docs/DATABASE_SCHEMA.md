# ALTOS Database Structure

ALTOS uses **SQLAlchemy 2.0 ORM** with **SQLite** (`sqlite:///./altos.db` by default, configurable via `DATABASE_URL`). All 15 tables are defined in [`backend/models.py`](../backend/models.py).

## Entity-Relationship Diagram

```mermaid
erDiagram
    USER ||--o| USER_PREFERENCES : has
    USER ||--o{ TASK : owns
    USER ||--o{ EMAIL : owns
    USER ||--o{ CALENDAR_EVENT : owns
    USER ||--o{ BILL : owns
    USER ||--o{ EXPENSE : owns
    USER ||--o{ REFUND_REQUEST : owns
    USER ||--o{ APPOINTMENT : owns
    USER ||--o{ DOCUMENT : owns
    USER ||--o{ AGENT_EXECUTION : triggers
    USER ||--o{ APPROVAL_REQUEST : reviews
    USER ||--o{ ACTIVITY_LOG : generates
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ INTEGRATION : configures

    USER {
        int id PK
        string email UK
        string hashed_password
        string full_name
        bool is_active
        datetime created_at
    }

    TASK {
        int id PK
        int user_id FK
        string title
        string status
        string priority
        datetime due_date
        string assigned_agent
    }

    EMAIL {
        int id PK
        int user_id FK
        string sender
        string subject
        string category
        bool is_urgent
        bool is_read
        bool has_reply
        text reply_draft
    }

    CALENDAR_EVENT {
        int id PK
        int user_id FK
        string title
        datetime start_time
        datetime end_time
        bool has_conflict
    }

    BILL {
        int id PK
        int user_id FK
        string name
        float amount
        datetime due_date
        bool is_paid
        string category
    }

    REFUND_REQUEST {
        int id PK
        int user_id FK
        string item_name
        float amount
        datetime deadline
        string status
    }

    APPROVAL_REQUEST {
        int id PK
        int user_id FK
        string action_type
        text description
        json payload
        int risk_level
        string status
    }
```

## Table Summary

| Table | Model Class | Purpose |
|---|---|---|
| `users` | `User` | Registered user accounts (`email`, `hashed_password`, `full_name`, `is_active`) |
| `user_preferences` | `UserPreferences` | Per-user JSON preferences and `ai_memory` |
| `tasks` | `Task` | Action items with `status`, `priority`, `due_date`, and `assigned_agent` |
| `emails` | `Email` | Triaged inbox items, urgency flags, and AI-drafted replies |
| `calendar_events` | `CalendarEvent` | Scheduled events with `has_conflict` overlap detection |
| `bills` | `Bill` | Recurring utility/service bills (`₹` INR) with due dates and payment status |
| `expenses` | `Expense` | Tracked personal expenses (`₹` INR) by category |
| `refund_requests` | `RefundRequest` | Pending/approved/received vendor refunds and deadlines |
| `appointments` | `Appointment` | Scheduled appointments with provider, location, and confirmation status |
| `documents` | `Document` | Uploaded files with `extracted_data`, `missing_fields`, and `suggested_values` |
| `agent_executions` | `AgentExecution` | Execution history and JSON results for agent runs |
| `approval_requests` | `ApprovalRequest` | Human-in-the-loop approval queue (`risk_level` 1–3, `pending`/`approved`/`rejected`) |
| `activity_logs` | `ActivityLog` | Immutable audit trail of user & agent actions |
| `notifications` | `Notification` | Proactive alerts (`info`, `warning`, `success`, `error`) |
| `integrations` | `Integration` | External connector states (`gmail`, `google_calendar`, `google_drive`) |
| `agents` | `Agent` | Registry of the 8 specialized AI agents and their statuses |
