# ALTOS Hackathon Demo Script

> Complete walkthrough for judges. Estimated demo time: **8–10 minutes**

---

## ⏱️ Opening Pitch (30 seconds)

> *Speak clearly and confidently. Make eye contact with judges.*

---

**"Executives have full personal staffs. Everyone else has a to-do list.**

**The average person manages 150+ emails a week, dozens of subscriptions, overlapping deadlines, and an overflowing calendar — completely alone.**

**We asked: what if everyone could have a personal chief of staff?**

**Meet ALTOS. One AI. Eight expert agents. Your entire life managed."**

---

## 🎬 Demo Scenario Setup (30 seconds)

> *Pull up the ALTOS login page on screen.*

---

**Setup narrative:**

"It's Monday morning. You've been out sick for 3 days. Your inbox is a disaster, there's a bill overdue, two work deadlines you've missed, and you have a dentist appointment this week you've forgotten about.

Let me show you how ALTOS handles all of this — with one sentence."

**→ Log in with:**
```
demo@altos.ai
demo1234
```

---

## 📋 Step-by-Step Demo Walkthrough

---

### Step 1 — The Dashboard (1 minute)

> *Land on the dashboard. Let it breathe for 2 seconds.*

**Say:** "This is ALTOS's Executive Briefing — your daily intelligence report, generated automatically every morning."

**Point out:**
- 📊 **Stats row** — emails to handle, bills due, tasks overdue, upcoming appointments
- 🤖 **Agent status cards** — all 8 agents online
- 📋 **Morning briefing** — AI-written summary of what matters today

**Key talking point:** *"Instead of opening 6 different apps, everything surfaces here, written in plain English."*

---

### Step 2 — The Command Interface (2 minutes)

> *Click on the Command/Chat section. This is the centerpiece of the demo.*

**Type this command exactly:**
```
What do I need to handle today?
```

**Say:** "Watch what happens. ALTOS sends this to our Executive Agent, which uses Gemini to understand the intent and delegates to 8 specialized agents — simultaneously."

**Point out the live execution timeline:**
- ⚡ Each agent appearing in real time (WebSocket stream)
- ✅ Green checkmarks as agents complete
- 🔐 Any approval requests that surface

**Wait for completion, then say:**
*"In under 5 seconds, 8 expert agents just analyzed your inbox, calendar, finances, tasks, and more. Here's your brief."*

**Read the executive summary aloud** (or paraphrase the key points).

---

### Step 3 — Email Intelligence (1.5 minutes)

> *Navigate to the Email page.*

**Say:** "Let's look at the email agent's work."

**Show:**
- 🔴 **Urgent emails** (boss, important clients)
- 🟡 **Normal emails**
- ⚪ **Spam** (auto-categorized)

**Click on an urgent email → show the AI-drafted reply**

**Say:** *"The Email Agent has already drafted a reply. It's not sent — ALTOS never acts without your approval. Level 3 actions like sending email require your explicit sign-off."*

**Show the approval modal if one is queued.**

---

### Step 4 — Financial Guardian (1 minute)

> *Navigate to the Financial page.*

**Say:** "Now let's look at finances."

**Point out:**
- 🔴 **Overdue electricity bill** (highlighted in red)
- 🟠 **Netflix due tomorrow** (highlighted in orange)

**Say:** *"ALTOS doesn't pay bills automatically — that would be reckless. Instead, it surfaces the urgency, lets you review, and requires your confirmation. The 3-level approval system is core to ALTOS's design."*

**Click "Pay" → show the confirmation modal**

---

### Step 5 — Calendar & Scheduling (1 minute)

> *Navigate to Calendar page.*

**Say:** "Monday morning, 10 AM — there's a problem."

**Point out the conflict badge** — two events overlap.

**Say:** *"The Calendar Agent detected a scheduling conflict. It's already suggested two available time slots for rescheduling. You pick the one that works."*

---

### Step 6 — Approval System Deep Dive (1 minute)

> *Navigate to the Approvals page or trigger a command that creates one.*

**Type:**
```
Draft a reply to my boss's email and prepare to send it
```

