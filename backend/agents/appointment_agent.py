"""Appointment Agent - Manages appointments and scheduling."""
from typing import Any, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models


class AppointmentAgent(BaseAgent):
    name = "appointment"
    description = "Manages appointments, finds available time slots, generates confirmations"
    capabilities = ["appointment_tracking", "slot_finding", "confirmation_generation"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        now = datetime.utcnow()
        week_ahead = now + timedelta(days=7)

        appointments = db.query(models.Appointment).filter(
            models.Appointment.user_id == user_id
        ).all()

        upcoming = [a for a in appointments if a.scheduled_at > now]
        this_week = [a for a in upcoming if a.scheduled_at <= week_ahead]
        confirmed = [a for a in upcoming if a.status == "confirmed"]

        appointment_data = {
            "total": len(appointments),
            "upcoming_count": len(upcoming),
            "this_week_count": len(this_week),
            "confirmed_count": len(confirmed),
            "appointments": [
                {
                    "id": a.id,
                    "title": a.title,
                    "provider": a.provider,
                    "scheduled_at": a.scheduled_at.isoformat(),
                    "location": a.location,
                    "status": a.status,
                    "confirmation": a.confirmation,
                    "days_until": (a.scheduled_at - now).days,
                }
                for a in sorted(upcoming, key=lambda x: x.scheduled_at)[:10]
            ],
        }

        summary = (
            f"{len(upcoming)} upcoming appointment(s). "
            f"{len(this_week)} this week. "
            f"{len(confirmed)} confirmed."
        )

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=appointment_data,
            demo=self.demo_mode,
        )
