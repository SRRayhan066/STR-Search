from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, field_validator

from app.db import get_conn

router = APIRouter()


class FeedbackIn(BaseModel):
    client_id: str
    deal_id: str
    reaction: Literal["up", "down"]
    comment: str | None = None

    @field_validator("comment")
    @classmethod
    def blank_comment_is_none(cls, comment: str | None) -> str | None:
        if comment is None:
            return None
        comment = comment.strip()
        return comment or None


@router.post("/feedback", status_code=201)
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
