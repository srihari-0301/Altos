from sqlalchemy import (
    Column, Integer, String, Boolean, Float, DateTime, Text, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base
import datetime


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, default="")
    created_at = Column(DateTime, default=func.now())
    is_active = Column(Boolean, default=True)

    preferences = relationship("UserPreferences", back_populates="user", uselist=False)
    tasks = relationship("Task", back_populates="user")
    emails = relationship("Email", back_populates="user")
    calendar_events = relationship("CalendarEvent", back_populates="user")
    bills = relationship("Bill", back_populates="user")
    refund_requests = relationship("RefundRequest", back_populates="user")
    appointments = relationship("Appointment", back_populates="user")
    agent_executions = relationship("AgentExecution", back_populates="user")
    approval_requests = relationship("ApprovalRequest", back_populates="user")
    activity_logs = relationship("ActivityLog", back_populates="user")
    notifications = relationship("Notification", back_populates="user")
    expenses = relationship("Expense", back_populates="user")
    documents = relationship("Document", back_populates="user")
    integrations = relationship("Integration", back_populates="user")


class UserPreferences(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    preferences = Column(JSON, default={})
    ai_memory = Column(JSON, default={})

    user = relationship("User", back_populates="preferences")


class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    status = Column(String, default="pending")  # pending, in_progress, completed, overdue
    priority = Column(String, default="medium")  # low, medium, high, critical
    due_date = Column(DateTime, nullable=True)
    assigned_agent = Column(String, default="productivity")
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="tasks")


class Email(Base):
    __tablename__ = "emails"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    sender = Column(String, nullable=False)
    subject = Column(String, nullable=False)
    body = Column(Text, default="")
    category = Column(String, default="normal")  # urgent, normal, spam
    is_urgent = Column(Boolean, default=False)
    is_read = Column(Boolean, default=False)
    has_reply = Column(Boolean, default=False)
    reply_draft = Column(Text, default="")
    received_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="emails")


class CalendarEvent(Base):
    __tablename__ = "calendar_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    start_time = Column(DateTime, nullable=False)
    end_time = Column(DateTime, nullable=False)
    location = Column(String, default="")
    has_conflict = Column(Boolean, default=False)

    user = relationship("User", back_populates="calendar_events")


class Bill(Base):
    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    due_date = Column(DateTime, nullable=False)
    is_paid = Column(Boolean, default=False)
    category = Column(String, default="utilities")
    reminder_sent = Column(Boolean, default=False)

    user = relationship("User", back_populates="bills")


class RefundRequest(Base):
    __tablename__ = "refund_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    item_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    requested_date = Column(DateTime, default=func.now())
    deadline = Column(DateTime, nullable=True)
    status = Column(String, default="pending")  # pending, approved, rejected, received
    notes = Column(Text, default="")

    user = relationship("User", back_populates="refund_requests")


class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    provider = Column(String, nullable=False)
    scheduled_at = Column(DateTime, nullable=False)
    location = Column(String, default="")
    status = Column(String, default="scheduled")  # scheduled, confirmed, cancelled, completed
    confirmation = Column(String, default="")

    user = relationship("User", back_populates="appointments")


class AgentExecution(Base):
    __tablename__ = "agent_executions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    agent_name = Column(String, nullable=False)
    command = Column(Text, nullable=False)
    status = Column(String, default="pending")  # pending, running, completed, failed
    result = Column(JSON, default={})
    started_at = Column(DateTime, default=func.now())
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="agent_executions")


class ApprovalRequest(Base):
    __tablename__ = "approval_requests"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    action_type = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    payload = Column(JSON, default={})
    risk_level = Column(Integer, default=1)  # 1=auto, 2=confirm, 3=high-risk
    status = Column(String, default="pending")  # pending, approved, rejected
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="approval_requests")


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    event_type = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    event_metadata = Column("metadata", JSON, default={})
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="activity_logs")


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    type = Column(String, default="info")  # info, warning, success, error
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="notifications")


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    category = Column(String, default="general")
    expense_date = Column(DateTime, default=func.now())
    notes = Column(Text, default="")
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="expenses")


class Document(Base):
    __tablename__ = "documents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String, nullable=False)
    file_type = Column(String, default="text/plain")
    content_text = Column(Text, default="")
    extracted_data = Column(JSON, default={})
    missing_fields = Column(JSON, default=[])
    suggested_values = Column(JSON, default={})
    status = Column(String, default="pending_review")  # pending_review, reviewed, submitted
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="documents")


class Integration(Base):
    __tablename__ = "integrations"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    provider = Column(String, nullable=False)  # gmail, google_calendar, google_drive
    status = Column(String, default="demo")  # disconnected, connected, demo
    account_email = Column(String, default="")
    scopes = Column(JSON, default=[])
    last_synced_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=func.now())

    user = relationship("User", back_populates="integrations")


class Agent(Base):
    __tablename__ = "agents"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    role = Column(String, default="")
    description = Column(Text, default="")
    capabilities = Column(JSON, default=[])
    status = Column(String, default="idle")
    last_run_at = Column(DateTime, nullable=True)
