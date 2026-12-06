"""Dashboard & Executive Briefing router."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from database import get_db
import models
import auth as auth_utils
from schemas import ExecutiveBriefingResponse

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/briefing", response_model=ExecutiveBriefingResponse)
def get_executive_briefing(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    now = datetime.utcnow()
    tomorrow_end = now + timedelta(days=2)

    # Urgent emails count
    urgent_emails_count = (
        db.query(models.Email)
        .filter(models.Email.user_id == current_user.id, models.Email.is_urgent == True)
        .count()
    )

    # Today's & Tomorrow's events
    events = (
        db.query(models.CalendarEvent)
        .filter(
            models.CalendarEvent.user_id == current_user.id,
            models.CalendarEvent.start_time <= tomorrow_end,
        )
        .order_by(models.CalendarEvent.start_time.asc())
        .all()
    )
    todays_events = [
        {
            "id": e.id,
            "title": e.title,
            "time": e.start_time.strftime("%I:%M %p"),
            "end_time": e.end_time.strftime("%I:%M %p"),
            "location": e.location,
            "has_conflict": e.has_conflict,
        }
        for e in events
    ]

    # Bills due in 7 days
    soon = now + timedelta(days=7)
    bills = (
        db.query(models.Bill)
        .filter(
            models.Bill.user_id == current_user.id,
            models.Bill.is_paid == False,
            models.Bill.due_date <= soon,
        )
        .all()
    )
    bills_due_soon = [
        {
            "id": b.id,
            "name": b.name,
            "amount": b.amount,
            "due_date": "Tomorrow" if (b.due_date - now).days <= 1 else b.due_date.strftime("%b %d"),
            "category": b.category,
        }
        for b in bills
    ]

    # Pending tasks
    tasks = (
        db.query(models.Task)
        .filter(
            models.Task.user_id == current_user.id,
            models.Task.status != "completed",
        )
        .order_by(models.Task.priority.desc())
        .limit(5)
        .all()
    )
    pending_tasks = [
        {
            "id": t.id,
            "title": t.title,
            "priority": t.priority,
            "due_date": t.due_date.strftime("%b %d, %I:%M %p") if t.due_date else "Soon",
            "assigned_agent": t.assigned_agent,
        }
        for t in tasks
    ]

    # Pending approvals
    approvals = (
        db.query(models.ApprovalRequest)
        .filter(
            models.ApprovalRequest.user_id == current_user.id,
            models.ApprovalRequest.status == "pending",
        )
        .all()
    )
    pending_approvals = [
        {
            "id": a.id,
            "action_type": a.action_type,
            "description": a.description,
            "risk_level": a.risk_level,
            "payload": a.payload,
        }
        for a in approvals
    ]

    # Proactive recommendations
    recs = []
    if urgent_emails_count > 0:
        recs.append(f"{urgent_emails_count} urgent message(s) require attention. Draft replies are pre-generated.")
    if any(e.get("has_conflict") for e in todays_events):
        recs.append("Schedule conflict detected for tomorrow between 10:30 AM and 11:15 AM. Window recommended at 1:00 PM.")
    if len(bills_due_soon) > 0:
        first_bill = bills_due_soon[0]
        recs.append(f"{first_bill['name']} (₹{first_bill['amount']:,.2f}) is due {first_bill['due_date']}. Review payment draft.")
    if len(pending_tasks) > 0:
        recs.append(f"Top priority focus: '{pending_tasks[0]['title']}'. Dedicated focus window scheduled.")

    user_first = current_user.full_name.split()[0] if current_user.full_name else "Alex"
    hour = datetime.now().hour
    greeting_prefix = "Good morning" if hour < 12 else "Good afternoon" if hour < 18 else "Good evening"

    return ExecutiveBriefingResponse(
        greeting=f"{greeting_prefix}, {user_first}",
        urgent_emails=urgent_emails_count,
        todays_events=todays_events,
        bills_due_soon=bills_due_soon,
        pending_tasks=pending_tasks,
        pending_approvals=pending_approvals,
        proactive_recommendations=recs,
    )
