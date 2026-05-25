import json
from fastapi.responses import StreamingResponse
from ..services.langchain import langchain_service
from ..services.memory import memory_service
from ..middleware.safety import ChatPayload

async def handle_chat_request(payload: ChatPayload, is_emergency: bool):
    async def event_generator():
        # 1. If flagged as emergency, instantly stream warning guidelines
        if is_emergency:
            emergency_reply = (
                "**IMMEDIATE EMERGENCY WARNING:** \n\n"
                "It sounds like you may be experiencing symptoms that require urgent medical attention. "
                "**Please stop typing and call emergency services immediately (911 in the US, 112 in Europe, 108 in India)**, "
                "or proceed to the nearest emergency department. \n\n"
                "Do not wait for further responses. Seconds count in a medical crisis."
            )
            yield f"data: {json.dumps({'text': emergency_reply})}\n\n"
            yield "data: [DONE]\n\n"
            return

        latest_user_text = payload.messages[-1].text if payload.messages else ""
        formatted_messages = [
            {"role": m.role, "text": m.text} for m in payload.messages
        ]
        
        final_reply = ""

        try:
            # 2. Iterate over the LangChain generative streaming generator
            for token in langchain_service.generate_streaming_response(formatted_messages):
                final_reply += token
                yield f"data: {json.dumps({'text': token})}\n\n"
            
            # 3. Cache completed interaction in rolling session histories
            if payload.sessionId:
                memory_service["add_message"](payload.sessionId, "user", latest_user_text)
                memory_service["add_message"](payload.sessionId, "model", final_reply)
                
        except Exception as e:
            print(f"[STREAM GENERATION EXCEPTION] {e}")
            err_msg = f"\n\n*Connection with medical references interrupted: \"{str(e)}\"*"
            yield f"data: {json.dumps({'text': err_msg})}\n\n"
        finally:
            yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")
