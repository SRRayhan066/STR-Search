from fastapi import APIRouter, Depends

from app.db import get_conn
from app.schemas import HealthOut

router = APIRouter()

@router.get("/health", response_model=HealthOut)
def health(conn = Depends(get_conn)):
    conn.execute("SELECT 1")
    return {"status": "ok"}