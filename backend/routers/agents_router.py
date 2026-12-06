"""Agents router - list agents, execution history."""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import auth as auth_utils
from schemas import AgentExecutionResponse
from orchestrator import altos_core

router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.get("")
def list_agents(
    current_user: models.User = Depends(auth_utils.get_current_user),
):
    """List all ALTOS agents with their status and capabilities."""
    return {"agents": altos_core.get_all_agents_info()}


@router.get("/{agent_name}/history", response_model=List[AgentExecutionResponse])
def get_agent_history(
    agent_name: str,
    limit: int = 20,
    current_user: models.User = Depends(auth_utils.get_current_user),
    db: Session = Depends(get_db),
):
    """Get execution history for a specific agent."""
    executions = (
        db.query(models.AgentExecution)
        .filter(
            models.AgentExecution.user_id == current_user.id,
            models.AgentExecution.agent_name == agent_name,
        )
        .order_by(models.AgentExecution.started_at.desc())
        .limit(limit)
        .all()
    )
    return executions
