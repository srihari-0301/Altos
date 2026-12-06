# ALTOS API Reference

> Complete REST API and WebSocket documentation for the ALTOS backend.

**Base URL:** `http://localhost:8000`  
**API Prefix:** `/api`  
**Authentication:** Bearer JWT token (except auth endpoints)  
**Content-Type:** `application/json`

---

## Authentication

### POST /api/auth/login

Obtain a JWT access token.

**Request:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "demo@altos.ai",
  "password": "demo1234"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 1,
    "email": "demo@altos.ai",
    "full_name": "Demo User"
  }
}
```

**Errors:**
| Code | Description |
|------|-------------|
| 401 | Invalid credentials |
| 422 | Validation error |

---

### POST /api/auth/register

Register a new user account.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "mypassword123",
  "full_name": "Jane Smith"
}
```

**Response:**
```json
{
  "id": 2,
  "email": "user@example.com",
  "full_name": "Jane Smith",
  "created_at": "2024-11-24T10:00:00Z"
}
```

---

### GET /api/auth/me

Get the currently authenticated user's profile.

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "email": "demo@altos.ai",
  "full_name": "Demo User",
  "is_active": true,
  "created_at": "2024-11-24T10:00:00Z"
}
```

---

## Command Execution

### POST /api/command

Execute a natural-language command. This is the core ALTOS endpoint — it invokes the multi-agent orchestration system.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "command": "What do I need to handle today?",
  "context": {
    "timezone": "America/New_York",
    "include_agents": ["email", "calendar", "financial", "tasks"]
  }
}
```

**Response:**
```json
{
  "execution_id": "exec_a3b2c1",
  "summary": "Good morning! Here's your executive brief for today...",
  "agents_used": ["executive", "email", "calendar", "financial", "productivity"],
  "tasks_completed": 5,
  "approval_requests": [
    {
      "id": 12,
      "action_type": "send_email",
      "description": "Send reply to boss@company.com",
      "risk_level": 3
    }
  ],
  "timeline": [
    {
      "agent": "executive",
      "event": "Command parsed — 5 subtasks created",
      "timestamp": "2024-11-24T10:00:01Z",
      "status": "completed"
    },
    {
      "agent": "email",
      "event": "Analyzed 20 emails — 3 urgent, 2 need replies",
      "timestamp": "2024-11-24T10:00:02Z",
      "status": "completed"
    }
  ]
}
```

---

## Dashboard

### GET /api/dashboard/briefing

Retrieve the AI-generated daily executive briefing.

**Response:**
```json
{
  "briefing": "Good morning! You have 3 urgent emails, 1 overdue bill ($89.99 electricity), a scheduling conflict at 10 AM, and 2 overdue tasks...",
  "stats": {
    "urgent_emails": 3,
    "bills_due": 2,
    "overdue_tasks": 2,
    "upcoming_appointments": 1,
    "pending_refunds": 1,
    "unread_notifications": 5
  },
  "top_actions": [
    "Pay overdue electricity bill ($89.99)",
    "Reply to boss@company.com",
    "Resolve calendar conflict at 10 AM"
  ],
  "generated_at": "2024-11-24T07:30:00Z"
}
```

---

## Emails

### GET /api/emails

List all emails for the authenticated user.

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `category` | string | all | Filter: `urgent`, `normal`, `spam` |
| `is_read` | boolean | — | Filter by read status |
| `has_reply` | boolean | — | Filter by replied status |
| `limit` | integer | 50 | Max results |
| `offset` | integer | 0 | Pagination offset |

**Response:**
```json
{
  "emails": [
    {
      "id": 1,
      "sender": "boss@company.com",
      "subject": "Q3 Report - URGENT",
      "body": "...",
      "category": "urgent",
      "is_urgent": true,
      "is_read": false,
      "has_reply": false,
      "reply_draft": "Hi [Boss Name], Thank you for following up...",
      "received_at": "2024-11-24T08:15:00Z"
    }
  ],
  "total": 20,
  "urgent_count": 3,
  "unread_count": 12
}
```

### GET /api/emails/{id}

Get a single email by ID.

