from fastapi import APIRouter, Depends, HTTPException

from app.db import get_conn
from app.schemas import FeedbackIn, FeedbackOut
from app.signal_store import refresh_client

router = APIRouter()


def require_client_and_deal(conn, client_id: str, deal_id: str) -> None:
    if conn.execute("SELECT 1 FROM clients WHERE id = %s", (client_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Client not found")
    if conn.execute("SELECT 1 FROM deals WHERE id = %s", (deal_id,)).fetchone() is None:
        raise HTTPException(status_code=404, detail="Deal not found")


@router.post("/feedback", status_code=201, response_model=FeedbackOut)
def create_feedback(feedback: FeedbackIn, conn=Depends(get_conn)):
    require_client_and_deal(conn, feedback.client_id, feedback.deal_id)
    conn.execute(
        "DELETE FROM feedback WHERE client_id = %s AND deal_id = %s",
        (feedback.client_id, feedback.deal_id),
    )
    saved = conn.execute(
        """
        INSERT INTO feedback (client_id, deal_id, reaction, comment, created_at)
        VALUES (%s, %s, %s, %s, CURRENT_DATE)
        RETURNING id, client_id, deal_id, reaction, comment, created_at
        """,
        (feedback.client_id, feedback.deal_id, feedback.reaction, feedback.comment),
    ).fetchone()
    # Part B: read the client's words again so the new comment shapes their notes
    refresh_client(conn, feedback.client_id)
    return saved


@router.delete("/feedback/{feedback_id}", status_code=204)
def delete_feedback(feedback_id: int, conn=Depends(get_conn)) -> None:
    deleted = conn.execute("DELETE FROM feedback WHERE id = %s RETURNING id", (feedback_id,)).fetchone()
    if deleted is None:
        raise HTTPException(status_code=404, detail="Feedback not found")


@router.delete("/clients/{client_id}/deals/{deal_id}/feedback", status_code=204)
def clear_reaction(client_id: str, deal_id: str, conn=Depends(get_conn)) -> None:
    require_client_and_deal(conn, client_id, deal_id)
    conn.execute("DELETE FROM feedback WHERE client_id = %s AND deal_id = %s", (client_id, deal_id))
