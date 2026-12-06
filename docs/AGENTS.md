# ALTOS Agent Reference

> Detailed documentation for each of the 8 specialized AI agents in the ALTOS system.

---

## Agent Overview

ALTOS deploys **8 specialized AI agents**, each an expert in one domain of personal management. All agents share a common `BaseAgent` interface, communicate through the ALTOS CORE orchestrator, and are powered by the **Gemini 4-Hydrogen** model.

```
┌────────────────────────────────────────────────────┐
│               ALTOS CORE ORCHESTRATOR              │
│                 (Executive Agent)                  │
└───┬──────┬──────┬──────┬──────┬──────┬──────┬────┘
    │      │      │      │      │      │      │
  Email  Cal.  Fin.  Refund  Appt. Prod. Notif.
  Agent Agent Agent  Agent  Agent Agent Agent
```

---

## Agent Capabilities Table

| Agent | Read | Draft | Send | Schedule | Financial | Approval Level |
|-------|------|-------|------|----------|-----------|----------------|
| Executive | ✅ | ✅ | ❌ | ❌ | ❌ | 1 |
| Email | ✅ | ✅ | Level 3 | ❌ | ❌ | 1–3 |
| Calendar | ✅ | ✅ | Level 2 | Level 2 | ❌ | 1–2 |
| Financial | ✅ | ✅ | Level 3 | ❌ | Level 3 | 1–3 |
| Refund | ✅ | ✅ | Level 2 | ❌ | ❌ | 1–2 |
| Appointment | ✅ | ✅ | Level 2 | Level 2 | ❌ | 1–2 |
| Productivity | ✅ | ✅ | ❌ | ❌ | ❌ | 1 |
| Notification | ✅ | ✅ | Level 1 | ❌ | ❌ | 1 |

---

## Agent 1 — Executive Agent 🎯

**Role:** Chief of Staff / Orchestrator  
**File:** `agents/executive_agent.py`

### Description
The Executive Agent is the brain of ALTOS. It receives natural-language commands from the user, parses intent using Gemini, decomposes the request into an ordered list of `AgentTask` objects, and dispatches them to the specialized agent pool. It then aggregates results and generates a coherent executive summary.

### Capabilities
- Natural language understanding via Gemini
- Intent classification and task decomposition
- Agent selection and task routing
- Parallel vs. serial task dependency resolution
- Executive summary generation
- Risk assessment and approval-level tagging

### Input / Output
```python
Input:  CommandRequest(command="...", context={})
Output: CommandResult(
    summary="...",
    tasks=[AgentTask(...)],
    agents_used=[...],
    approval_requests=[...],
    execution_id="..."
)
```

### Gemini Prompt Template
```
You are ALTOS, an AI Personal Chief of Staff.
Analyze this command: "{command}"
User context: {context}
Break this into specific tasks for these agents: {available_agents}
Return a JSON list of AgentTask objects with agent, task, priority, approval_level.
```

---

## Agent 2 — Email Agent 📧

**Role:** Communications Director  
**File:** `agents/email_agent.py`

### Description
The Email Agent manages the user's inbox intelligently. It reads all emails from the database, applies AI-powered categorization, identifies unanswered emails from important senders, drafts context-aware replies using Gemini, and returns a prioritized communications intelligence report.

### Capabilities
- Email categorization (urgent / normal / spam)
- Urgency detection based on sender, subject, and body analysis
- Reply draft generation with personalized tone
- Unread email tracking
- Sender importance scoring
- Summary generation ("3 urgent emails, 2 need replies")