### POST /api/emails/{id}/reply

Send or draft a reply to an email.

**Request:**
```json
{
  "action": "draft",
  "custom_text": null
}
```

**`action`:** `draft` (generate only) or `send` (Level 3 — requires prior approval)

---

## Calendar

### GET /api/calendar/events

List calendar events.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `start` | datetime | Range start (ISO 8601) |
| `end` | datetime | Range end (ISO 8601) |
| `has_conflict` | boolean | Filter conflicts only |

**Response:**
```json
{
  "events": [
    {
      "id": 1,
      "title": "Team Standup",
      "description": "Daily sync",
      "start_time": "2024-11-25T10:00:00Z",
      "end_time": "2024-11-25T10:30:00Z",
      "location": "Google Meet",
      "has_conflict": true
    }
  ],
  "conflicts": [
    {
      "event_a": "Team Standup",
      "event_b": "Client Call",
      "overlap_start": "2024-11-25T10:00:00Z",
      "overlap_end": "2024-11-25T10:15:00Z"
    }
  ]
}
```

### GET /api/calendar/conflicts

Returns only conflicting events with resolution suggestions.

### GET /api/calendar/slots

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `date` | date | Target date |
| `duration_minutes` | integer | Required slot length |

**Response:**
```json
{
  "available_slots": [
    {"start": "2024-11-25T14:00:00Z", "end": "2024-11-25T15:00:00Z"},
    {"start": "2024-11-25T16:30:00Z", "end": "2024-11-25T17:30:00Z"}
  ]
}
```

---

## Financial

### GET /api/financial/bills

List all bills.

**Response:**
```json
{
  "bills": [
    {
      "id": 1,
      "name": "Electricity",
      "amount": 89.99,
      "due_date": "2024-11-23",
      "is_paid": false,
      "category": "utilities",
      "is_overdue": true,
      "days_overdue": 1
    },
    {
      "id": 2,
      "name": "Netflix",
      "amount": 15.99,
      "due_date": "2024-11-25",
      "is_paid": false,
      "category": "subscriptions",
      "is_overdue": false,
      "days_until_due": 1
    }
  ],
  "summary": {
    "total_due": 234.50,
    "overdue_amount": 89.99,
    "overdue_count": 1,
    "due_this_week": 2
  }
}
```

### GET /api/financial/summary

Returns spending summary and financial health overview.

### POST /api/financial/bills/{id}/pay

Mark a bill as paid. Requires Level 2 approval confirmation.

**Request:**
```json
{
  "confirmed": true
}
```

---

## Refunds

### GET /api/refunds

List all refund requests.

**Response:**
```json
{
  "refunds": [
    {
      "id": 1,
      "item_name": "Amazon Order #113-234",
      "amount": 149.99,
      "requested_date": "2024-11-10",
      "deadline": "2024-12-10",
      "status": "pending",
      "days_until_deadline": 16,
      "notes": "Item arrived damaged"
    }
  ],
  "total_pending": 149.99
}
```

---

## Appointments

### GET /api/appointments

List all appointments.

**Response:**
```json
{
  "appointments": [
    {
      "id": 1,
      "title": "Dental Checkup",
      "provider": "Dr. Smith",
      "scheduled_at": "2024-12-02T10:00:00Z",
      "location": "123 Main St, Suite 400",
      "status": "confirmed",
      "confirmation": "CONF-8821"
    }
  ]
}
```

---

## Tasks

### GET /api/tasks

List all tasks.

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | `pending`, `in_progress`, `completed` |
| `priority` | string | `high`, `medium`, `low` |

**Response:**
```json
{
  "tasks": [
    {
      "id": 1,
      "title": "Submit Q3 project report",
      "description": "...",
      "status": "pending",
      "priority": "high",
      "due_date": "2024-11-22",
      "is_overdue": true,
      "assigned_agent": "productivity"
    }
  ],
  "stats": {
    "total": 8,
    "overdue": 2,
    "due_today": 1,
    "completion_rate": 37
  }
}
```

### POST /api/tasks

Create a new task.

