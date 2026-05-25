from pydantic import BaseModel
from typing import List

# Pydantic schema validation for incoming chat payload
class MessageItem(BaseModel):
    role: str
    text: str

class ChatPayload(BaseModel):
    messages: List[MessageItem]
    sessionId: str = None

def perform_safety_check(payload: ChatPayload) -> bool:
    try:
        if not payload.messages:
            return False

        # Capture the latest user query
        latest_message = payload.messages[-1]
        if latest_message.role != "user":
            return False

        query_text = (latest_message.text or "").lower().strip()

        # High-severity symptom terms
        emergency_tokens = [
            "chest pain",
            "crushing chest",
            "shortness of breath",
            "sudden numbness",
            "slurred speech",
            "slurred words",
            "difficulty speaking",
            "severe weakness",
            "stroke symptoms",
            "heart attack symptoms",
            "loss of consciousness"
        ]

        has_emergency = any(token in query_text for token in emergency_tokens)
        if has_emergency:
            print(f"[SAFETY TRIGGER] Python engine matched critical symptom: '{query_text}'")
            return True

        return False
    except Exception as e:
        print(f"[SAFETY MIDDLEWARE ERROR] {e}")
        return False
