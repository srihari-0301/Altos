"""Executive Agent - Orchestrates all other agents."""
import json
from typing import Any, Dict, List
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
from schemas import AgentTask


DEMO_PLAN = [
    {"agent": "email", "task": "Analyze inbox for urgent messages and unanswered emails", "priority": 1, "context": {}},
    {"agent": "calendar", "task": "Check today's schedule and detect conflicts", "priority": 2, "context": {}},
    {"agent": "financial", "task": "Review bills due soon and pending refunds", "priority": 2, "context": {}},
    {"agent": "productivity", "task": "Review tasks and generate priority action plan", "priority": 1, "context": {}},
    {"agent": "appointment", "task": "Check upcoming appointments", "priority": 3, "context": {}},
]


class ExecutiveAgent(BaseAgent):
    name = "executive"
    description = "AI Chief of Staff — understands natural language commands, plans strategy, delegates to specialists"
    capabilities = [
        "natural_language_understanding",
        "task_planning",
        "agent_delegation",
        "executive_summary",
    ]

    def _plan_deterministic(self, command: str) -> List[Dict[str, Any]]:
        """Deterministic rule-based intent recognition for Demo Mode / fallback."""
        lower = command.lower()
        plan: List[Dict[str, Any]] = []

        broad = any(k in lower for k in ["day", "tomorrow", "organize", "everything", "briefing", "prepare"])

        if broad or any(k in lower for k in ["email", "inbox", "message", "reply", "replies", "urgent"]):
            plan.append({"agent": "email", "task": "Analyze inbox for urgent messages, unanswered emails, and draft replies", "priority": 1, "context": {}})
        if broad or any(k in lower for k in ["calendar", "schedule", "meeting", "event", "conflict"]):
            plan.append({"agent": "calendar", "task": "Review upcoming schedule and detect conflicts", "priority": 2, "context": {}})
        if broad or any(k in lower for k in ["bill", "finance", "financial", "expense", "money", "pay"]):
            plan.append({"agent": "financial", "task": "Review upcoming bills, overdue items, and expenses", "priority": 2, "context": {}})
        if broad or any(k in lower for k in ["task", "todo", "productivity", "priority", "prioritize"]):
            plan.append({"agent": "productivity", "task": "Prioritize tasks and identify overdue items", "priority": 1, "context": {}})
        if broad or any(k in lower for k in ["appointment", "doctor", "dentist"]):
            plan.append({"agent": "appointment", "task": "Check upcoming appointments and confirmations", "priority": 3, "context": {}})
        if "refund" in lower or broad:
            plan.append({"agent": "refund", "task": "Track pending refund requests and deadlines", "priority": 3, "context": {}})
        if any(k in lower for k in ["document", "form", "pdf", "file"]):
            plan.append({"agent": "document", "task": "Inspect pending documents and extract form fields", "priority": 2, "context": {}})

        if not plan:
            return DEMO_PLAN
        return plan

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        deterministic_plan = self._plan_deterministic(task)
        fallback_plan_text = json.dumps(deterministic_plan)

        gemini_prompt = f"""You are ALTOS Executive AI. Analyze this command and create an execution plan.
Command: "{task}"
Respond ONLY with valid JSON array of agent tasks:
[{{"agent": "email|calendar|financial|productivity|appointment|refund|document", "task": "specific task description", "priority": 1-3, "context": {{}}}}]
Available agents: email, calendar, financial, productivity, appointment, refund, document"""

        plan_text = await self.call_gemini(gemini_prompt, fallback_plan_text)

        try:
            plan_data = json.loads(plan_text)
            agent_tasks = [AgentTask(**t) for t in plan_data]
        except Exception:
            agent_tasks = [AgentTask(**t) for t in deterministic_plan]

        return AgentResult(
            agent=self.name,
            success=True,
            summary=f"Analyzed command: '{task}'. Planned {len(agent_tasks)} agent tasks.",
            data={"plan": [t.model_dump() for t in agent_tasks], "command": task},
            demo=self.demo_mode,
        )

    async def generate_summary(self, results: List[Dict[str, Any]], command: str) -> str:
        highlights = [
            f"[{r.get('agent', 'agent').upper()}] {r.get('summary', '')}"
            for r in results if r.get("summary")
        ]
        fallback = (
            f"ALTOS completed '{command}' across {len(results)} specialized agent(s). "
            + " ".join(highlights[:4])
        )
        prompt = f"""You are ALTOS AI Chief of Staff. Write a brief executive summary (2-3 sentences) for:
Command: "{command}"
Agent results: {json.dumps(results)[:1000]}
Be direct and actionable."""
        return await self.call_gemini(prompt, fallback)
