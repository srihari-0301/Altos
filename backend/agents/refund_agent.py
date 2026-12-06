"""Refund Agent - Tracks and follows up on refund requests."""
from typing import Any, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models


class RefundAgent(BaseAgent):
    name = "refund"
    description = "Tracks refund requests, generates follow-up messages, monitors deadlines"
    capabilities = ["refund_tracking", "follow_up_generation", "deadline_monitoring"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        now = datetime.utcnow()

        refunds = db.query(models.RefundRequest).filter(
            models.RefundRequest.user_id == user_id
        ).all()

        pending = [r for r in refunds if r.status == "pending"]
        approaching_deadline = [
            r for r in pending
            if r.deadline and r.deadline <= now + timedelta(days=7)
        ]

        total_pending = sum(r.amount for r in pending)

        refund_data = {
            "total_refunds": len(refunds),
            "pending_count": len(pending),
            "total_pending_amount": round(total_pending, 2),
            "approaching_deadline": len(approaching_deadline),
            "refunds": [
                {
                    "id": r.id,
                    "item_name": r.item_name,
                    "amount": r.amount,
                    "status": r.status,
                    "requested_date": r.requested_date.isoformat(),
                    "deadline": r.deadline.isoformat() if r.deadline else None,
                    "notes": r.notes,
                    "days_until_deadline": (r.deadline - now).days if r.deadline else None,
                }
                for r in refunds
            ],
        }

        summary = (
            f"{len(pending)} pending refund(s) totaling ₹{total_pending:,.2f}. "
            f"{len(approaching_deadline)} refund(s) have deadlines within 7 days."
        )

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=refund_data,
            demo=self.demo_mode,
        )

    async def generate_followup(self, refund_id: int, db: Session, user_id: int) -> str:
        refund = db.query(models.RefundRequest).filter(
            models.RefundRequest.id == refund_id,
            models.RefundRequest.user_id == user_id
        ).first()
        if not refund:
            return "Refund not found."

        days_ago = (datetime.utcnow() - refund.requested_date).days
        fallback = (
            f"Dear Customer Support Team,\n\n"
            f"I am writing to follow up on my refund request submitted {days_ago} days ago "
            f"for '{refund.item_name}' (Amount: ₹{refund.amount:,.2f}).\n\n"
            f"As my refund is still pending, could you please provide a status update and "
            f"an estimated timeline for resolution? My case notes: {refund.notes}\n\n"
            f"Thank you for your assistance.\n\nBest regards,\nAlex"
        )

        prompt = f"""Draft a follow-up email for a refund request:
Item: {refund.item_name}
Amount: ₹{refund.amount}
Days since request: {days_ago}
Notes: {refund.notes}

Write a polite but firm follow-up email."""

        return await self.call_gemini(prompt, fallback)
