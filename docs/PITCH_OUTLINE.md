# ALTOS Pitch Deck Outline

> 10-slide pitch structure for hackathon presentation  
> Total time: ~8 minutes (slides) + ~5 minutes (live demo)

---

## Slide 1 — Title / Hook

**Title:** ALTOS

**Subtitle:** *One AI. Multiple Experts. Your Entire Life Managed.*

**Visual:** Clean dark background with the ALTOS logo and a subtle orbiting-agents animation

**Opening line:**
> "What if everyone had a personal chief of staff?"

---

## Slide 2 — The Problem

**Title:** The 1% Have Help. Everyone Else Doesn't.

**Left column — What wealthy executives have:**
- 🧑‍💼 Personal Assistant
- 📊 Chief of Staff
- 💰 Financial Advisor
- 📅 Scheduling Coordinator
- 📧 Communications Director

**Right column — What everyone else has:**
- 📱 150+ emails per week
- 💳 12+ subscriptions to track
- 📋 Overlapping deadlines
- 🏦 Bills falling through the cracks
- 😤 Constant cognitive overload

**Key stat:** *"The average knowledge worker loses 2.5 hours/day to administrative overhead."*

---

## Slide 3 — The Solution

**Title:** Introducing ALTOS

**Core concept visual (3-column layout):**

```
You Type        ALTOS Acts          You Decide
   │                │                   │
"What do I     8 AI Agents          Approve /
 need to do    analyze everything   Reject
 today?"       in parallel          critical
                                    actions
```

**Tagline below:** *"The world's first AI-powered Personal Chief of Staff — for everyone."*

---

## Slide 4 — Live Demo

**Title:** See It In Action

> *Transition to live demo at this slide*

**Demo flow (see DEMO_SCRIPT.md for full script):**
1. Log in to dashboard (30s)
2. Type: "What do I need to handle today?" (60s)
3. Watch live agent execution timeline (60s)
4. Walk through email, calendar, finance (90s)
5. Show approval system (60s)

**Key moment:** "Watch 8 agents work simultaneously — in real time."

---

## Slide 5 — Technology

**Title:** Powered by Gemini AI

**Architecture diagram (simplified):**

```
User Command → Executive Agent (Gemini)
                      │
        ┌─────────────┼─────────────┐
      Email        Calendar     Financial
      Agent         Agent        Agent
      (Gemini)    (Gemini)     (Gemini)
        └──── Results ────────────┘
                      │
              Executive Summary
                 (Gemini)
```

**Tech stack bullets:**
- 🤖 **Gemini 4-Hydrogen** — Natural language understanding, task decomposition, content generation
- ⚙️ **FastAPI + Python** — High-performance backend, WebSocket streaming
- ⚛️ **React + TypeScript** — Glass-morphism UI with real-time updates
- 🔗 **google-genai ≥ 3.5.0** — Latest Gemini SDK

---

## Slide 6 — The 8 Agents

**Title:** A Full Team, Not Just a Chatbot

| Agent | Domain | Key Capability |
|-------|--------|----------------|
| 🎯 Executive | Orchestration | Understands you, delegates intelligently |
| 📧 Email | Communications | Triages inbox, drafts perfect replies |
| 📅 Calendar | Scheduling | Detects conflicts, finds free slots |
| 💰 Financial | Money | Never miss a bill or payment deadline |
| 🔄 Refund | Recovery | Chases your money back for you |
| 🏥 Appointment | Logistics | Books, confirms, reminds |
| ✅ Productivity | Tasks | AI-ranked priority list every day |
| 🔔 Notification | Alerts | Smart digests, zero noise |

**Key point:** *"8 specialists are better than 1 generalist. Each agent is an expert."*

---

## Slide 7 — Security & Trust

**Title:** Powerful. And Responsible.

**3-Level Approval System visual:**

```
Level 1          Level 2          Level 3
Autonomous       Review           Full Approval
   ✅              👁️                 🔐

Read emails    Create events    Send emails
Analyze data   Mark bill paid   Financial ops
Draft replies  Cancel appts     Delete data

Acts now       Shows you first  Always asks
```

**Key message:**
> "ALTOS never acts recklessly. The more consequential the action, the more control you have."

---

## Slide 8 — Scalability & Roadmap

**Title:** This Is Just the Beginning

**Phase 1 — Today (Hackathon MVP):**
- ✅ 8-agent orchestration
- ✅ Natural language interface
- ✅ Real-time WebSocket timeline
- ✅ 3-level approval system
- ✅ Executive daily briefing

**Phase 2 — 90 days:**
- 📧 Gmail OAuth (live inbox)
- 📅 Google Calendar sync
- 🏦 Plaid financial integration
- 📱 Mobile app

**Phase 3 — 12 months:**
- 🌐 Integration marketplace (Slack, Notion, Jira)
- 🗣️ Voice command interface
- 👥 Family and team accounts
- 🏢 Enterprise tier

---

## Slide 9 — Market Opportunity

**Title:** Everyone Needs a Chief of Staff

**Market framing:**
- **TAM:** 1.2 billion knowledge workers globally
- **SAM:** 300 million English-speaking professionals
- **SOM:** 10 million early adopters (productivity-focused tech users)

**Business model:**
| Tier | Price | Features |
|------|-------|---------|
| Free | $0/mo | 5 commands/day, 3 agents |
| Pro | $12/mo | Unlimited commands, all 8 agents |
| Family | $20/mo | 4 user accounts |
| Enterprise | Custom | Team features, integrations, SLA |

**Comparable:** Superhuman ($30/mo, email only) → ALTOS does **everything**

---

## Slide 10 — Closing / Call to Action

**Title:** One AI. Eight Experts. Your Entire Life Managed.

**Closing statement:**
> "Personal chiefs of staff have served leaders for centuries. AI finally makes that model available to everyone on Earth. We're not building another chatbot — we're building a personal operations team. ALTOS is live. Let us show you what's possible."

**Visual:** ALTOS logo, large, centered on dark background

**Contact / Try it:**
```
🌐 http://localhost:5173
📧 demo@altos.ai  |  🔑 demo1234
```

**Team info block:**
> Built for the Google Gemini Hackathon 2024

---

## Appendix Slides (If Asked)

### A — Full Architecture Diagram
Refer to `docs/ARCHITECTURE.md` for Mermaid diagram

### B — Agent Detail Cards
Refer to `docs/AGENTS.md` for full agent documentation

### C — Q&A Preparation
Refer to `docs/DEMO_SCRIPT.md` for prepared Q&A answers

### D — API Reference
Available at `http://localhost:8000/docs` (Swagger UI)
