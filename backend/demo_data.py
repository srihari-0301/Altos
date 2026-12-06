import json
from typing import Optional, List, Dict, Any
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
import models
from auth import get_password_hash


def seed_demo_data(db: Session):
    """Seed the database with realistic demo data."""
    # Check if demo user already exists
    existing = db.query(models.User).filter(models.User.email == "demo@altos.ai").first()
    if existing:
        _ensure_extended_demo_data(existing, db)
        return existing

    # Create demo user
    user = models.User(
        email="demo@altos.ai",
        hashed_password=get_password_hash("demo1234"),
        full_name="Alex Chen",
        is_active=True,
    )
    db.add(user)
    db.flush()

    # Create preferences
    prefs = models.UserPreferences(
        user_id=user.id,
        preferences={
            "theme": "dark",
            "notifications": True,
            "timezone": "America/New_York",
        },
        ai_memory={
            "user_name": "Alex",
            "work_style": "prefers concise summaries",
            "priorities": ["family", "career", "health"],
        },
    )
    db.add(prefs)

    now = datetime.utcnow()

    # --- 20 Realistic Emails ---
    emails_data = [
        {
            "sender": "ceo@techcorp.com",
            "subject": "URGENT: Board presentation moved to tomorrow 9AM",
            "body": "Alex, the board meeting has been rescheduled to tomorrow morning. Please have the Q3 slides ready. This is critical.",
            "category": "urgent",
            "is_urgent": True,
            "received_at": now - timedelta(hours=1),
        },
        {
            "sender": "hr@techcorp.com",
            "subject": "ACTION REQUIRED: Benefits enrollment closes Friday",
            "body": "Dear Alex, your annual benefits enrollment window closes this Friday. Please log into the HR portal to make your selections.",
            "category": "urgent",
            "is_urgent": True,
            "received_at": now - timedelta(hours=3),
        },
        {
            "sender": "it-security@techcorp.com",
            "subject": "URGENT: Suspicious login attempt on your account",
            "body": "We detected an unauthorized login attempt from IP 192.168.1.100. Please change your password immediately.",
            "category": "urgent",
            "is_urgent": True,
            "received_at": now - timedelta(hours=2),
        },
        {
            "sender": "sarah.johnson@client.com",
            "subject": "Re: Project Proposal - Need response ASAP",
            "body": "Hi Alex, I haven't heard back from you regarding the proposal. We need a decision by EOD today to move forward with the contract.",
            "category": "urgent",
            "is_urgent": True,
            "received_at": now - timedelta(hours=4),
        },
        {
            "sender": "mom@gmail.com",
            "subject": "Thanksgiving dinner - are you coming?",
            "body": "Hi sweetie, just checking if you're coming home for Thanksgiving this year. Grandma is asking about you. Let me know!",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=1),
        },
        {
            "sender": "notifications@linkedin.com",
            "subject": "You have 5 new connection requests",
            "body": "John Smith and 4 others want to connect with you on LinkedIn.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=6),
        },
        {
            "sender": "team@notion.so",
            "subject": "Your weekly digest from Notion",
            "body": "Here's what happened in your workspace this week: 12 pages updated, 3 databases modified.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=8),
        },
        {
            "sender": "billing@aws.amazon.com",
            "subject": "Your AWS bill for October is ready",
            "body": "Your AWS bill for October 2024 is $847.32. Log in to view the detailed breakdown.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=2),
        },
        {
            "sender": "noreply@github.com",
            "subject": "Pull request #142: Feature branch merged",
            "body": "PR #142 'Add user authentication' has been merged into main by @devteam.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=5),
        },
        {
            "sender": "support@stripe.com",
            "subject": "Payment received: $2,400.00",
            "body": "A payment of $2,400.00 has been received and will be deposited to your account within 2 business days.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=1, hours=2),
        },
        {
            "sender": "alerts@bank.com",
            "subject": "Large transaction alert: $1,500 charge",
            "body": "A charge of $1,500.00 was made at Apple Store on your credit card ending in 4242.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=12),
        },
        {
            "sender": "newsletter@techcrunch.com",
            "subject": "AI takes over Silicon Valley: What it means for you",
            "body": "This week in tech: OpenAI releases GPT-5, Google announces Gemini Ultra 2, and startups raise record funding...",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=1),
        },
        {
            "sender": "no-reply@amazon.com",
            "subject": "Your order has shipped! Tracking: 1Z999AA10123456784",
            "body": "Great news! Your order of 'Mechanical Keyboard Pro' has shipped and will arrive by Thursday.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=10),
        },
        {
            "sender": "promo@bestbuy.com",
            "subject": "BLACK FRIDAY DEALS START NOW!! 70% OFF EVERYTHING",
            "body": "Don't miss out! Incredible deals on TVs, laptops, phones. SHOP NOW before it's too late!!!",
            "category": "spam",
            "is_urgent": False,
            "received_at": now - timedelta(hours=2),
        },
        {
            "sender": "lottery@winner-notification.com",
            "subject": "Congratulations! You've won $1,000,000!",
            "body": "Dear Lucky Winner, you have been selected to receive $1,000,000. Click here to claim your prize NOW!",
            "category": "spam",
            "is_urgent": False,
            "received_at": now - timedelta(hours=5),
        },
        {
            "sender": "deals@discount-pharma.net",
            "subject": "Special offer on prescription medications - no prescription needed!",
            "body": "Save 90% on all medications. No prescription required. Ships worldwide. Order now!",
            "category": "spam",
            "is_urgent": False,
            "received_at": now - timedelta(days=1),
        },
        {
            "sender": "mike.chen@techcorp.com",
            "subject": "Team lunch tomorrow - Sushi Palace 12:30pm",
            "body": "Hey Alex, the team is heading to Sushi Palace tomorrow at 12:30. Can you make it?",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(hours=7),
        },
        {
            "sender": "calendar@google.com",
            "subject": "Reminder: Quarterly review in 2 hours",
            "body": "This is a reminder that your Quarterly Business Review starts in 2 hours at 2:00 PM.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(minutes=30),
        },
        {
            "sender": "recruiter@topcompany.com",
            "subject": "Exciting opportunity - Senior Engineering Role",
            "body": "Hi Alex, I came across your profile and think you'd be a great fit for a Senior Engineering role at our company. Interested?",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=2),
        },
        {
            "sender": "invoices@contractor.com",
            "subject": "Invoice #INV-2024-089 - Due in 7 days",
            "body": "Please find attached Invoice #INV-2024-089 for $3,200 for web development services. Payment due by November 30th.",
            "category": "normal",
            "is_urgent": False,
            "received_at": now - timedelta(days=1),
        },
    ]

    for e in emails_data:
        email = models.Email(user_id=user.id, **e)
        db.add(email)

    # --- 5 Calendar Events (1 conflict) ---
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    events_data = [
        {
            "title": "Team Standup",
            "description": "Daily morning standup with engineering team",
            "start_time": today + timedelta(hours=9),
            "end_time": today + timedelta(hours=9, minutes=30),
            "location": "Zoom",
            "has_conflict": False,
        },
        {
            "title": "Client Demo: TechCorp Q4 Review",
            "description": "Quarterly business review with TechCorp stakeholders",
            "start_time": today + timedelta(hours=14),
            "end_time": today + timedelta(hours=15, minutes=30),
            "location": "Conference Room A",
            "has_conflict": True,
        },
        {
            "title": "1:1 with Manager",
            "description": "Weekly check-in with Sarah about project progress",
            "start_time": today + timedelta(hours=14, minutes=30),
            "end_time": today + timedelta(hours=15),
            "location": "Manager's Office",
            "has_conflict": True,  # conflicts with the demo above
        },
        {
            "title": "Gym Session",
            "description": "Weekly workout",
            "start_time": today + timedelta(hours=18),
            "end_time": today + timedelta(hours=19),
            "location": "FitLife Gym",
            "has_conflict": False,
        },
        {
            "title": "Project Deadline: Mobile App v2",
            "description": "Final submission deadline for mobile app redesign",
            "start_time": today + timedelta(days=2, hours=17),
            "end_time": today + timedelta(days=2, hours=18),
            "location": "Remote",
            "has_conflict": False,
        },
    ]

    for ev in events_data:
        event = models.CalendarEvent(user_id=user.id, **ev)
        db.add(event)

    # --- 3 Bills (1 due tomorrow) ---
    bills_data = [
        {
            "name": "Electricity Bill",
            "amount": 142.50,
            "due_date": now + timedelta(days=1),
            "is_paid": False,
            "category": "utilities",
            "reminder_sent": False,
        },
        {
            "name": "Internet Service",
            "amount": 79.99,
            "due_date": now + timedelta(days=5),
            "is_paid": False,
            "category": "utilities",
            "reminder_sent": False,
        },
        {
            "name": "Netflix Subscription",
            "amount": 15.99,
            "due_date": now + timedelta(days=12),
            "is_paid": False,
            "category": "entertainment",
            "reminder_sent": False,
        },
    ]

    for b in bills_data:
        bill = models.Bill(user_id=user.id, **b)
        db.add(bill)

    # --- 3 Tasks (2 overdue) ---
    tasks_data = [
        {
            "title": "Submit Q3 performance review",
            "description": "Complete self-assessment and peer reviews in HR portal",
            "status": "overdue",
            "priority": "high",
            "due_date": now - timedelta(days=3),
            "assigned_agent": "productivity",
        },
        {
            "title": "Review and sign contractor agreement",
            "description": "Legal review of contractor agreement from invoice #INV-2024-089",
            "status": "overdue",
            "priority": "critical",
            "due_date": now - timedelta(days=1),
            "assigned_agent": "productivity",
        },
        {
            "title": "Prepare board presentation slides",
            "description": "Create Q4 strategy deck for tomorrow's board meeting",
            "status": "in_progress",
            "priority": "critical",
            "due_date": now + timedelta(hours=18),
            "assigned_agent": "productivity",
        },
    ]

    for t in tasks_data:
        task = models.Task(user_id=user.id, **t)
        db.add(task)

    # --- 1 Refund Request ---
    refund = models.RefundRequest(
        user_id=user.id,
        item_name="Dell XPS 15 Laptop",
        amount=1899.99,
        requested_date=now - timedelta(days=10),
        deadline=now + timedelta(days=20),
        status="pending",
        notes="Defective screen - flickering issues reported. RMA ticket #RMA-78234 submitted.",
    )
    db.add(refund)

    # --- 1 Appointment next week ---
    appointment = models.Appointment(
        user_id=user.id,
        title="Annual Physical Exam",
        provider="Dr. Emily Rodriguez - City Medical Center",
        scheduled_at=now + timedelta(days=7, hours=10),
        location="City Medical Center, 123 Health Ave, Suite 400",
        status="confirmed",
        confirmation="CONF-2024-7823",
    )
    db.add(appointment)

    # --- Initial notification ---
    notif = models.Notification(
        user_id=user.id,
        title="Welcome to ALTOS!",
        message="Your AI Chief of Staff is ready. Try asking: 'What do I need to handle today?'",
        type="info",
        is_read=False,
    )
    db.add(notif)

    db.commit()
    db.refresh(user)
    _ensure_extended_demo_data(user, db)
    return user