### Approval Levels
| Action | Level |
|--------|-------|
| Read and categorize emails | 1 — Autonomous |
| Draft a reply (don't send) | 1 — Autonomous |
| Send a reply | 3 — Full Approval |
| Mark as spam | 2 — Review |

### Sample Output
```json
{
  "urgent_count": 3,
  "unread_count": 12,
  "emails_needing_reply": ["alice@company.com", "boss@work.com"],
  "drafted_replies": 2,
  "summary": "3 urgent emails. Boss asked for Q3 report — draft reply prepared."
}
```

---

## Agent 3 — Calendar Agent 📅

**Role:** Scheduling Director  
**File:** `agents/calendar_agent.py`

### Description
The Calendar Agent analyzes the user's schedule, detects conflicts, finds free slots, and generates a human-readable daily/weekly schedule overview. It can suggest optimal meeting times and flag overbooked periods.

### Capabilities
- Calendar event reading and parsing
- Conflict detection (overlapping time ranges)
- Free slot identification
- Daily schedule narrative generation
- Meeting time optimization
- Travel buffer suggestion

### Approval Levels
| Action | Level |
|--------|-------|
| Read calendar | 1 — Autonomous |
| Suggest time slots | 1 — Autonomous |
| Create a new event | 2 — Review |
| Cancel/reschedule an event | 2 — Review |

### Sample Output
```json
{
  "events_today": 4,
  "conflicts_detected": 1,
  "conflict_detail": "Team standup overlaps with client call at 10:00 AM",
  "free_slots": ["2:00 PM - 3:00 PM", "4:30 PM - 6:00 PM"],
  "summary": "Busy morning. Conflict at 10 AM needs resolution."
}
```

---

## Agent 4 — Financial Agent 💰

**Role:** Chief Financial Officer  
**File:** `agents/financial_agent.py`

### Description
The Financial Agent tracks all bills, identifies upcoming due dates, flags overdue payments, categorizes expenses, and generates payment reminders. It provides a financial health snapshot without accessing real bank accounts.

> ⚠️ **DISCLAIMER:** ALTOS Financial Agent provides organizational assistance only. This is not financial advice. Always consult a qualified financial advisor for investment or financial decisions.

### Capabilities
- Bill tracking and due date monitoring
- Overdue payment identification
- Expense categorization (utilities, subscriptions, insurance, etc.)
- Payment reminder generation
- Monthly spending summary
- Financial health score (simple heuristic)

### Approval Levels
| Action | Level |
|--------|-------|
| Read bill data | 1 — Autonomous |
| Generate reminders | 1 — Autonomous |
| Mark bill as paid | 2 — Review |
| Initiate payment (future) | 3 — Full Approval |

### Sample Output
```json
{
  "bills_due_this_week": 2,
  "overdue_bills": 1,
  "total_due": 234.50,
  "overdue_amount": 89.99,
  "summary": "Electricity bill ($89.99) is OVERDUE. Netflix due tomorrow ($15.99)."
}
```

---

## Agent 5 — Refund Agent 🔄

**Role:** Recovery Specialist  
**File:** `agents/refund_agent.py`

### Description
The Refund Agent tracks pending refund requests, monitors deadlines, drafts follow-up messages to companies or customer service, and calculates total pending recovery amounts. It ensures refunds are not forgotten.

### Capabilities
- Refund request tracking and status monitoring
- Deadline alerting
- Follow-up email drafting (to retailers/services)
- Pending amount totaling
- Escalation recommendations when deadlines approach

### Approval Levels
| Action | Level |
|--------|-------|
| Read refund data | 1 — Autonomous |
| Draft follow-up message | 1 — Autonomous |
| Send follow-up | 2 — Review |

### Sample Output
```json
{
  "pending_refunds": 1,
  "total_pending_amount": 149.99,
  "deadlines_approaching": 1,
  "summary": "Amazon refund ($149.99) pending since Nov 10 — follow-up drafted."
}
```

---

## Agent 6 — Appointment Agent 🏥

**Role:** Logistics Manager  
**File:** `agents/appointment_agent.py`

### Description
The Appointment Agent manages all scheduled appointments — medical, professional, personal. It tracks upcoming appointments, generates confirmations, sends reminders, and identifies scheduling gaps.

### Capabilities
- Appointment tracking and status management
- Confirmation message generation
- Pre-appointment reminders (1 day, 1 hour before)
- Cancellation/reschedule drafting
- Provider contact information management

### Approval Levels
| Action | Level |
|--------|-------|
| Read appointment data | 1 — Autonomous |
| Generate reminder | 1 — Autonomous |
| Cancel appointment | 2 — Review |
| Book new appointment | 2 — Review |

### Sample Output
```json
{
  "upcoming_appointments": 1,
  "next_appointment": "Dr. Smith — Dec 2 at 10:00 AM",
  "confirmation_sent": false,
  "summary": "Dentist appointment Dec 2. Reminder set for Dec 1."
}
```

---

## Agent 7 — Productivity Agent ✅

**Role:** Operations Lead  
**File:** `agents/productivity_agent.py`

### Description
The Productivity Agent manages the user's task list with AI-powered prioritization. It identifies overdue tasks, groups tasks by priority, calculates completion rates, and generates a focused "top 3 things to do today" list.

### Capabilities
- Task reading and AI-powered prioritization
- Overdue task flagging
- Completion rate calculation
- Daily focus list generation ("Top 3 today")
- Workload analysis
- Deadline proximity scoring

### Approval Levels
| Action | Level |
|--------|-------|
| Read tasks | 1 — Autonomous |
| Reprioritize tasks | 1 — Autonomous |
| Create new task | 1 — Autonomous |
| Delete task | 2 — Review |

### Sample Output
```json
{
  "total_tasks": 8,
  "overdue": 2,
  "due_today": 1,
  "completion_rate": 37,
  "top_3_today": ["Finish project report", "Reply to Alice", "Pay electricity bill"],
  "summary": "2 overdue tasks. Focus on project report today."
}
```

---

## Agent 8 — Notification Agent 🔔

**Role:** Alert System  
**File:** `agents/notification_agent.py`

### Description
The Notification Agent aggregates alerts from all other agents, applies priority filtering, generates a smart notification digest, and surfaces only the most actionable items to avoid notification overload.

### Capabilities
- Cross-agent alert aggregation
- Priority-based filtering
- Digest generation (morning brief, urgent alerts)
- Notification deduplication
- Snooze logic
- Critical vs. informational classification

### Approval Levels
| Action | Level |
|--------|-------|
| Read and aggregate notifications | 1 — Autonomous |
| Send notification digest | 1 — Autonomous |
| All notification actions | 1 — Autonomous |

### Sample Output
```json
{
  "critical": 2,
  "total": 7,
  "digest": "⚡ URGENT: Electricity overdue. 📅 Conflict at 10 AM. 📧 Boss emailed you.",
  "summary": "2 critical alerts. 5 informational updates."
}
```

---

## Agent Communication Flow

```
sequenceDiagram
    User->>Executive: "What needs my attention today?"
    Executive->>Gemini: Parse intent + generate tasks
    Gemini-->>Executive: [EmailTask, CalendarTask, FinancialTask, TaskTask]
    Executive->>Email Agent: Analyze inbox
    Executive->>Calendar Agent: Check schedule
    Executive->>Financial Agent: Check bills
    Executive->>Productivity Agent: Check tasks
    Email Agent-->>Executive: {urgent: 3, reply_needed: 2}
    Calendar Agent-->>Executive: {conflict: 1, free_slots: [...]}
    Financial Agent-->>Executive: {overdue: 1, due_tomorrow: 1}
    Productivity Agent-->>Executive: {overdue: 2, focus: [...]}
    Executive->>Gemini: Generate executive summary
    Gemini-->>Executive: "Here's your morning brief..."
    Executive-->>User: Briefing + timeline + approval requests
```

---

## Approval Level Matrix

| Approval Level | Name | Trigger Condition | User Action Required |
|---|---|---|---|
| **1** | Autonomous | Read-only or zero-risk writes | None |
| **2** | Review | State changes, sending messages | View + Confirm |
| **3** | Full Approval | Financial transactions, sending emails, deletion | Explicit approval modal |

### Examples by Level

**Level 1 — Autonomous:**
- Reading emails, calendar, tasks, bills
- Generating draft replies (not sending)
- Creating notifications
- Reprioritizing task list

**Level 2 — Review:**
- Creating/modifying calendar events
- Marking bills as paid
- Sending appointment confirmations
- Cancelling appointments

**Level 3 — Full Approval:**
- Sending emails on behalf of user
- Financial transactions (future feature)
- Deleting data
- Contacting external services
