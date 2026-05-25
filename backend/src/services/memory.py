from datetime import datetime

class SessionMemoryCache:
    def __init__(self):
        self.cache = {}
        self.max_history_length = 10  # Keep last 10 exchanges for context

    def get_history(self, session_id):
        active_session = session_id or "default-session"
        if active_session not in self.cache:
            self.cache[active_session] = []
        return self.cache[active_session]

    def add_message(self, session_id, role, text):
        active_session = session_id or "default-session"
        history = self.get_history(active_session)
        
        history.append({
            "role": "user" if role == "user" else "model",
            "text": text,
            "timestamp": datetime.now()
        })
        
        # Keep history rolled to the maximum window limit
        if len(history) > self.max_history_length:
            self.cache[active_session] = history[-self.max_history_length:]

    def clear(self, session_id):
        active_session = session_id or "default-session"
        self.cache[active_session] = []

# Instantiate memory service
_memory_cache = SessionMemoryCache()

memory_service = {
    "get_memory": lambda session_id: _memory_cache.get_history(session_id),
    "add_message": lambda session_id, role, text: _memory_cache.add_message(session_id, role, text),
    "clear_memory": lambda session_id: _memory_cache.clear(session_id),
    "connect_redis": lambda redis_client: print("[Memory Service] Ready for Redis connection hook in Python.")
}
