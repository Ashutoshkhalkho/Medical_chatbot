// In-memory session history manager with hook stubs for Redis integration
class SessionMemoryCache {
  constructor() {
    this.cache = new Map();
    this.maxHistoryLength = 10; // Keep last 10 messages for context window
  }

  // Get session history
  getHistory(sessionId) {
    const activeSession = sessionId || "default-session";
    if (!this.cache.has(activeSession)) {
      this.cache.set(activeSession, []);
    }
    return this.cache.get(activeSession);
  }

  // Add message to session
  addMessage(sessionId, role, text) {
    const activeSession = sessionId || "default-session";
    const history = this.getHistory(activeSession);
    
    history.push({
      role: role === "user" ? "user" : "model",
      text,
      timestamp: new Date()
    });

    // Roll history to avoid context window explosion
    if (history.length > this.maxHistoryLength) {
      this.cache.set(activeSession, history.slice(-this.maxHistoryLength));
    }
  }

  // Clear session history
  clear(sessionId) {
    const activeSession = sessionId || "default-session";
    this.cache.set(activeSession, []);
  }
}

const memoryCache = new SessionMemoryCache();

export const memoryService = {
  getMemory: (sessionId) => {
    return memoryCache.getHistory(sessionId);
  },
  
  addMessage: (sessionId, role, text) => {
    memoryCache.addMessage(sessionId, role, text);
  },
  
  clearMemory: (sessionId) => {
    memoryCache.clear(sessionId);
  },

  // Ready-to-connect hook for Redis transition
  connectRedis: async (redisClient) => {
    console.log("[Memory Service] Ready for Redis connection hook.");
  }
};
