from typing import Dict, List
from fastapi import WebSocket
import json
import asyncio


class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, client_id: str, websocket: WebSocket):
        await websocket.accept()
        self.active_connections[client_id] = websocket

    def disconnect(self, client_id: str):
        self.active_connections.pop(client_id, None)

    async def send_update(self, client_id: str, update_type: str, data: dict):
        websocket = self.active_connections.get(client_id)
        if websocket:
            try:
                payload = {"type": update_type, **data}
                await websocket.send_text(json.dumps(payload))
            except Exception:
                self.disconnect(client_id)

    async def broadcast(self, message: dict):
        for client_id, websocket in list(self.active_connections.items()):
            try:
                await websocket.send_text(json.dumps(message))
            except Exception:
                self.disconnect(client_id)

    def is_connected(self, client_id: str) -> bool:
        return client_id in self.active_connections


manager = ConnectionManager()
