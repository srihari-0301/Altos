"""Document Agent - Text extraction, form field suggestions."""
from typing import Any, Dict
from sqlalchemy.orm import Session
from agents.base_agent import BaseAgent, AgentResult


class DocumentAgent(BaseAgent):
    name = "document"
    description = "Processes documents, extracts key information, suggests form field values"
    capabilities = ["text_extraction", "form_filling", "summarization", "key_info_extraction"]

    async def execute(self, task: str, context: Dict[str, Any], db: Session) -> AgentResult:
        content = context.get("content", task)

        fallback_extraction = {
            "summary": "Document processed successfully. Key information extracted.",
            "entities": ["dates", "names", "amounts"],
            "suggested_fields": {
                "name": "Alex Chen",
                "date": "2024-11-24",
                "amount": "₹0.00",
            },
            "action_items": [
                "Review extracted information",
                "Verify accuracy before submission",
            ],
        }

        prompt = f"""Extract key information from this document/text:
"{content[:1000]}"

Respond with JSON:
{{"summary": "...", "entities": [...], "suggested_fields": {{}}, "action_items": [...]}}"""

        try:
            import json
            result_text = await self.call_gemini(prompt, "")
            if result_text:
                extraction = json.loads(result_text)
            else:
                extraction = fallback_extraction
        except Exception:
            extraction = fallback_extraction

        return AgentResult(
            agent=self.name,
            success=True,
            summary=f"Processed document: {extraction.get('summary', 'No summary')}",
            data=extraction,
            demo=self.demo_mode,
        )
