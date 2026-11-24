from fastapi import APIRouter, Depends, HTTPException

from app.db import get_conn
from app.schemas import FeedbackIn, FeedbackOut

router = APIRouter()


@router.post("/feedback", status_code=201, response_model=FeedbackOut)
def create_feedback(feedback: FeedbackIn, conn=Depends(get_conn)):
    if conn.execute("SELECT 1 FROM clients WHERE id = %s", (feedback.client_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Client not found")
    if conn.execute("SELECT 1 FROM deals WHERE id = %s", (feedback.deal_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Deal not found")

    return conn.execute(
        """
        INSERT INTO feedback (client_id, deal_id, reaction, comment, created_at)
        VALUES (%s, %s, %s, %s, CURRENT_DATE)
        RETURNING id, client_id, deal_id, reaction, comment, created_at
        """,
        (feedback.client_id, feedback.deal_id, feedback.reaction, feedback.comment),
    ).fetchone()
