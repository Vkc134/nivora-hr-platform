import os
from dotenv import load_dotenv
from uuid import UUID

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Query
from jose import jwt, JWTError

from app.models import User
from app.core.ws_manager import manager

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "your-secret-key")
ALGORITHM = os.getenv("ALGORITHM", "HS256")

router = APIRouter()


@router.websocket("")

async def websocket_endpoint(
    websocket: WebSocket,
    token: str = Query(...),
):
    """
    WebSocket endpoint for Nexzibyte real-time updates.

    Clients connect via:
        ws://host/api/ws/?token=<JWT>

    On auth failure the socket is closed with code 1008 (Policy Violation).
    On success a "connected" welcome message is sent and the server
    then listens for incoming frames (ping/keep-alive etc.) until the
    client disconnects.
    """

    # ── 1. JWT Authentication ───────────────────────────────────────────
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: str = payload.get("sub")
        if not user_id:
            raise JWTError("Missing 'sub' claim")
    except JWTError:
        await websocket.close(code=1008)
        return

    # ── 2. User Lookup ──────────────────────────────────────────────────
    try:
        user = await User.find_one(User.id == UUID(user_id))
    except Exception:
        await websocket.close(code=1008)
        return

    if user is None:
        await websocket.close(code=1008)
        return

    # ── 3. Accept & Register Connection ────────────────────────────────
    await manager.connect(str(user.id), websocket)

    # Send immediate welcome/status message so the client knows it's live
    await manager.send_to_user(
        str(user.id),
        {
            "type": "connected",
            "message": "Connected to Nexzibyte live updates",
        },
    )

    # ── 4. Receive Loop ─────────────────────────────────────────────────
    try:
        while True:
            # Keeps the connection alive; clients may send ping frames
            # or any text (ignored here — pushes are server-initiated).
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(str(user.id))
    except Exception:
        manager.disconnect(str(user.id))
