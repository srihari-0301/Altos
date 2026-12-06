"""ALTOS — AI Personal Chief of Staff (Streamlit Cloud Entry Point)."""
import asyncio
import os
import sys
from pathlib import Path

import streamlit as st

# Ensure backend modules are importable when launched from the repository root
ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

# Default to Demo Mode on Streamlit Cloud unless secrets/env override it
os.environ.setdefault("DEMO_MODE", "true")
os.environ.setdefault("DATABASE_URL", f"sqlite:///{(BACKEND_DIR / 'altos.db').as_posix()}")

# Bridge Streamlit secrets (if configured) to environment variables
try:
    for key in ("GEMINI_API_KEY", "SECRET_KEY", "DEMO_MODE"):
        if key in st.secrets and st.secrets[key]:
            os.environ[key] = str(st.secrets[key])
except Exception:
    pass

from auth import verify_password
from database import SessionLocal, init_db
from demo_data import seed_demo_data
import models
from orchestrator import AltosCore

st.set_page_config(
    page_title="ALTOS — AI Personal Chief of Staff",
    page_icon="⚡",
    layout="wide",
    initial_sidebar_state="expanded",
)


def format_inr(amount: float) -> str:
    """Format numeric value as Indian Rupees (₹)."""
    return f"₹{amount:,.2f}"


@st.cache_resource
def bootstrap_app():
    init_db()
    db = SessionLocal()
    try:
        seed_demo_data(db)
    finally:
        db.close()
    return AltosCore()


core = bootstrap_app()

if "user_id" not in st.session_state:
    st.session_state.user_id = None
if "user_email" not in st.session_state:
    st.session_state.user_email = None
if "user_name" not in st.session_state:
    st.session_state.user_name = None
if "last_command_result" not in st.session_state:
    st.session_state.last_command_result = None


def render_auth():
    st.markdown(
        """
        <div style="text-align:center; padding: 1.5rem 0 0.5rem 0;">
            <h1 style="letter-spacing:0.18em; margin-bottom:0.25rem;">⚡ ALTOS</h1>
            <p style="font-size:1.1rem; opacity:0.85;">
                <strong>One AI. Multiple Experts. Your Entire Life Managed.</strong>
            </p>
            <p style="opacity:0.7;">AI Personal Chief of Staff — Multi-Agent Orchestration Platform</p>
        </div>
        """,
        unsafe_allow_html=True,
    )

    col1, col2, col3 = st.columns([1, 1.4, 1])
    with col2:
        st.info("Hackathon Demo Account: `demo@altos.ai` / `demo1234`")
        if st.button("⚡ One-Click Demo Sign In", type="primary", use_container_width=True):
            db = SessionLocal()
            try:
                user = db.query(models.User).filter(models.User.email == "demo@altos.ai").first()
                if user:
                    st.session_state.user_id = user.id
                    st.session_state.user_email = user.email
                    st.session_state.user_name = user.full_name or "Demo User"
                    st.rerun()
            finally:
                db.close()

        with st.form("login_form"):
            email = st.text_input("Email", value="demo@altos.ai")
            password = st.text_input("Password", type="password", value="demo1234")
            submitted = st.form_submit_button("Sign In", use_container_width=True)
            if submitted:
                db = SessionLocal()
                try:
                    user = db.query(models.User).filter(models.User.email == email).first()
                    if user and verify_password(password, user.hashed_password):
                        st.session_state.user_id = user.id
                        st.session_state.user_email = user.email
                        st.session_state.user_name = user.full_name or user.email
                        st.rerun()
                    else:
                        st.error("Invalid email or password.")
                finally:
                    db.close()


if st.session_state.user_id is None:
    render_auth()
    st.stop()


# Authenticated Workspace
user_id = st.session_state.user_id

with st.sidebar:
    st.markdown("## ⚡ ALTOS")
    st.caption(f"Signed in as **{st.session_state.user_name}** (`{st.session_state.user_email}`)")
    page = st.radio(
        "Workspace",
        [
            "AI Command Center",
            "Dashboard",
            "Inbox",
            "Calendar & Appointments",
            "Financial & Refunds (₹)",
            "Tasks & Productivity",
            "Human Approvals",
        ],
    )
    st.divider()
    mode_label = "Demo Engine (Offline)" if os.getenv("DEMO_MODE", "true").lower() == "true" or not os.getenv("GEMINI_API_KEY") else "Google Gemini Live"
    st.caption(f"AI Mode: **{mode_label}**")
    if st.button("Sign Out", use_container_width=True):
        st.session_state.user_id = None
        st.session_state.last_command_result = None
        st.rerun()

