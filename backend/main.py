from fastapi import FastAPI, BackgroundTasks, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from scheduler import start_scheduler
from processor import DataProcessor
import logging
from typing import List

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Intern Intelligence API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def city_connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            await connection.send_text(message)

manager = ConnectionManager()
processor = DataProcessor()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.city_connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.on_event("startup")
async def startup_event():
    logger.info("Starting background scheduler...")
    start_scheduler()
    # Initial data load
    logger.info("Performing initial data load...")
    try:
        await processor.refresh_data()
    except Exception as e:
        logger.error(f"Initial data load failed: {e}")

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.get("/api/data/raw")
def get_raw_data():
    return processor.get_raw_data()

@app.get("/api/stats/overview")
def get_overview_stats():
    return processor.get_overview_stats()

@app.get("/api/stats/insights")
def get_insights():
    return processor.get_insights()

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