**Say:** "Watch this. ALTOS drafts the reply autonomously (Level 1). But before sending, it surfaces a Level 3 approval request — because sending email on your behalf is high-risk."

**Show the approval modal:**
- Action description
- Preview of what will be sent
- Approve / Reject buttons

**Key talking point:** *"This is the trust layer. ALTOS is powerful because of what it CAN do — but responsible because of what it WON'T do without asking."*

---

### Step 7 — The Closing Wow (30 seconds)

> *Return to the dashboard. Zoom out.*

**Say:** "In 8 minutes, ALTOS has:
- Triaged 20 emails and drafted 2 replies
- Caught an overdue electricity bill
- Flagged a calendar conflict with solutions
- Prioritized your task list
- Found your dentist appointment

That's what a full personal staff does. ALTOS does it in seconds, for everyone."

---

## 💬 Key Talking Points Per Feature

| Feature | Talking Point |
|---------|--------------|
| Multi-agent system | "8 specialists working simultaneously, not one AI trying to do everything" |
| Gemini 4-Hydrogen | "We use the latest Gemini model for natural language understanding and generation" |
| Approval system | "ALTOS is powerful AND safe — 3 levels of control prevent unintended actions" |
| Real-time WebSocket | "You watch your agents work in real-time — full transparency" |
| Demo mode | "Works without any real credentials — safe to demo anywhere" |
| Architecture | "FastAPI + React + SQLite — deployable in minutes on any machine" |

---

## 🎓 Judge Q&A Preparation

---

**Q: How does it handle real email/calendar accounts?**

> "The current MVP uses a demo data layer. Phase 2 integrates Gmail OAuth and Google Calendar API — the agent interfaces are already designed for it. The agent layer is fully decoupled from the data source."

---

**Q: What prevents it from taking harmful actions autonomously?**

> "The 3-level approval system is non-negotiable. Level 1 (read/analyze) is automatic. Level 2 (create/modify) shows you what it will do and waits. Level 3 (send, pay, delete) always requires explicit approval. The classification is done by the Executive Agent with Gemini, and we err on the side of caution."

---

**Q: How do agents share context between each other?**

> "All agents read from the same SQLite database, scoped by user. The Executive Agent passes relevant context in each AgentTask payload. After execution, results are logged to the agent_executions table, which future agents can reference."

---

**Q: Could this scale beyond SQLite?**

> "Yes — SQLAlchemy makes swapping to PostgreSQL a one-line change. The agent architecture is stateless, so horizontal scaling via multiple worker processes is straightforward."

---

**Q: What's the business model?**

> "Freemium SaaS — free tier with limited commands per day, Pro tier (~$12/month) with unlimited agents, premium tier with family accounts and enterprise integrations. The pain point is universal, the market is everyone."

---

**Q: Why 8 agents instead of one large model?**

> "Specialization beats generalization. Each agent has a focused system prompt, domain-specific database queries, and tailored output format. It's faster, more accurate per domain, and easier to debug and improve independently."

---

## 🏁 Closing Statement (30 seconds)

> *Confident, slow, make it land.*

---

**"Personal chiefs of staff have existed for centuries — but only for the top 1%.**

**ALTOS makes that model available to everyone, powered by Gemini AI.**

**We're not building another chatbot. We're building a personal operations team.**

**One AI. Eight experts. Your entire life — managed."**

---

## ✅ Demo Checklist

Before going on stage:

- [ ] Backend running: `http://localhost:8000/docs` returns Swagger UI
- [ ] Frontend running: `http://localhost:5173` loads the login page
- [ ] Demo login works: `demo@altos.ai / demo1234`
- [ ] Dashboard briefing loads with real data
- [ ] Command "What do I need to handle today?" produces live timeline
- [ ] Email page shows categorized emails with draft replies
- [ ] Financial page shows red overdue bill
- [ ] Calendar page shows conflict badge
- [ ] Approval modal opens and closes correctly
- [ ] Browser in full-screen mode, dev tools closed
- [ ] Font size bumped up for visibility (Ctrl + in browser)
