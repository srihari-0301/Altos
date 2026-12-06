"""Settings, Preferences, AI Configuration & Integrations router."""
import os
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import IntegrationResponse, PreferencesUpdate

router = APIRouter(prefix="/api/settings", tags=["settings"])

DEFAULT_PROVIDERS = [
    ("gmail", ["gmail.readonly", "gmail.compose"]),
    ("google_calendar", ["calendar.readonly", "calendar.events"]),
    ("google_drive", ["drive.readonly", "drive.file"]),
]


def _ensure_integrations(user_id: int, db: Session):
    existing = db.query(models.Integration).filter(models.Integration.user_id == user_id).all()
    if existing:
        return existing
    created = []
    for provider, scopes in DEFAULT_PROVIDERS:
        item = models.Integration(
            user_id=user_id,
            provider=provider,
            status="demo",
            account_email="demo@altos.ai",
            scopes=scopes,
            last_synced_at=datetime.utcnow(),
        )
        db.add(item)
        created.append(item)
    db.commit()
    for item in created:
        db.refresh(item)
    return created


@router.get("/preferences")
def get_preferences(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    prefs = (
        db.query(models.UserPreferences)
        .filter(models.UserPreferences.user_id == current_user.id)
        .first()
    )
    if not prefs:
        prefs = models.UserPreferences(
            user_id=current_user.id,
            preferences={"theme": "dark", "notifications": True, "timezone": "America/New_York"},
            ai_memory={"user_name": current_user.full_name or "User", "work_style": "concise"},
        )
        db.add(prefs)
        db.commit()
        db.refresh(prefs)

    gemini_key = os.getenv("GEMINI_API_KEY", "")
    demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true" or not gemini_key or gemini_key == "your_key_here"
    return {
        "preferences": prefs.preferences,
        "ai_memory": prefs.ai_memory,
        "ai_config": {
            "provider": "Google Gemini API" if not demo_mode else "ALTOS Deterministic Demo Engine",
            "demo_mode": demo_mode,
            "gemini_configured": bool(gemini_key and gemini_key != "your_key_here"),
        },
    }


@router.patch("/preferences")
def update_preferences(
    payload: PreferencesUpdate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    prefs = (
        db.query(models.UserPreferences)
        .filter(models.UserPreferences.user_id == current_user.id)
        .first()
    )
    if not prefs:
        prefs = models.UserPreferences(user_id=current_user.id, preferences={}, ai_memory={})
        db.add(prefs)

    if payload.preferences is not None:
        prefs.preferences = {**(prefs.preferences or {}), **payload.preferences}
    if payload.ai_memory is not None:
        prefs.ai_memory = {**(prefs.ai_memory or {}), **payload.ai_memory}

    db.add(models.ActivityLog(
        user_id=current_user.id,
        event_type="settings_updated",
        description="Updated user preferences / AI configuration",
        event_metadata={"keys": list((payload.preferences or {}).keys())},
    ))
    db.commit()
    db.refresh(prefs)
    return {"preferences": prefs.preferences, "ai_memory": prefs.ai_memory}


@router.get("/integrations", response_model=List[IntegrationResponse])
def get_integrations(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return _ensure_integrations(current_user.id, db)


@router.post("/integrations/{provider}/toggle")
def toggle_integration(
    provider: str,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    _ensure_integrations(current_user.id, db)
    integ = (
        db.query(models.Integration)
        .filter(models.Integration.user_id == current_user.id, models.Integration.provider == provider)
        .first()
    )
    if not integ:
        raise HTTPException(status_code=404, detail="Integration provider not found")

    # OAuth 2.0 real connection requires client credentials; in local mode we toggle demo vs disconnected
    integ.status = "disconnected" if integ.status in ("demo", "connected") else "demo"
    integ.last_synced_at = datetime.utcnow()
    db.add(models.ActivityLog(
        user_id=current_user.id,
        event_type="integration_toggled",
        description=f"Integration '{provider}' set to {integ.status} (OAuth 2.0 ready)",
        event_metadata={"provider": provider, "status": integ.status},
    ))
    db.commit()
    db.refresh(integ)
    return integ
