"""Command router - main ALTOS command endpoint."""
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
import auth as auth_utils
from schemas import CommandRequest, AgentExecutionResponse
from orchestrator import altos_core
from websocket_manager import manager

router = APIRouter(prefix="/api/command", tags=["command"])


@router.post("")
async def execute_command(
    request: CommandRequest,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Main ALTOS command endpoint - triggers multi-agent orchestration."""
    client_id = request.context.get("client_id")

    try:
        result = await altos_core.process_command(
            command=request.command,
            user_id=current_user.id,
            db=db,
            ws_manager=manager,
            client_id=client_id,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Orchestration error: {str(e)}")


@router.get("/history", response_model=List[AgentExecutionResponse])
def get_command_history(
    limit: int = 20,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Get past command executions."""
    executions = (
        db.query(models.AgentExecution)
        .filter(models.AgentExecution.user_id == current_user.id)
        .order_by(models.AgentExecution.started_at.desc())
        .limit(limit)
        .all()
    )
    return executions
