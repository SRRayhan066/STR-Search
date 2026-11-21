from fastapi import APIRouter, Depends

from app.db import get_conn

router = APIRouter()

@router.get("/health")
def health(conn = Depends(get_conn)):
    conn.execute("SELECT 1")
    return {"status": "ok"}