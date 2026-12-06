"""Calendar Agent - Schedule management, conflict detection."""
from typing import Any, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models


class CalendarAgent(BaseAgent):
    name = "calendar"
    description = "Manages calendar events, detects scheduling conflicts, suggests optimal slots"
    capabilities = ["conflict_detection", "schedule_optimization", "event_management", "availability"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        now = datetime.utcnow()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        today_end = today_start + timedelta(days=1)
        week_end = today_start + timedelta(days=7)

        all_events = db.query(models.CalendarEvent).filter(
            models.CalendarEvent.user_id == user_id
        ).all()

        todays_events = [e for e in all_events if today_start <= e.start_time < today_end]
        week_events = [e for e in all_events if today_start <= e.start_time < week_end]
        conflicts = [e for e in all_events if e.has_conflict]

        # Detect conflicts by checking overlapping times
        detected_conflicts = []
        for i, e1 in enumerate(todays_events):
            for e2 in todays_events[i+1:]:
                if e1.start_time < e2.end_time and e1.end_time > e2.start_time:
                    detected_conflicts.append({
                        "event1": e1.title,
                        "event2": e2.title,
                        "overlap_start": max(e1.start_time, e2.start_time).strftime("%H:%M"),
                        "overlap_end": min(e1.end_time, e2.end_time).strftime("%H:%M"),
                    })

        calendar_data = {
            "total_events": len(all_events),
            "todays_events": [
                {
                    "id": e.id,
                    "title": e.title,
                    "start_time": e.start_time.isoformat(),
                    "end_time": e.end_time.isoformat(),
                    "location": e.location,
                    "has_conflict": e.has_conflict,
                }
                for e in sorted(todays_events, key=lambda x: x.start_time)
            ],
            "this_week_count": len(week_events),
            "conflicts": detected_conflicts,
            "conflict_count": len(detected_conflicts),
        }

        summary = (
            f"Today: {len(todays_events)} events scheduled. "
            f"{len(detected_conflicts)} scheduling conflicts detected. "
            f"{len(week_events)} events this week."
        )

        actions = []
        if detected_conflicts:
            actions.append({
                "type": "resolve_conflict",
                "description": f"Resolve {len(detected_conflicts)} scheduling conflict(s)",
                "conflicts": detected_conflicts,
                "requires_approval": True,
                "approval_level": 2,
            })

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=calendar_data,
            actions=actions,
            requires_approval=len(detected_conflicts) > 0,
            approval_level=2 if detected_conflicts else 1,
            demo=self.demo_mode,
        )
