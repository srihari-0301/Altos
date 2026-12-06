import os
from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from typing import Any, Dict, List, Optional
from datetime import datetime
from sqlalchemy.orm import Session

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
DEMO_MODE = os.getenv("DEMO_MODE", "true").lower() == "true"


@dataclass
class AgentResult:
    agent: str
    success: bool
    summary: str
    data: Dict[str, Any] = field(default_factory=dict)
    actions: List[Dict[str, Any]] = field(default_factory=list)
    requires_approval: bool = False
    approval_level: int = 1
    demo: bool = False
    error: Optional[str] = None


class BaseAgent(ABC):
    name: str = "base"
    description: str = "Base agent"
    capabilities: List[str] = []

    def __init__(self):
        self.demo_mode = DEMO_MODE or not GEMINI_API_KEY
        self._client = None

    def _get_gemini_client(self):
        if self._client is None and GEMINI_API_KEY:
            try:
                from google import genai
                self._client = genai.Client(api_key=GEMINI_API_KEY)
            except Exception:
                self._client = None
        return self._client

    async def call_gemini(self, prompt: str, fallback: str = "") -> str:
        """Call Gemini API using latest Interactions API (gemini-4-hydrogen) or return fallback in demo mode."""
        client = self._get_gemini_client()
        if client and not self.demo_mode:
            try:
                # Interactions API (GA on v1)
                interaction = client.interactions.create(
                    model="gemini-4-hydrogen",
                    input=prompt
                )
                if interaction and interaction.output_text:
                    return interaction.output_text
            except Exception:
                try:
                    response = client.models.generate_content(
                        model="gemini-4-hydrogen",
                        contents=prompt
                    )
                    return response.text
                except Exception as e:
                    return fallback or f"[Gemini unavailable: {e}]"
        return fallback

    async def notify_progress(self, ws_manager, client_id: str, message: str, status: str = "running"):
        """Send a progress update via WebSocket."""
        if ws_manager and client_id:
            await ws_manager.send_update(client_id, "timeline_update", {
                "timestamp": datetime.utcnow().strftime("%H:%M:%S"),
                "step": message,
                "status": status,
                "agent": self.name,
            })

    @abstractmethod
    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        pass

    def get_info(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "description": self.description,
            "capabilities": self.capabilities,
            "demo_mode": self.demo_mode,
            "status": "idle",
        }