db = SessionLocal()
try:
    if page == "AI Command Center":
        st.title("🧠 AI Command Center")
        st.caption("Issue one natural-language command to orchestrate ALTOS CORE across 8 specialized AI agents.")

        default_prompt = (
            "ALTOS, organize my day, check my important emails, identify my pending tasks, "
            "review my appointments and remind me about upcoming bills."
        )
        command = st.text_area("Command", value=default_prompt, height=90)
        if st.button("⚡ Execute Command", type="primary"):
            with st.spinner("ALTOS CORE orchestrating specialized agents..."):
                result = asyncio.run(core.process_command(command, user_id, db))
                st.session_state.last_command_result = result

        result = st.session_state.last_command_result
        if result:
            st.subheader("Executive Briefing")
            st.success(result.get("summary", "Execution completed."))

            agents_used = result.get("agents_used", [])
            if agents_used:
                st.markdown("**Agents Dispatched:** " + " • ".join(f"`{a}`" for a in agents_used))

            timeline = result.get("timeline", [])
            if timeline:
                with st.expander("Live Execution Timeline", expanded=True):
                    for step in timeline:
                        st.markdown(f"- **[{step.get('timestamp', '')}] {step.get('agent', '')}:** {step.get('message', '')}")

            pending = result.get("approval_requests", [])
            if pending:
                st.warning(f"{len(pending)} action(s) queued for Human Approval — review in the **Human Approvals** tab.")

    elif page == "Dashboard":
        st.title("📊 Executive Dashboard")
        emails = db.query(models.Email).filter(models.Email.user_id == user_id).all()
        tasks = db.query(models.Task).filter(models.Task.user_id == user_id).all()
        bills = db.query(models.Bill).filter(models.Bill.user_id == user_id).all()
        refunds = db.query(models.RefundRequest).filter(models.RefundRequest.user_id == user_id).all()
        approvals = db.query(models.ApprovalRequest).filter(
            models.ApprovalRequest.user_id == user_id,
            models.ApprovalRequest.status == "pending",
        ).all()

        c1, c2, c3, c4 = st.columns(4)
        c1.metric("Urgent Emails", sum(1 for e in emails if e.is_urgent))
        c2.metric("Pending Tasks", sum(1 for t in tasks if t.status != "completed"))
        c3.metric("Unpaid Bills", format_inr(sum(b.amount for b in bills if not b.is_paid)))
        c4.metric("Pending Approvals", len(approvals))

        st.subheader("Pending Refunds")
        for r in refunds:
            st.write(f"- **{r.item_name}** — {format_inr(r.amount)} (`{r.status}`)")

    elif page == "Inbox":
        st.title("📧 Smart Inbox")
        emails = db.query(models.Email).filter(models.Email.user_id == user_id).order_by(models.Email.received_at.desc()).all()
        for em in emails:
            badge = "🔴 URGENT" if em.is_urgent else f"📁 {em.category.upper()}"
            with st.expander(f"{badge} | {em.subject} — {em.sender}"):
                st.write(em.body)
                if em.reply_draft:
                    st.info(f"**AI Reply Draft:**\n\n{em.reply_draft}")

    elif page == "Calendar & Appointments":
        st.title("📅 Calendar & Appointments")
        events = db.query(models.CalendarEvent).filter(models.CalendarEvent.user_id == user_id).order_by(models.CalendarEvent.start_time).all()
        st.subheader("Calendar Events")
        for ev in events:
            conflict_tag = " ⚠️ CONFLICT" if ev.has_conflict else ""
            st.markdown(f"- **{ev.title}**{conflict_tag} — `{ev.start_time}` to `{ev.end_time}` ({ev.location})")

        appts = db.query(models.Appointment).filter(models.Appointment.user_id == user_id).order_by(models.Appointment.scheduled_at).all()
        st.subheader("Appointments")
        for ap in appts:
            st.markdown(f"- **{ap.title}** with {ap.provider} — `{ap.scheduled_at}` (`{ap.status}`)")

    elif page == "Financial & Refunds (₹)":
        st.title("💰 Financial Center & Refunds (INR ₹)")
        bills = db.query(models.Bill).filter(models.Bill.user_id == user_id).order_by(models.Bill.due_date).all()
        st.subheader("Utility & Service Bills")
        for bill in bills:
            col_a, col_b, col_c = st.columns([3, 1.5, 1.5])
            col_a.write(f"**{bill.name}** ({bill.category}) — Due `{bill.due_date.strftime('%Y-%m-%d')}`")
            col_b.write(format_inr(bill.amount))
            if bill.is_paid:
                col_c.success("Paid")
            else:
                if col_c.button("Request Pay Approval", key=f"pay_{bill.id}"):
                    req = models.ApprovalRequest(
                        user_id=user_id,
                        action_type="bill_payment",
                        description=f"Authorize payment of {format_inr(bill.amount)} for {bill.name}",
                        payload={"bill_id": bill.id, "amount": bill.amount, "bill_name": bill.name},
                        risk_level=3,
                        status="pending",
                    )
                    db.add(req)
                    db.commit()
                    st.toast(f"Approval queued for {bill.name}")

        st.subheader("Recent Expenses")
        expenses = db.query(models.Expense).filter(models.Expense.user_id == user_id).order_by(models.Expense.expense_date.desc()).all()
        for exp in expenses:
            st.write(f"- **{exp.title}** ({exp.category}): {format_inr(exp.amount)}")

        st.subheader("Refund Tracker")
        refunds = db.query(models.RefundRequest).filter(models.RefundRequest.user_id == user_id).all()
        for rf in refunds:
            st.write(f"- **{rf.item_name}**: {format_inr(rf.amount)} — `{rf.status}` ({rf.notes})")

    elif page == "Tasks & Productivity":
        st.title("✅ Productivity & Tasks")
        with st.form("add_task_form"):
            title = st.text_input("New Task Title")
            priority = st.selectbox("Priority", ["high", "medium", "low", "critical"])
            if st.form_submit_button("Add Task") and title.strip():
                db.add(models.Task(user_id=user_id, title=title.strip(), priority=priority, status="pending"))
                db.commit()
                st.rerun()

        tasks = db.query(models.Task).filter(models.Task.user_id == user_id).order_by(models.Task.created_at.desc()).all()
        for t in tasks:
            col1, col2, col3 = st.columns([4, 1.2, 1.2])
            col1.write(f"**{t.title}** (`{t.priority}`)")
            col2.write(f"`{t.status}`")
            next_status = "completed" if t.status != "completed" else "pending"
            btn_label = "Complete" if t.status != "completed" else "Reopen"
            if col3.button(btn_label, key=f"task_{t.id}"):
                t.status = next_status
                db.commit()
                st.rerun()

    elif page == "Human Approvals":
        st.title("🔐 Human-in-the-Loop Approvals")
        reqs = db.query(models.ApprovalRequest).filter(models.ApprovalRequest.user_id == user_id).order_by(models.ApprovalRequest.created_at.desc()).all()
        if not reqs:
            st.info("No approval requests yet.")
        for req in reqs:
            with st.container(border=True):
                st.markdown(f"**{req.action_type.upper()}** (Risk Level {req.risk_level}) — Status: `{req.status}`")
                st.write(req.description)
                if req.status == "pending":
                    b1, b2 = st.columns(2)
                    if b1.button("✅ Approve", key=f"app_{req.id}"):
                        req.status = "approved"
                        db.add(models.ActivityLog(
                            user_id=user_id,
                            event_type="action_approved",
                            description=f"Authorized action: {req.action_type} - {req.description}",
                            event_metadata={"approval_id": req.id, "risk_level": req.risk_level},
                        ))
                        db.commit()
                        st.rerun()
                    if b2.button("❌ Reject", key=f"rej_{req.id}"):
                        req.status = "rejected"
                        db.add(models.ActivityLog(
                            user_id=user_id,
                            event_type="action_rejected",
                            description=f"Rejected action: {req.action_type} - {req.description}",
                            event_metadata={"approval_id": req.id, "risk_level": req.risk_level},
                        ))
                        db.commit()
                        st.rerun()
finally:
    db.close()
