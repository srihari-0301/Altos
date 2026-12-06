"""Comprehensive automated pytest suite for ALTOS backend."""
import uuid
from datetime import datetime, timedelta
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from main import app
from database import init_db, SessionLocal
from demo_data import seed_demo_data


@pytest.fixture(scope="module")
def client():
    init_db()
    db = SessionLocal()
    seed_demo_data(db)
    db.close()
    with TestClient(app) as c:
        yield c


def _auth_header(client: TestClient, email: str = "demo@altos.ai", password: str = "demo1234"):
    resp = client.post("/api/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200, resp.text
    token = resp.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_health_root_and_database_connectivity(client: TestClient):
    r1 = client.get("/health")
    assert r1.status_code == 200
    assert r1.json()["status"] == "healthy"

    r2 = client.get("/")
    assert r2.status_code == 200
    assert r2.json()["project"] == "ALTOS"

    # Direct SQLite query verification
    db = SessionLocal()
    try:
        res = db.execute(text("SELECT 1")).scalar()
        assert res == 1
    finally:
        db.close()


def test_registration_login_and_isolation(client: TestClient):
    # Bad password returns 401
    bad = client.post("/api/auth/login", json={"email": "demo@altos.ai", "password": "wrongpassword"})
    assert bad.status_code == 401

    # Demo user login & /me
    headers_demo = _auth_header(client)
    me = client.get("/api/auth/me", headers=headers_demo)
    assert me.status_code == 200
    assert me.json()["email"] == "demo@altos.ai"

    # Unauthenticated access rejected
    assert client.get("/api/tasks").status_code == 401

    # Register a new user and verify user-level data isolation
    unique_email = f"isolated_{uuid.uuid4().hex[:8]}@altos.ai"
    reg = client.post(
        "/api/auth/register",
        json={"email": unique_email, "password": "securepassword123", "full_name": "Isolated User"},
    )
    assert reg.status_code == 200, reg.text
    headers_other = {"Authorization": f"Bearer {reg.json()['access_token']}"}

    demo_emails = client.get("/api/emails", headers=headers_demo).json()
    other_emails = client.get("/api/emails", headers=headers_other).json()
    assert len(demo_emails) > 0
    assert len(other_emails) == 0


def test_executive_agent_orchestration_and_approvals(client: TestClient):
    headers = _auth_header(client)
    cmd = "ALTOS, organize my day, check important emails, identify my pending tasks, review my appointments and remind me about upcoming bills."
    resp = client.post("/api/command", json={"command": cmd, "context": {}}, headers=headers)
    assert resp.status_code == 200, resp.text
    data = resp.json()

    assert data["agents_used"] >= 4
    assert len(data["timeline"]) >= 4
    assert "ALTOS completed" in data["summary"]
    assert isinstance(data["approval_requests"], list)
    assert len(data["approval_requests"]) >= 1

    # Verify pending approvals and test approve + reject workflow
    pending = client.get("/api/approvals/pending", headers=headers).json()
    assert len(pending) >= 1
    approval_id = pending[0]["id"]

    approved = client.post(f"/api/approvals/{approval_id}/approve", headers=headers)
    assert approved.status_code == 200
    assert approved.json()["status"] == "approved"

    # Also test reject on a bill payment approval request
    bills = client.get("/api/financial/bills", headers=headers).json()
    assert len(bills) >= 1
    bill_req = client.post(f"/api/financial/bills/{bills[0]['id']}/request-payment", headers=headers)
    assert bill_req.status_code == 200
    new_approval_id = bill_req.json()["approval_id"]

    rejected = client.post(f"/api/approvals/{new_approval_id}/reject", headers=headers)
    assert rejected.status_code == 200
    assert rejected.json()["status"] == "rejected"


def test_email_module(client: TestClient):
    headers = _auth_header(client)
    emails = client.get("/api/emails", headers=headers).json()
    assert len(emails) >= 10

    urgent = client.get("/api/emails/urgent", headers=headers).json()
    assert len(urgent) >= 1

    single = client.get(f"/api/emails/{urgent[0]['id']}", headers=headers)
    assert single.status_code == 200

    reply = client.post(f"/api/emails/{urgent[0]['id']}/generate-reply", headers=headers)
    assert reply.status_code == 200
    assert "draft" in reply.json()


def test_calendar_module(client: TestClient):
    headers = _auth_header(client)
    events = client.get("/api/calendar/events", headers=headers).json()
    assert len(events) >= 1

    conflicts = client.get("/api/calendar/conflicts", headers=headers).json()
    assert "conflicts" in conflicts

    start = (datetime.utcnow() + timedelta(days=3)).replace(microsecond=0)
    end = start + timedelta(hours=1)
    created = client.post(
        "/api/calendar/events",
        json={
            "title": "Pytest Sync",
            "description": "Automated calendar test",
            "start_time": start.isoformat(),
            "end_time": end.isoformat(),
            "location": "Virtual",
        },
        headers=headers,
    )
    assert created.status_code == 200
    assert created.json()["title"] == "Pytest Sync"


def test_bills_expenses_and_refund_modules(client: TestClient):
    headers = _auth_header(client)

    bills = client.get("/api/financial/bills", headers=headers).json()
    assert len(bills) >= 1

    upcoming = client.get("/api/financial/upcoming", headers=headers)
    assert upcoming.status_code == 200
    assert "bills" in upcoming.json()

    summary = client.get("/api/financial/summary", headers=headers)
    assert summary.status_code == 200
    assert "total_unpaid_bills" in summary.json()

    exp = client.post(
        "/api/financial/expenses",
        json={"title": "Coffee Meeting", "amount": 12.50, "category": "dining"},
        headers=headers,
    )
    assert exp.status_code == 200
    assert exp.json()["title"] == "Coffee Meeting"

    refunds = client.get("/api/financial/refunds", headers=headers).json()
    assert len(refunds) >= 2
    followup = client.post(f"/api/financial/refunds/{refunds[0]['id']}/followup", headers=headers)
    assert followup.status_code == 200
    assert "followup_draft" in followup.json()


def test_dashboard_tasks_agents_documents_activity_settings(client: TestClient):
    headers = _auth_header(client)

    briefing = client.get("/api/dashboard/briefing", headers=headers)
    assert briefing.status_code == 200
    assert "proactive_recommendations" in briefing.json()

    agents = client.get("/api/agents", headers=headers)
    assert agents.status_code == 200
    assert len(agents.json()["agents"]) == 8

    created_task = client.post(
        "/api/tasks",
        json={
            "title": "Verify Add Task",
            "priority": "high",
            "status": "pending",
            "due_date": (datetime.utcnow() + timedelta(days=3)).isoformat(),
        },
        headers=headers,
    )
    assert created_task.status_code == 200
    assert created_task.json()["title"] == "Verify Add Task"

    tasks = client.get("/api/tasks", headers=headers)
    assert tasks.status_code == 200
    assert len(tasks.json()) >= 3
    first_task = tasks.json()[0]
    patched_task = client.patch(
        f"/api/tasks/{first_task['id']}",
        json={"status": first_task["status"]},
        headers=headers,
    )
    assert patched_task.status_code == 200

    doc = client.post(
        "/api/documents",
        json={
            "filename": "tax_form_2026.txt",
            "file_type": "text/plain",
            "content_text": "Applicant: Alex Chen\nAmount: $250.00\nInvoice: INV-991",
        },
        headers=headers,
    )
    assert doc.status_code == 200
    assert "signature" in doc.json()["missing_fields"]

    act = client.get("/api/activity", headers=headers)
    assert act.status_code == 200
    assert len(act.json()) >= 1

    prefs = client.get("/api/settings/preferences", headers=headers)
    assert prefs.status_code == 200
    assert "ai_config" in prefs.json()

    integs = client.get("/api/settings/integrations", headers=headers)
    assert integs.status_code == 200
    assert len(integs.json()) >= 3
