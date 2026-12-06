from pydantic import BaseModel, EmailStr
from typing import Optional, Dict, Any, List
from datetime import datetime


# --- Auth Schemas ---
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = ""


class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    created_at: datetime
    is_active: bool

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


class LoginRequest(BaseModel):
    email: str
    password: str


# --- Command Schemas ---
class CommandRequest(BaseModel):
    command: str
    context: Dict[str, Any] = {}


class AgentTask(BaseModel):
    agent: str
    task: str
    priority: int = 1
    context: Dict[str, Any] = {}


class ExecutionUpdate(BaseModel):
    type: str = "timeline_update"
    timestamp: str
    step: str
    status: str  # running, done, failed
    agent: Optional[str] = None
    data: Optional[Dict[str, Any]] = None


# --- Task Schemas ---
class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    status: Optional[str] = "pending"
    priority: Optional[str] = "medium"
    due_date: Optional[datetime] = None
    assigned_agent: Optional[str] = "productivity"


class TaskResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    status: str
    priority: str
    due_date: Optional[datetime]
    assigned_agent: str
    created_at: datetime

    class Config:
        from_attributes = True


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    priority: Optional[str] = None
    due_date: Optional[datetime] = None
    assigned_agent: Optional[str] = None


# --- Email Schemas ---
class EmailResponse(BaseModel):
    id: int
    user_id: int
    sender: str
    subject: str
    body: str
    category: str
    is_urgent: bool
    is_read: bool
    has_reply: bool
    reply_draft: str
    received_at: datetime

    class Config:
        from_attributes = True


# --- CalendarEvent Schemas ---
class CalendarEventCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    start_time: datetime
    end_time: datetime
    location: Optional[str] = ""


class CalendarEventResponse(BaseModel):
    id: int
    user_id: int
    title: str
    description: str
    start_time: datetime
    end_time: datetime
    location: str
    has_conflict: bool

    class Config:
        from_attributes = True


# --- Bill Schemas ---
class BillResponse(BaseModel):
    id: int
    user_id: int
    name: str
    amount: float
    due_date: datetime
    is_paid: bool
    category: str
    reminder_sent: bool

    class Config:
        from_attributes = True


# --- Refund Schemas ---
class RefundResponse(BaseModel):
    id: int
    user_id: int
    item_name: str
    amount: float
    requested_date: datetime
    deadline: Optional[datetime]
    status: str
    notes: str

    class Config:
        from_attributes = True


# --- Appointment Schemas ---
class AppointmentResponse(BaseModel):
    id: int
    user_id: int
    title: str
    provider: str
    scheduled_at: datetime
    location: str
    status: str
    confirmation: str

    class Config:
        from_attributes = True


# --- AgentExecution Schemas ---
class AgentExecutionResponse(BaseModel):
    id: int
    user_id: int
    agent_name: str
    command: str
    status: str
    result: Dict[str, Any]
    started_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True


# --- ApprovalRequest Schemas ---
class ApprovalRequestResponse(BaseModel):
    id: int
    user_id: int
    action_type: str
    description: str
    payload: Dict[str, Any]
    risk_level: int
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- ActivityLog Schemas ---
class ActivityLogResponse(BaseModel):
    id: int
    user_id: int
    event_type: str
    description: str
    event_metadata: Dict[str, Any] = {}
    created_at: datetime

    class Config:
        from_attributes = True


# --- Notification Schemas ---
class NotificationResponse(BaseModel):
    id: int
    user_id: int
    title: str
    message: str
    type: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True


# --- Expense Schemas ---
class ExpenseCreate(BaseModel):
    title: str
    amount: float
    category: Optional[str] = "general"
    expense_date: Optional[datetime] = None
    notes: Optional[str] = ""


class ExpenseResponse(BaseModel):
    id: int
    user_id: int
    title: str
    amount: float
    category: str
    expense_date: datetime
    notes: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Document Schemas ---
class DocumentCreate(BaseModel):
    filename: str
    file_type: Optional[str] = "text/plain"
    content_text: str


class DocumentResponse(BaseModel):
    id: int
    user_id: int
    filename: str
    file_type: str
    content_text: str
    extracted_data: Dict[str, Any]
    missing_fields: List[str]
    suggested_values: Dict[str, Any]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Refund Create/Update Schemas ---
class RefundCreate(BaseModel):
    item_name: str
    amount: float
    deadline: Optional[datetime] = None
    notes: Optional[str] = ""


class RefundUpdate(BaseModel):
    status: Optional[str] = None
    notes: Optional[str] = None


# --- Integration Schemas ---
class IntegrationResponse(BaseModel):
    id: int
    user_id: int
    provider: str
    status: str
    account_email: str
    scopes: List[str]
    last_synced_at: Optional[datetime]
    created_at: datetime

    class Config:
        from_attributes = True


# --- Settings / Preferences Schemas ---
class PreferencesUpdate(BaseModel):
    preferences: Optional[Dict[str, Any]] = None
    ai_memory: Optional[Dict[str, Any]] = None


# --- Dashboard Schemas ---
class ExecutiveBriefingResponse(BaseModel):
    greeting: str
    urgent_emails: int
    todays_events: List[Dict[str, Any]]
    bills_due_soon: List[Dict[str, Any]]
    pending_tasks: List[Dict[str, Any]]
    pending_approvals: List[Dict[str, Any]]
    proactive_recommendations: List[str]
