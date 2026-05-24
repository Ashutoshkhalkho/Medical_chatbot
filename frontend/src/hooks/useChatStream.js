import { useState, useCallback } from "react";

export default function useChatStream() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (textToSend, options = {}) => {
    if (!textToSend.trim()) return;

    const userMsg = {
      id: `m-${Date.now()}-user`,
      role: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsLoading(true);

    const assistantMsgId = `m-${Date.now()}-ashu`;
    const assistantMsg = {
      id: assistantMsgId,
      role: "model",
      text: "",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.map(m => ({ role: m.role, text: m.text })),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Server connection failed.");
      }

      // Check content-type to see if it's SSE or normal JSON
      const contentType = response.headers.get("content-type") || "";
      if (contentType.includes("text/event-stream")) {
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let done = false;
        let streamedText = "";

        while (!done) {
          const { value, done: doneReading } = await reader.read();
          done = doneReading;
          if (value) {
            const chunk = decoder.decode(value, { stream: !done });
            const lines = chunk.split("\n");
            
            for (const line of lines) {
              const trimmed = line.trim();
              if (trimmed === "") continue;
              
              if (trimmed.startsWith("data: ")) {
                const rawData = trimmed.slice(6);
                if (rawData === "[DONE]") {
                  done = true;
                  break;
                }
                try {
                  const data = JSON.parse(rawData);
                  if (data.text) {
                    streamedText += data.text;
                    setMessages((prev) =>
                      prev.map((m) =>
                        m.id === assistantMsgId ? { ...m, text: streamedText } : m
                      )
                    );
                  }
                } catch (e) {
                  // Ignore incomplete JSON chunks or comments
                }
              }
            }
          }
        }

        if (options.onSuccess) {
          options.onSuccess(streamedText);
        }
      } else {
        // Fallback for direct JSON response
        const data = await response.json();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, text: data.text } : m
          )
        );
        if (options.onSuccess) {
          options.onSuccess(data.text);
        }
      }
    } catch (err) {
      console.error("Connection Error:", err);
      const errorMsg = `Oh, I'm really sorry, but I'm having a little trouble connecting with my medical references right now. 

It tells me: *"${err.message || "Unstable connection established"}"*. Could you try sending that message again? I want to make sure you get the support you need.`;
      
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, id: `${assistantMsgId}-error`, text: errorMsg } : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  return {
    messages,
    setMessages,
    isLoading,
    sendMessage,
  };
}
