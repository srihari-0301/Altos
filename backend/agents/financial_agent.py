"""Financial Agent - Bills, payments, refunds tracking."""
from typing import Any, Dict, List
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models

DISCLAIMER = "DISCLAIMER: This is not financial advice. ALTOS provides information only."


class FinancialAgent(BaseAgent):
    name = "financial"
    description = "Tracks bills, identifies due payments, manages refunds, expense categorization"
    capabilities = ["bill_tracking", "payment_reminders", "refund_tracking", "expense_categorization"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        now = datetime.utcnow()
        week_ahead = now + timedelta(days=7)

        bills = db.query(models.Bill).filter(models.Bill.user_id == user_id).all()
        refunds = db.query(models.RefundRequest).filter(models.RefundRequest.user_id == user_id).all()

        due_soon = [b for b in bills if not b.is_paid and b.due_date <= week_ahead]
        overdue = [b for b in bills if not b.is_paid and b.due_date < now]
        due_tomorrow = [b for b in bills if not b.is_paid and
                        now <= b.due_date <= now + timedelta(days=1, hours=12)]

        total_due = sum(b.amount for b in due_soon)
        pending_refunds = [r for r in refunds if r.status == "pending"]
        refund_total = sum(r.amount for r in pending_refunds)

        financial_data = {
            "bills": [
                {
                    "id": b.id,
                    "name": b.name,
                    "amount": b.amount,
                    "due_date": b.due_date.isoformat(),
                    "is_paid": b.is_paid,
                    "category": b.category,
                    "urgency": "overdue" if b.due_date < now and not b.is_paid
                               else ("tomorrow" if b in due_tomorrow else "upcoming"),
                }
                for b in sorted(bills, key=lambda x: x.due_date)
            ],
            "due_soon_count": len(due_soon),
            "overdue_count": len(overdue),
            "total_amount_due": round(total_due, 2),
            "pending_refunds_count": len(pending_refunds),
            "pending_refund_total": round(refund_total, 2),
            "disclaimer": DISCLAIMER,
        }

        summary = (
            f"{len(due_soon)} bills due within 7 days (total: ₹{total_due:,.2f}). "
            f"{len(overdue)} overdue. "
            f"{len(pending_refunds)} pending refunds totaling ₹{refund_total:,.2f}. "
            f"{DISCLAIMER}"
        )

        actions = []
        if due_tomorrow:
            actions.append({
                "type": "payment_reminder",
                "description": f"Bill due TOMORROW: {due_tomorrow[0].name} - ₹{due_tomorrow[0].amount:,.2f}",
                "bills": [{"name": b.name, "amount": b.amount} for b in due_tomorrow],
                "requires_approval": True,
                "approval_level": 3,
            })

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=financial_data,
            actions=actions,
            requires_approval=len(due_tomorrow) > 0,
            approval_level=3,
            demo=self.demo_mode,
        )
