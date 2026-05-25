from fastapi import APIRouter
from .chat_controller import handle_chat_request
from ..middleware.safety import ChatPayload, perform_safety_check

router = APIRouter()

@router.post("")
@router.post("/")
async def chat_endpoint(payload: ChatPayload):
    # Run safety checking validations on payload content
    is_emergency = perform_safety_check(payload)
    
    # Process SSE streaming responses
    return await handle_chat_request(payload, is_emergency)