**Request:**
```json
{
  "title": "Review contract",
  "description": "Review NDA from legal team",
  "priority": "high",
  "due_date": "2024-11-28"
}
```

### PATCH /api/tasks/{id}

Update a task (status, priority, due date, etc.)

---

## Approvals

### GET /api/approvals

List pending approval requests.

**Response:**
```json
{
  "approvals": [
    {
      "id": 12,
      "action_type": "send_email",
      "description": "Send reply to boss@company.com",
      "payload": {
        "to": "boss@company.com",
        "subject": "Re: Q3 Report",
        "body": "Hi [Boss], Thanks for following up..."
      },
      "risk_level": 3,
      "status": "pending",
      "created_at": "2024-11-24T10:00:05Z"
    }
  ]
}
```

### POST /api/approvals/{id}/approve

Approve a pending action. The agent will execute the action immediately.

**Request:** `{}` (empty body)

**Response:**
```json
{
  "status": "approved",
  "execution_result": "Email sent successfully to boss@company.com"
}
```

### POST /api/approvals/{id}/reject

Reject a pending action. The action is cancelled and logged.

---

## Notifications

### GET /api/notifications

List all notifications.

**Response:**
```json
{
  "notifications": [
    {
      "id": 1,
      "title": "Bill Overdue",
      "message": "Electricity bill ($89.99) is 1 day overdue",
      "type": "critical",
      "is_read": false,
      "created_at": "2024-11-24T07:30:00Z"
    }
  ],
  "unread_count": 5,
  "critical_count": 2
}
```

---

## Activity Log

### GET /api/activity

Returns the full activity log for the user.

**Response:**
```json
{
  "activities": [
    {
      "id": 1,
      "event_type": "agent_execution",
      "description": "Email Agent analyzed inbox — 3 urgent emails found",
      "metadata": {"agent": "email", "emails_analyzed": 20},
      "created_at": "2024-11-24T10:00:02Z"
    }
  ]
}
```

---

## WebSocket — Real-Time Execution Timeline

### WS /ws/{client_id}

Connect to the real-time WebSocket stream to receive live agent execution updates.

**URL:** `ws://localhost:8000/ws/{client_id}`

**Authentication:** Pass token as query parameter:
```
ws://localhost:8000/ws/user_1?token=eyJhbGci...
```

### Message Format (Server → Client)

```json
{
  "type": "agent_update",
  "execution_id": "exec_a3b2c1",
  "agent": "email",
  "event": "Analyzing inbox...",
  "status": "running",
  "timestamp": "2024-11-24T10:00:02Z",
  "progress": 0.6
}
```

### Message Types

| `type` | Description |
|--------|-------------|
| `execution_start` | Command accepted, agents starting |
| `agent_update` | Individual agent progress update |
| `agent_complete` | Agent finished with result |
| `approval_required` | Action requires user approval |
| `execution_complete` | All agents done, summary ready |
| `error` | Agent encountered an error |

### Example WebSocket Session

```javascript
const ws = new WebSocket(`ws://localhost:8000/ws/user_1?token=${token}`);

ws.onmessage = (event) => {
  const msg = JSON.parse(event.data);
  
  switch(msg.type) {
    case 'agent_update':
      addTimelineItem(msg.agent, msg.event, msg.status);
      break;
    case 'approval_required':
      showApprovalModal(msg.approval_id, msg.description);
      break;
    case 'execution_complete':
      displaySummary(msg.summary);
      break;
  }
};
```

---

## Error Responses

All errors follow this format:

```json
{
  "detail": "Human-readable error message",
  "error_code": "MACHINE_READABLE_CODE",
  "timestamp": "2024-11-24T10:00:00Z"
}
```

### Common Error Codes

| HTTP Status | Error Code | Description |
|-------------|------------|-------------|
| 400 | `INVALID_REQUEST` | Malformed request body |
| 401 | `INVALID_TOKEN` | Missing or expired JWT |
| 403 | `FORBIDDEN` | User lacks permission for this resource |
| 404 | `NOT_FOUND` | Resource does not exist |
| 422 | `VALIDATION_ERROR` | Pydantic schema validation failed |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected server error |
