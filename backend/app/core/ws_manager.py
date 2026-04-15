from fastapi import WebSocket, WebSocketDisconnect
from typing import Dict, List

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}

    async def connect(self, user_id: str, websocket: WebSocket):
        """Accepts the WebSocket connection and stores it."""
        await websocket.accept()
        self.active_connections[user_id] = websocket

    def disconnect(self, user_id: str):
        """Removes the connection from the active connections dictionary."""
        if user_id in self.active_connections:
            del self.active_connections[user_id]

    async def send_to_user(self, user_id: str, message: dict):
        """Sends a JSON message to a specific user if they are online."""
        if user_id in self.active_connections:
            websocket = self.active_connections[user_id]
            try:
                await websocket.send_json(message)
            except (WebSocketDisconnect, Exception):
                # Silently catch the exception and remove the broken connection
                self.disconnect(user_id)

    async def broadcast(self, message: dict):
        """Broadcasts a JSON message to all connected users, removing any that fail."""
        # Convert dictionary keys to a list to avoid runtime errors if size changes during iteration
        for user_id in list(self.active_connections.keys()):
            websocket = self.active_connections[user_id]
            try:
                await websocket.send_json(message)
            except (WebSocketDisconnect, Exception):
                self.disconnect(user_id)

    def is_online(self, user_id: str) -> bool:
        """Returns True if the user_id belongs to an active connection."""
        return user_id in self.active_connections

    def get_online_user_ids(self) -> list[str]:  # using list[str] as requested
        """Returns a list of all currently connected user_id strings."""
        return list(self.active_connections.keys())

manager = ConnectionManager()
