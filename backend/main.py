"""ALTOS - AI Personal Chief of Staff FastAPI Server."""
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from database import init_db, SessionLocal
from demo_data import seed_demo_data
from websocket_manager import manager

from routers import (
    auth_router,
    command_router,
    agents_router,
    emails_router,
    calendar_router,
    financial_router,
    tasks_router,
    approvals_router,
    dashboard_router,
    notifications_router,
    documents_router,
    activity_router,
    settings_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: initialize database and seed demo data
    print("Initializing ALTOS database...")
    init_db()
    db = SessionLocal()
    try:
        print("Seeding realistic demo data...")
        seed_demo_data(db)
        print("Demo data successfully loaded.")
    except Exception as e:
        print(f"Error seeding demo data: {e}")
    finally:
        db.close()
    yield
    print("Shutting down ALTOS server.")


app = FastAPI(
    title="ALTOS – AI Personal Chief of Staff",
    description="Multi-agent orchestration platform for autonomous personal life management.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth_router.router)
app.include_router(command_router.router)
app.include_router(agents_router.router)
app.include_router(emails_router.router)
app.include_router(calendar_router.router)
app.include_router(financial_router.router)
app.include_router(tasks_router.router)
app.include_router(approvals_router.router)
app.include_router(dashboard_router.router)
app.include_router(notifications_router.router)
app.include_router(documents_router.router)
app.include_router(activity_router.router)
app.include_router(settings_router.router)


@app.get("/")
def root():
    return {
        "project": "ALTOS",
        "tagline": "One AI. Multiple Experts. Your Entire Life Managed.",
        "status": "online",
        "version": "1.0.0",
        "docs_url": "/docs",
        "agents": 8,
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


# Live execution telemetry WebSocket
@app.websocket("/ws/{client_id}")
async def websocket_endpoint(websocket: WebSocket, client_id: str):
    await manager.connect(client_id, websocket)
    try:
        while True:
            # Keep connection open and receive any client pings
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(client_id)
    except Exception:
        manager.disconnect(client_id)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
