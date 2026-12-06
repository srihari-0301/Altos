"""Email Agent - Analyzes inbox, categorizes, drafts replies."""
from typing import Any, Dict, List
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult
import models


class EmailAgent(BaseAgent):
    name = "email"
    description = "Analyzes inbox, categorizes emails, detects urgent messages, drafts replies"
    capabilities = ["categorization", "urgency_detection", "reply_drafting", "unanswered_detection"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        user_id = context.get("user_id")
        emails = db.query(models.Email).filter(models.Email.user_id == user_id).all()

        urgent = [e for e in emails if e.is_urgent]
        unanswered = [e for e in emails if not e.has_reply and not e.is_read and e.category != "spam"]
        spam = [e for e in emails if e.category == "spam"]
        normal = [e for e in emails if e.category == "normal"]

        email_data = {
            "total": len(emails),
            "urgent_count": len(urgent),
            "unanswered_count": len(unanswered),
            "spam_count": len(spam),
            "normal_count": len(normal),
            "urgent_emails": [
                {
                    "id": e.id,
                    "sender": e.sender,
                    "subject": e.subject,
                    "preview": e.body[:100],
                    "received_at": e.received_at.isoformat() if e.received_at else None,
                }
                for e in urgent[:5]
            ],
            "unanswered": [
                {"id": e.id, "sender": e.sender, "subject": e.subject}
                for e in unanswered[:5]
            ],
        }

        summary = (
            f"Found {len(emails)} emails: {len(urgent)} urgent, "
            f"{len(unanswered)} unanswered, {len(spam)} spam filtered."
        )

        actions = []
        if urgent:
            top = urgent[0]
            if not top.reply_draft:
                top.reply_draft = (
                    f"Hi {top.sender.split('@')[0].title()},\n\n"
                    f"Thank you for flagging '{top.subject}'. I am prioritizing this today and will follow up with the requested update.\n\n"
                    f"Best,\nAlex"
                )
            actions.append({
                "type": "send_email_reply",
                "description": f"Send drafted reply to {top.sender} regarding '{top.subject}'",
                "email_id": top.id,
                "recipient": top.sender,
                "subject": f"Re: {top.subject}",
                "information_used": f"Email #{top.id} from {top.sender}",
                "expected_result": "Reply draft will be marked authorized for sending (simulated in Demo Mode).",
                "requires_approval": True,
                "approval_level": 2,
            })

        return AgentResult(
            agent=self.name,
            success=True,
            summary=summary,
            data=email_data,
            actions=actions,
            requires_approval=len(urgent) > 0,
            approval_level=2 if urgent else 1,
            demo=self.demo_mode,
        )

    async def draft_reply(self, email_id: int, db: Session, user_id: int) -> str:
        email = db.query(models.Email).filter(
            models.Email.id == email_id,
            models.Email.user_id == user_id
        ).first()
        if not email:
            return "Email not found."

        fallback = (
            f"Dear {email.sender.split('@')[0].title()},\n\n"
            f"Thank you for your email regarding '{email.subject}'. "
            f"I've reviewed your message and will get back to you with a detailed response shortly. "
            f"I appreciate your patience.\n\n"
            f"Best regards,\nAlex"
        )

        prompt = f"""Draft a professional reply to this email:
From: {email.sender}
Subject: {email.subject}
Body: {email.body[:500]}

Write a concise, professional reply in 3-4 sentences. Sign as 'Alex'."""

        draft = await self.call_gemini(prompt, fallback)
        email.reply_draft = draft
        db.commit()
        return draft
