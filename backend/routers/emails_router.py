"""Emails router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import EmailResponse
from agents.email_agent import EmailAgent

router = APIRouter(prefix="/api/emails", tags=["emails"])
email_agent = EmailAgent()


@router.get("", response_model=List[EmailResponse])
def get_emails(
    category: str = None,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(models.Email).filter(models.Email.user_id == current_user.id)
    if category:
        query = query.filter(models.Email.category == category)
    return query.order_by(models.Email.received_at.desc()).all()


@router.get("/urgent", response_model=List[EmailResponse])
def get_urgent_emails(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Email)
        .filter(models.Email.user_id == current_user.id, models.Email.is_urgent == True)
        .order_by(models.Email.received_at.desc())
        .all()
    )


@router.get("/{email_id}", response_model=EmailResponse)
def get_email(
    email_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    email = db.query(models.Email).filter(
        models.Email.id == email_id,
        models.Email.user_id == current_user.id,
    ).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    return email


@router.post("/{email_id}/draft-reply")
@router.post("/{email_id}/generate-reply")
async def draft_reply(
    email_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    draft = await email_agent.draft_reply(email_id, db, current_user.id)
    if draft == "Email not found.":
        raise HTTPException(status_code=404, detail="Email not found")
    return {"email_id": email_id, "draft": draft}


@router.put("/{email_id}/mark-read")
def mark_email_read(
    email_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    email = db.query(models.Email).filter(
        models.Email.id == email_id,
        models.Email.user_id == current_user.id
    ).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    email.is_read = True
    db.commit()
    return {"message": "Marked as read", "email_id": email_id}
