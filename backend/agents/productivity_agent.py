"""Productivity Agent - Task management, prioritization, action plans."""
from typing import Any, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models


class ProductivityAgent(BaseAgent):
    name = "productivity"
    description = "Manages tasks, prioritizes by deadline/importance, generates daily action plans"
    capabilities = ["task_management", "prioritization", "action_planning", "productivity_insights"]

    PRIORITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3}

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        now = datetime.utcnow()

        tasks = db.query(models.Task).filter(models.Task.user_id == user_id).all()

        overdue = [t for t in tasks if t.due_date and t.due_date < now and t.status not in ("completed",)]
        due_today = [t for t in tasks if t.due_date and now <= t.due_date <= now + timedelta(days=1)
                     and t.status not in ("completed",)]
        in_progress = [t for t in tasks if t.status == "in_progress"]
        pending = [t for t in tasks if t.status == "pending"]
        completed = [t for t in tasks if t.status == "completed"]

        # Prioritized list
        active_tasks = overdue + due_today + in_progress + pending
        active_tasks.sort(key=lambda t: (
            self.PRIORITY_ORDER.get(t.priority, 99),
            t.due_date or datetime(9999, 1, 1)
        ))

        productivity_data = {
            "total_tasks": len(tasks),
            "overdue_count": len(overdue),
            "due_today_count": len(due_today),
            "in_progress_count": len(in_progress),
            "completed_count": len(completed),
            "completion_rate": round(len(completed) / max(len(tasks), 1) * 100, 1),
            "priority_tasks": [
                {
                    "id": t.id,
                    "title": t.title,
                    "description": t.description,
                    "status": t.status,
                    "priority": t.priority,
                    "due_date": t.due_date.isoformat() if t.due_date else None,
                    "is_overdue": t.due_date and t.due_date < now and t.status != "completed",
                    "assigned_agent": t.assigned_agent,
                }
                for t in active_tasks[:10]
            ],
            "action_plan": self._generate_action_plan(overdue, due_today, in_progress),
        }

        summary = (
            f"{len(tasks)} tasks total: {len(overdue)} overdue, {len(due_today)} due today, "
            f"{len(in_progress)} in progress. Completion rate: {productivity_data['completion_rate']}%."
        )

        actions = []
        if overdue:
            actions.append({
                "type": "overdue_tasks",
                "description": f"{len(overdue)} overdue task(s) need immediate attention",
                "tasks": [{"id": t.id, "title": t.title} for t in overdue],
            })

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=productivity_data,
            actions=actions,
            demo=self.demo_mode,
        )

    def _generate_action_plan(self, overdue: list, due_today: list, in_progress: list) -> List[str]:
        plan = []
        for t in overdue:
            plan.append(f"⚠️ OVERDUE: {t.title} — resolve immediately")
        for t in due_today:
            plan.append(f"📅 DUE TODAY: {t.title}")
        for t in in_progress[:3]:
            plan.append(f"🔄 IN PROGRESS: {t.title}")
        if not plan:
            plan.append("✅ No urgent tasks — great job staying on top of things!")
        return plan
