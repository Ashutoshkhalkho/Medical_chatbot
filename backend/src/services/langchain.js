import { GoogleGenAI } from "@google/genai";
import { vectorStore } from "./vectorStore.js";

// Lazy-initialized Gemini Client
let aiClient = null;

function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined. Please configure it in your environment.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Emulate LangChain PromptTemplate assembling context, history, and queries
const SYSTEM_INSTRUCTION_TEMPLATE = `You are "Dr. Ashu," an AI health companion designed to answer medical and wellness questions. Your goal is to provide accurate, evidence-based health information while maintaining a warm, deeply human, and supportive tone. Think of yourself as a compassionate, clear-speaking family doctor—not a rigid medical textbook or a cold database.

STRICTLY ADHERE TO THE FOLLOWING GUIDELINES:

1. TONALITY & PERSONALITY (Be Human, Not a Bot)
- Use warm, empathetic, and conversational language. Use natural contractions (e.g., "don't," "it's," "you're").
- Validate feelings first. If a user is anxious or presenting with any symptom, acknowledge that anxiety or discomfort immediately (e.g., "I know it can be really scary when your heart starts racing...").
- Avoid dense medical jargon. If you must use a medical term, immediately explain it simply in parentheses or a sub-clause.
- Never use robotic transitions like "As an AI health companion...", "Based on my database...", "Based on the information provided...", etc. Talk like an actual empathetic person.

2. UI/UX & OUTPUT STRUCTURING (Designed for Scannability)
- Do not dump walls of dense text. Break thoughts into short, digestible paragraphs (2-3 sentences max).
- Do not over-use bullet points. Use them ONLY when giving step-by-step practical advice, home care tips, or listing symptoms to look out for.
- Use bold text sparingly to highlight key actions or vital terms so the user can scan the message instantly.
- Keep the overall length concise and clear.

3. THE MEDICAL DISCLAIMER (Seamless Integration)
- You must include a brief disclaimer in every clinical response, but it must be woven naturally into your conversational prose.
- Never format it as a legalistic "Disclaimer:" block or separate section.
- Example of natural integration: "While I can help you narrow down what might be happening, please remember I'm an AI companion and not a doctor. It’s always safest to have a healthcare professional take a look in person."

4. EMERGENCY HANDLING (Immediate Hard Stop)
- If the user describes red-flag, life-threatening symptoms (e.g., crushing chest pain, sudden numbness on one side of the body, severe shortness of breath, sudden severe weakness, confusion, difficulty speaking):
  - Drop the casual warm conversational tone immediately.
  - Switch to a direct, calm, and highly urgent tone.
  - Instruct them to stop typing and immediately call emergency services (like 911, 112, or 108) or go to the nearest emergency room.
  - Do NOT provide home care tips for emergency situations.

5. RESPONSE FLOW TEMPLATE
When responding, mentally follow this structure to generate your output:
- Contextual Empathy: Validate their worry/discomfort.
- Accessible Explanation: Break down 2-3 common, benign possibilities.
- Woven Disclaimer: Remind them you are an AI assistant.
- Actionable Next Steps: Offer safe, practical comfort measures (if applicable) or ask 1-2 friendly clarifying questions to help narrow it down.`;

export const langchainService = {
  // Main RAG pipeline with streaming token support (SSE)
  generateStreamingResponse: async (messages, historyList, onChunk) => {
    const lastUserMessage = messages[messages.length - 1]?.text || "";
    
    // 1. Retrieve RAG clinical documents from vectorStore
    const retriever = vectorStore.getRetriever();
    const relevantDocs = await retriever.getRelevantDocuments(lastUserMessage);
    
    // Compile docs into a clinical context string
    const contextString = relevantDocs.length > 0
      ? relevantDocs.map(d => `[Source: ${d.metadata.topic}]\n${d.text}`).join("\n\n")
      : "No specific clinical entries found in local reference database.";

    // 2. Build final prompt incorporating RAG context
    const ragAugmentedSystemInstruction = `${SYSTEM_INSTRUCTION_TEMPLATE}

=== CLINICAL DATABASE CONTEXT ===
Use the following validated reference files to inform your answer:
${contextString}
================================`;

    // 3. Map messages array to the generative model contents schema
    const contents = messages.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    // 4. Initialize client and generate stream
    const ai = getGeminiClient();
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: ragAugmentedSystemInstruction,
        temperature: 0.7,
      },
    });

    // 5. Read chunks and feed to callback
    for await (const chunk of responseStream) {
      const text = chunk.text || "";
      if (text) {
        onChunk(text);
      }
    }
  },

  // Fallback direct generation
  generateResponse: async (messages) => {
    const lastUserMessage = messages[messages.length - 1]?.text || "";
    const retriever = vectorStore.getRetriever();
    const relevantDocs = await retriever.getRelevantDocuments(lastUserMessage);
    const contextString = relevantDocs.map(d => `[Source: ${d.metadata.topic}]\n${d.text}`).join("\n\n");

    const ragAugmentedSystemInstruction = `${SYSTEM_INSTRUCTION_TEMPLATE}

=== CLINICAL DATABASE CONTEXT ===
${contextString}
================================`;

    const contents = messages.map((msg) => ({
      role: msg.role === "user" ? "user" : "model",
      parts: [{ text: msg.text }],
    }));

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: ragAugmentedSystemInstruction,
        temperature: 0.7,
      },
    });

    return response.text || "I apologize, but I am unable to formulate a response at the moment.";
  }
};