def _ensure_extended_demo_data(user: models.User, db: Session):
    """Ensure Expenses, Documents, Integrations, 2nd Refund, and 2nd Appointment exist for demo user."""
    now = datetime.utcnow()

    if db.query(models.RefundRequest).filter(models.RefundRequest.user_id == user.id).count() < 2:
        db.add(models.RefundRequest(
            user_id=user.id,
            item_name="Cancelled Domestic Flight Ticket #DL-4920",
            amount=342.00,
            requested_date=now - timedelta(days=6),
            deadline=now + timedelta(days=8),
            status="pending",
            notes="Airline confirmed cancellation eligibility; awaiting credit to Visa ending 4242.",
        ))

    if db.query(models.Appointment).filter(models.Appointment.user_id == user.id).count() < 2:
        db.add(models.Appointment(
            user_id=user.id,
            title="Dentist Routine Cleaning",
            provider="Dr. Marcus Lee - Bay Dental Studio",
            scheduled_at=now + timedelta(days=1, hours=15),
            location="450 Sutter St, Suite 800",
            status="scheduled",
            confirmation="DENT-2026-109",
        ))

    if db.query(models.Expense).filter(models.Expense.user_id == user.id).count() == 0:
        expenses = [
            models.Expense(user_id=user.id, title="Whole Foods Market", amount=86.40, category="groceries", expense_date=now - timedelta(days=2), notes="Weekly groceries"),
            models.Expense(user_id=user.id, title="Uber Ride - Airport", amount=42.50, category="transport", expense_date=now - timedelta(days=4), notes="Client travel"),
            models.Expense(user_id=user.id, title="Cloud Hosting - AWS", amount=29.00, category="software", expense_date=now - timedelta(days=5), notes="Personal dev server"),
        ]
        db.add_all(expenses)

    if db.query(models.Document).filter(models.Document.user_id == user.id).count() == 0:
        db.add(models.Document(
            user_id=user.id,
            filename="health_reimbursement_form.txt",
            file_type="text/plain",
            content_text="Health Insurance Reimbursement Claim\nPatient: Alex Chen\nDate: 2026-11-20\nAmount: $145.00\nProvider: City Medical Center",
            extracted_data={"full_name": "Alex Chen", "date": "2026-11-20", "amount": "145.00", "summary": "Clinic visit reimbursement claim."},
            missing_fields=["email", "signature"],
            suggested_values={"email": "demo@altos.ai", "signature": "Alex Chen (Pending Authorization)"},
            status="pending_review",
        ))

    if db.query(models.Integration).filter(models.Integration.user_id == user.id).count() == 0:
        for provider, scopes in [
            ("gmail", ["gmail.readonly", "gmail.compose"]),
            ("google_calendar", ["calendar.readonly", "calendar.events"]),
            ("google_drive", ["drive.readonly", "drive.file"]),
        ]:
            db.add(models.Integration(
                user_id=user.id,
                provider=provider,
                status="demo",
                account_email="demo@altos.ai",
                scopes=scopes,
                last_synced_at=now,
            ))

    db.commit()
