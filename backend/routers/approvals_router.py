"""Approvals router - Human-in-the-loop authorization."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import ApprovalRequestResponse

router = APIRouter(prefix="/api/approvals", tags=["approvals"])


@router.get("", response_model=List[ApprovalRequestResponse])
def get_approvals(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.ApprovalRequest)
        .filter(models.ApprovalRequest.user_id == current_user.id)
        .order_by(models.ApprovalRequest.created_at.desc())
        .all()
    )


@router.get("/pending", response_model=List[ApprovalRequestResponse])
def get_pending_approvals(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.ApprovalRequest)
        .filter(
            models.ApprovalRequest.user_id == current_user.id,
            models.ApprovalRequest.status == "pending",
        )
        .order_by(models.ApprovalRequest.created_at.desc())
        .all()
    )


@router.post("/{approval_id}/approve")
def approve_action(
    approval_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    req = (
        db.query(models.ApprovalRequest)
        .filter(
            models.ApprovalRequest.id == approval_id,
            models.ApprovalRequest.user_id == current_user.id,
        )
        .first()
    )
    if not req:
        raise HTTPException(status_code=404, detail="Approval request not found")

    req.status = "approved"
    db.commit()
    db.refresh(req)

    # Log action to activity log
    log = models.ActivityLog(
        user_id=current_user.id,
        event_type="action_approved",
        description=f"Authorized action: {req.action_type} - {req.description}",
        event_metadata={"approval_id": req.id, "risk_level": req.risk_level},
    )
    db.add(log)
    db.commit()

    return {"status": "approved", "id": approval_id, "action_type": req.action_type}


@router.post("/{approval_id}/reject")
def reject_action(
    approval_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    req = (
        db.query(models.ApprovalRequest)
        .filter(
            models.ApprovalRequest.id == approval_id,
            models.ApprovalRequest.user_id == current_user.id,
        )
        .first()
    )
    if not req:
        raise HTTPException(status_code=404, detail="Approval request not found")

    req.status = "rejected"
    db.commit()
    db.refresh(req)

    log = models.ActivityLog(
        user_id=current_user.id,
        event_type="action_rejected",
        description=f"Rejected action: {req.action_type}",
        event_metadata={"approval_id": req.id},
    )
    db.add(log)
    db.commit()

    return {"status": "rejected", "id": approval_id}
