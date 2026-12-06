"""ALTOS Core Orchestrator - Multi-agent execution engine."""
import asyncio
from datetime import datetime
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from agents.executive_agent import ExecutiveAgent
from agents.email_agent import EmailAgent
from agents.calendar_agent import CalendarAgent
from agents.financial_agent import FinancialAgent
from agents.refund_agent import RefundAgent
from agents.appointment_agent import AppointmentAgent
from agents.productivity_agent import ProductivityAgent
from agents.document_agent import DocumentAgent
from agents.base_agent import AgentResult
import models


AGENT_REGISTRY = {
    "executive": ExecutiveAgent,
    "email": EmailAgent,
    "calendar": CalendarAgent,
    "financial": FinancialAgent,
    "refund": RefundAgent,
    "appointment": AppointmentAgent,
    "productivity": ProductivityAgent,
    "document": DocumentAgent,
}


class AltosCore:
    def __init__(self):
        self.agents = {name: cls() for name, cls in AGENT_REGISTRY.items()}

    async def _send_ws_update(self, ws_manager, client_id: str, step: str,
                               status: str = "running", agent: str = None, data: dict = None):
        if ws_manager and client_id:
            await ws_manager.send_update(client_id, "timeline_update", {
                "timestamp": datetime.utcnow().strftime("%H:%M:%S"),
                "step": step,
                "status": status,
                "agent": agent,
                "data": data or {},
            })

    async def _run_agent(self, agent_name: str, task: str, context: Dict[str, Any],
                          db: Session, ws_manager=None, client_id: str = None) -> AgentResult:
        agent = self.agents.get(agent_name)
        if not agent:
            return AgentResult(
                agent=agent_name, success=False,
                summary=f"Agent '{agent_name}' not found", error="Unknown agent"
            )

        await self._send_ws_update(ws_manager, client_id,
                                    f"{agent_name.title()} agent activated: {task[:60]}",
                                    "running", agent_name)
        try:
            result = await agent.execute(task, context, db)
            await self._send_ws_update(ws_manager, client_id,
                                        f"{agent_name.title()} agent completed",
                                        "done", agent_name, {"summary": result.summary})
            return result
        except Exception as e:
            await self._send_ws_update(ws_manager, client_id,
                                        f"{agent_name.title()} agent failed: {str(e)}",
                                        "failed", agent_name)
            return AgentResult(agent=agent_name, success=False,
                               summary=f"Error: {str(e)}", error=str(e))

    async def process_command(
        self,
        command: str,
        user_id: int,
        db: Session,
        ws_manager=None,
        client_id: str = None,
    ) -> Dict[str, Any]:
        context = {"user_id": user_id}
        timeline: List[Dict[str, Any]] = []

        def record_step(agent_label: str, message: str, status: str = "done", data: dict = None):
            timeline.append({
                "timestamp": datetime.utcnow().strftime("%H:%M:%S"),
                "agent": agent_label,
                "message": message,
                "status": status,
                "data": data or {},
            })

        record_step("System", f"Request received: '{command}'", "done")

        # Log execution start
        await self._send_ws_update(ws_manager, client_id,
                                    "ALTOS CORE initializing...", "running", "executive")

        # Record execution in DB
        exec_record = models.AgentExecution(
            user_id=user_id,
            agent_name="altos-core",
            command=command,
            status="running",
        )
        db.add(exec_record)
        db.flush()

        # Step 1: Executive agent plans
        await self._send_ws_update(ws_manager, client_id,
                                    "Executive AI analyzing command...", "running", "executive")
        exec_agent: ExecutiveAgent = self.agents["executive"]
        plan_result = await exec_agent.execute(command, context, db)
        agent_tasks = plan_result.data.get("plan", [])

        record_step("Executive", f"Intent analyzed. Planned {len(agent_tasks)} specialized agent tasks.", "done")
        await self._send_ws_update(ws_manager, client_id,
                                    f"Execution plan created: {len(agent_tasks)} agent tasks",
                                    "done", "executive")

        # Step 2: Dispatch specialized agents
        await self._send_ws_update(ws_manager, client_id,
                                    f"Dispatching {len(agent_tasks)} specialized agents...",
                                    "running", "executive")

        async def run_task(task_data):
            return await self._run_agent(
                task_data.get("agent", "productivity"),
                task_data.get("task", command),
                {**context, **task_data.get("context", {})},
                db, ws_manager, client_id
            )

        valid_results = []
        for t in agent_tasks:
            try:
                res = await run_task(t)
                valid_results.append(res)
                record_step(res.agent.title(), res.summary, "done" if res.success else "failed")
            except Exception as e:
                err_res = AgentResult(
                    agent=t.get("agent", "unknown"),
                    success=False,
                    summary=str(e),
                    error=str(e),
                )
                valid_results.append(err_res)
                record_step(err_res.agent.title(), err_res.summary, "failed")

        # Step 3: Handle approval requests for risky actions (deduplicated)
        approval_ids = []
        for result in valid_results:
            if result.requires_approval and result.approval_level >= 2:
                for action in result.actions:
                    if action.get("requires_approval"):
                        existing_req = (
                            db.query(models.ApprovalRequest)
                            .filter(
                                models.ApprovalRequest.user_id == user_id,
                                models.ApprovalRequest.action_type == action.get("type", "unknown"),
                                models.ApprovalRequest.description == action.get("description", ""),
                                models.ApprovalRequest.status == "pending",
                            )
                            .first()
                        )
                        if existing_req:
                            approval_ids.append(existing_req.id)
                            continue
                        approval = models.ApprovalRequest(
                            user_id=user_id,
                            action_type=action.get("type", "unknown"),
                            description=action.get("description", ""),
                            payload=action,
                            risk_level=action.get("approval_level", result.approval_level),
                            status="pending",
                        )
                        db.add(approval)
                        db.flush()
                        approval_ids.append(approval.id)

        if approval_ids:
            record_step("Approvals", f"Queued {len(approval_ids)} action(s) requiring human approval.", "done")

        # Step 4: Generate consolidated summary
        await self._send_ws_update(ws_manager, client_id,
                                    "Generating executive summary...", "running", "executive")

        results_summary = [
            {"agent": r.agent, "summary": r.summary, "success": r.success}
            for r in valid_results
        ]
        executive_summary = await exec_agent.generate_summary(results_summary, command)

        # Step 5: Log activity
        activity = models.ActivityLog(
            user_id=user_id,
            event_type="command_executed",
            description=f"Command: {command[:200]}",
            event_metadata={
                "command": command,
                "agents_used": [t.get("agent") for t in agent_tasks],
                "approval_requests": approval_ids,
            },
        )
        db.add(activity)

        # Update execution record
        exec_record.status = "completed"
        exec_record.completed_at = datetime.utcnow()
        exec_record.result = {
            "summary": executive_summary,
            "agents_executed": len(valid_results),
            "approval_requests": approval_ids,
        }

        db.commit()

        record_step("Executive", "Final consolidated report generated.", "done")
        await self._send_ws_update(ws_manager, client_id,
                                    "ALTOS execution complete ✓", "done", "executive",
                                    {"summary": executive_summary})

        return {
            "execution_id": exec_record.id,
            "command": command,
            "summary": executive_summary,
            "timeline": timeline,
            "results": [
                {
                    "agent": r.agent,
                    "success": r.success,
                    "summary": r.summary,
                    "data": r.data,
                    "actions": r.actions,
                    "demo": r.demo,
                }
                for r in valid_results
            ],
            "approval_requests": approval_ids,
            "agents_used": len(valid_results),
            "demo": any(r.demo for r in valid_results),
        }

    def get_all_agents_info(self) -> List[Dict[str, Any]]:
        return [agent.get_info() for agent in self.agents.values()]


# Singleton
altos_core = AltosCore()
