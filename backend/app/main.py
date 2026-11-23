from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.db import pool
from app.routers import clients, feedback, health

@asynccontextmanager
async def lifespan(app: FastAPI):
    pool.open()
    yield
    pool.close()

app = FastAPI(title="STR Search API", lifespan=lifespan)
app.include_router(health.router)
app.include_router(clients.router)
app.include_router(feedback.router)