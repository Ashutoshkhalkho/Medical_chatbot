import { langchainService } from "../services/langchain.js";
import { memoryService } from "../services/memory.js";

export async function handleChatRequest(req, res) {
  try {
    const { messages, sessionId } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({
        error: "Invalid payload: messages must be an array of chat messages."
      });
    }

    const latestUserMsg = messages[messages.length - 1]?.text || "";

    // 1. If safety middleware tagged this as an emergency, return immediate emergency guidance
    if (req.isEmergency) {
      const emergencyReply = `**IMMEDIATE EMERGENCY WARNING:** 

It sounds like you may be experiencing symptoms that require urgent medical attention. **Please stop typing and call emergency services immediately (911 in the US, 112 in Europe, 108 in India)**, or proceed to the nearest emergency department. 

Do not wait for further responses. Seconds count in a medical crisis.`;

      // Set headers for standard SSE stream to match useChatStream expectation
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      res.write(`data: ${JSON.stringify({ text: emergencyReply })}\n\n`);
      res.write("data: [DONE]\n\n");
      res.end();
      return;
    }

    // 2. Set up SSE Headers for real-time streaming
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    // Clear buffer headers
    res.flushHeaders();

    // 3. Keep connection alive by sending regular heartbeats
    const heartbeatInterval = setInterval(() => {
      res.write(": keep-alive ping\n\n");
    }, 15000);

    let finalReply = "";

    try {
      // 4. Generate RAG streaming output
      await langchainService.generateStreamingResponse(messages, null, (token) => {
        finalReply += token;
        res.write(`data: ${JSON.stringify({ text: token })}\n\n`);
      });

      // 5. Append exchange to conversational history cache
      if (sessionId) {
        memoryService.addMessage(sessionId, "user", latestUserMsg);
        memoryService.addMessage(sessionId, "model", finalReply);
      }
    } catch (streamError) {
      console.error("[STREAM GENERATION ERROR]", streamError);
      const streamErrorMsg = `\n\n*Connection with medical references interrupted: "${streamError.message || "Intermittent Stream Failure"}"*`;
      res.write(`data: ${JSON.stringify({ text: streamErrorMsg })}\n\n`);
    } finally {
      clearInterval(heartbeatInterval);
      res.write("data: [DONE]\n\n");
      res.end();
    }
  } catch (error) {
    console.error("[CHAT CONTROLLER EXCEPTION]", error);
    res.status(500).json({
      error: error.message || "A critical exception occurred while handling chat connection."
    });
  }
}
