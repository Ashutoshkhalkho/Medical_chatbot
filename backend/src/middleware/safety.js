// Ultra-fast safety string validation checking for critical medical emergency tokens
export function safetyCheckMiddleware(req, res, next) {
  try {
    const { messages } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return next();
    }

    // Capture the latest user query
    const latestMessage = messages[messages.length - 1];
    if (!latestMessage || latestMessage.role !== "user") {
      return next();
    }

    const queryText = (latestMessage.text || "").toLowerCase().trim();

    // Critical clinical emergency tokens
    const emergencyTokens = [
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
    ];

    const hasEmergencyToken = emergencyTokens.some((token) =>
      queryText.includes(token)
    );

    if (hasEmergencyToken) {
      console.warn(`[SAFETY TRIGGER] Critical token matched in query: "${queryText}"`);
      // Attach metadata to request indicating crisis status
      req.isEmergency = true;
    }

    next();
  } catch (error) {
    console.error("[SAFETY MIDDLEWARE ERROR]", error);
    next(); // Fallback to normal execution if check fails
  }
}
