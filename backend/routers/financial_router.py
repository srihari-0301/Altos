"""Financial router - bills, expenses, refunds."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from database import get_db
import models
import auth as auth_utils
from schemas import (
    BillResponse,
    RefundResponse,
    RefundCreate,
    RefundUpdate,
    ExpenseCreate,
    ExpenseResponse,
)
from agents.refund_agent import RefundAgent

router = APIRouter(prefix="/api/financial", tags=["financial"])
refund_agent = RefundAgent()


@router.get("/bills", response_model=List[BillResponse])
def get_bills(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Bill)
        .filter(models.Bill.user_id == current_user.id)
        .order_by(models.Bill.due_date)
        .all()
    )


@router.get("/upcoming")
def get_upcoming_bills(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Bills due in the next 7 days."""
    now = datetime.utcnow()
    week_ahead = now + timedelta(days=7)
    bills = (
        db.query(models.Bill)
        .filter(
            models.Bill.user_id == current_user.id,
            models.Bill.is_paid == False,
            models.Bill.due_date <= week_ahead,
        )
        .order_by(models.Bill.due_date)
        .all()
    )
    return {
        "bills": [BillResponse.model_validate(b) for b in bills],
        "total_amount": round(sum(b.amount for b in bills), 2),
        "count": len(bills),
    }


@router.get("/refunds", response_model=List[RefundResponse])
def get_refunds(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.RefundRequest)
        .filter(models.RefundRequest.user_id == current_user.id)
        .order_by(models.RefundRequest.requested_date.desc())
        .all()
    )


@router.get("/summary")
def get_financial_summary(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    bills = db.query(models.Bill).filter(models.Bill.user_id == current_user.id).all()
    refunds = db.query(models.RefundRequest).filter(models.RefundRequest.user_id == current_user.id).all()
    
    total_bills = sum(b.amount for b in bills if not b.is_paid)
    total_refunds = sum(r.amount for r in refunds if r.status != "received")

    return {
        "total_unpaid_bills": round(total_bills, 2),
        "total_pending_refunds": round(total_refunds, 2),
        "net_outflow": round(total_bills - total_refunds, 2),
        "bills_count": len([b for b in bills if not b.is_paid]),
        "refunds_count": len([r for r in refunds if r.status != "received"]),
    }


@router.post("/bills/{bill_id}/request-payment")
def request_bill_payment(
    bill_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Queue an approval request for bill payment — never pays automatically."""
    bill = (
        db.query(models.Bill)
        .filter(models.Bill.id == bill_id, models.Bill.user_id == current_user.id)
        .first()
    )
    if not bill:
        raise HTTPException(status_code=404, detail="Bill not found")

    approval = models.ApprovalRequest(
        user_id=current_user.id,
        action_type="bill_payment_authorization",
        description=f"Authorize payment of ₹{bill.amount:,.2f} for {bill.name} (due {bill.due_date.strftime('%Y-%m-%d')})",
        payload={
            "bill_id": bill.id,
            "bill_name": bill.name,
            "amount": bill.amount,
            "due_date": bill.due_date.isoformat(),
            "expected_result": "Requires explicit user authorization and external payment integration; no automatic transfer is executed.",
        },
        risk_level=3,
        status="pending",
    )
    db.add(approval)
    db.commit()
    db.refresh(approval)
    return {"status": "approval_queued", "approval_id": approval.id}


@router.get("/expenses", response_model=List[ExpenseResponse])
def get_expenses(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Expense)
        .filter(models.Expense.user_id == current_user.id)
        .order_by(models.Expense.expense_date.desc())
        .all()
    )


@router.post("/expenses", response_model=ExpenseResponse)
def create_expense(
    payload: ExpenseCreate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    exp = models.Expense(
        user_id=current_user.id,
        title=payload.title,
        amount=payload.amount,
        category=payload.category or "general",
        expense_date=payload.expense_date or datetime.utcnow(),
        notes=payload.notes or "",
    )
    db.add(exp)
    db.commit()
    db.refresh(exp)
    return exp


@router.post("/refunds", response_model=RefundResponse)
def create_refund(
    payload: RefundCreate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    refund = models.RefundRequest(
        user_id=current_user.id,
        item_name=payload.item_name,
        amount=payload.amount,
        deadline=payload.deadline,
        notes=payload.notes or "",
        status="pending",
    )
    db.add(refund)
    db.commit()
    db.refresh(refund)
    return refund


@router.patch("/refunds/{refund_id}", response_model=RefundResponse)
def update_refund(
    refund_id: int,
    payload: RefundUpdate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    refund = (
        db.query(models.RefundRequest)
        .filter(models.RefundRequest.id == refund_id, models.RefundRequest.user_id == current_user.id)
        .first()
    )
    if not refund:
        raise HTTPException(status_code=404, detail="Refund request not found")
    if payload.status is not None:
        refund.status = payload.status
    if payload.notes is not None:
        refund.notes = payload.notes
    db.commit()
    db.refresh(refund)
    return refund


@router.post("/refunds/{refund_id}/followup")
async def generate_refund_followup(
    refund_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    draft = await refund_agent.generate_followup(refund_id, db, current_user.id)
    if draft == "Refund not found.":
        raise HTTPException(status_code=404, detail="Refund request not found")
    return {"refund_id": refund_id, "followup_draft": draft}
