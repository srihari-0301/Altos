"""Calendar router."""
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import CalendarEventCreate, CalendarEventResponse
from datetime import datetime

router = APIRouter(prefix="/api/calendar", tags=["calendar"])


@router.get("/events", response_model=List[CalendarEventResponse])
def get_events(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.CalendarEvent)
        .filter(models.CalendarEvent.user_id == current_user.id)
        .order_by(models.CalendarEvent.start_time)
        .all()
    )


@router.get("/conflicts")
def get_conflicts(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    events = (
        db.query(models.CalendarEvent)
        .filter(
            models.CalendarEvent.user_id == current_user.id,
            models.CalendarEvent.has_conflict == True
        )
        .all()
    )
    return {"conflicts": [CalendarEventResponse.model_validate(e) for e in events]}


@router.post("/events", response_model=CalendarEventResponse)
def create_event(
    event_data: CalendarEventCreate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    # Detect conflict with existing events
    existing = db.query(models.CalendarEvent).filter(
        models.CalendarEvent.user_id == current_user.id,
        models.CalendarEvent.start_time < event_data.end_time,
        models.CalendarEvent.end_time > event_data.start_time,
    ).first()

    event = models.CalendarEvent(
        user_id=current_user.id,
        **event_data.model_dump(),
        has_conflict=existing is not None,
    )
    db.add(event)
    if existing:
        existing.has_conflict = True
    db.commit()
    db.refresh(event)
    return event
