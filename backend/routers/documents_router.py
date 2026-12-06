"""Documents router - upload, extraction, form suggestions, review."""
import os
import re
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import DocumentCreate, DocumentResponse
from agents.document_agent import DocumentAgent

router = APIRouter(prefix="/api/documents", tags=["documents"])
doc_agent = DocumentAgent()

MAX_UPLOAD_BYTES = 1_000_000  # 1 MB safe limit for text/form uploads


def _sanitize_filename(name: str) -> str:
    base = os.path.basename(name or "document.txt")
    return re.sub(r"[^A-Za-z0-9._-]", "_", base)[:120]


def _extract_document_fields(content_text: str) -> dict:
    """Deterministic field extraction and missing-field detection."""
    lines = [l.strip() for l in content_text.splitlines() if l.strip()]
    lower = content_text.lower()

    extracted = {}
    missing = []
    suggested = {}

    patterns = {
        "full_name": r"(?:name|applicant|patient|student)\s*[:\-]\s*(.+)",
        "email": r"([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})",
        "date": r"(?:date|due)\s*[:\-]\s*(.+)",
        "amount": r"(?:₹|\$|INR|Rs\.?)\s*([0-9,]+(?:\.[0-9]{1,2})?)",
        "account_id": r"(?:account|id|policy|invoice)\s*(?:#|no\.?|id)?\s*[:\-]\s*([A-Za-z0-9-]+)",
    }

    for key, pat in patterns.items():
        m = re.search(pat, content_text, re.IGNORECASE)
        if m:
            extracted[key] = m.group(1).strip()

    required_fields = ["full_name", "email", "date", "amount", "signature"]
    defaults = {
        "full_name": "Alex Chen",
        "email": "demo@altos.ai",
        "date": "2026-11-28",
        "amount": "₹0.00",
        "signature": "Alex Chen (Pending Authorization)",
    }

    for field in required_fields:
        if field not in extracted and field not in lower:
            missing.append(field)
            suggested[field] = defaults[field]

    return {
        "line_count": len(lines),
        "word_count": len(content_text.split()),
        "extracted": extracted,
        "missing": missing,
        "suggested": suggested,
    }


@router.get("", response_model=List[DocumentResponse])
def list_documents(
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    return (
        db.query(models.Document)
        .filter(models.Document.user_id == current_user.id)
        .order_by(models.Document.created_at.desc())
        .all()
    )


@router.post("", response_model=DocumentResponse)
async def create_document(
    payload: DocumentCreate,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    safe_name = _sanitize_filename(payload.filename)
    analysis = _extract_document_fields(payload.content_text)

    agent_res = await doc_agent.execute(
        f"Extract fields from {safe_name}",
        {"user_id": current_user.id, "content": payload.content_text},
        db,
    )

    extracted_data = {
        **analysis["extracted"],
        "summary": agent_res.data.get("summary", agent_res.summary),
        "entities": agent_res.data.get("entities", []),
        "action_items": agent_res.data.get("action_items", []),
        "word_count": analysis["word_count"],
    }

    doc = models.Document(
        user_id=current_user.id,
        filename=safe_name,
        file_type=payload.file_type or "text/plain",
        content_text=payload.content_text[:20000],
        extracted_data=extracted_data,
        missing_fields=analysis["missing"],
        suggested_values=analysis["suggested"],
        status="pending_review",
    )
    db.add(doc)
    db.add(models.ActivityLog(
        user_id=current_user.id,
        event_type="document_processed",
        description=f"Processed document '{safe_name}' ({len(analysis['missing'])} missing fields detected)",
        event_metadata={"filename": safe_name},
    ))
    db.commit()
    db.refresh(doc)
    return doc


@router.post("/upload", response_model=DocumentResponse)
async def upload_document(
    file: UploadFile = File(...),
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    raw = await file.read()
    if len(raw) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=400, detail="File exceeds 1 MB safe upload limit")

    safe_name = _sanitize_filename(file.filename or "upload.txt")
    try:
        text = raw.decode("utf-8")
    except UnicodeDecodeError:
        text = raw.decode("latin-1", errors="replace")

    return await create_document(
        DocumentCreate(
            filename=safe_name,
            file_type=file.content_type or "text/plain",
            content_text=text,
        ),
        current_user=current_user,
        db=db,
    )


@router.post("/{doc_id}/review", response_model=DocumentResponse)
def mark_document_reviewed(
    doc_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    doc = (
        db.query(models.Document)
        .filter(models.Document.id == doc_id, models.Document.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    doc.status = "reviewed"
    db.add(models.ActivityLog(
        user_id=current_user.id,
        event_type="document_reviewed",
        description=f"Reviewed extracted data for '{doc.filename}'",
        event_metadata={"document_id": doc.id},
    ))
    db.commit()
    db.refresh(doc)
    return doc


@router.post("/{doc_id}/request-submit")
def request_form_submission(
    doc_id: int,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Queue an approval request before submitting any form."""
    doc = (
        db.query(models.Document)
        .filter(models.Document.id == doc_id, models.Document.user_id == current_user.id)
        .first()
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    approval = models.ApprovalRequest(
        user_id=current_user.id,
        action_type="submit_form",
        description=f"Submit form '{doc.filename}' with {len(doc.suggested_values)} suggested field values",
        payload={
            "document_id": doc.id,
            "filename": doc.filename,
            "suggested_values": doc.suggested_values,
            "expected_result": "Form payload prepared for submission after human authorization.",
        },
        risk_level=2,
        status="pending",
    )
    db.add(approval)
    db.commit()
    db.refresh(approval)
    return {"status": "approval_queued", "approval_id": approval.id, "document_id": doc.id}
