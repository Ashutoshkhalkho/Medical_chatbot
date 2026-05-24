import fs from "fs";
import path from "path";

// Simple, robust in-memory vector store simulation
class MiniVectorStore {
  constructor() {
    this.documents = [];
  }

  addDocument(text, metadata) {
    this.documents.push({ text, metadata });
  }

  // Pure JS semantic TF-IDF overlap search to avoid complex binary modules
  search(query, k = 2) {
    if (!query) return [];
    
    const queryTokens = this.tokenize(query);
    const scoredDocs = this.documents.map((doc) => {
      const docTokens = this.tokenize(doc.text);
      let matchCount = 0;
      
      // Calculate token overlap score
      queryTokens.forEach((token) => {
        if (docTokens.has(token)) {
          matchCount += 1;
        }
      });

      // Normalize by document size log to avoid favoring long docs excessively
      const score = matchCount / (1 + Math.log(1 + docTokens.size));
      return { doc, score };
    });

    // Sort by score descending and return top K
    return scoredDocs
      .sort((a, b) => b.score - a.score)
      .slice(0, k)
      .map((item) => item.doc);
  }

  tokenize(text) {
    return new Set(
      text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .split(/\s+/)
        .filter((t) => t.length > 2)
    );
  }
}

const store = new MiniVectorStore();

export function initializeVectorStore() {
  try {
    const dataPath = path.join(process.cwd(), "backend", "data", "medical_knowledge.pdf");
    
    // Read pdf/text clinical reference
    if (fs.existsSync(dataPath)) {
      const rawContent = fs.readFileSync(dataPath, "utf8");
      
      // Parse by clinical topic markers
      const sections = rawContent.split("=== CLINICAL TOPIC:");
      sections.forEach((section) => {
        const trimmed = section.trim();
        if (trimmed.length > 0) {
          const lines = trimmed.split("\n");
          const topicName = lines[0].trim();
          const content = lines.slice(1).join("\n").trim();
          
          store.addDocument(content, {
            topic: topicName,
            source: "medical_knowledge.pdf"
          });
        }
      });
      console.log(`[RAG VectorStore] Successfully indexed ${store.documents.length} clinical database sections.`);
    } else {
      console.warn(`[RAG VectorStore] Database file not found at ${dataPath}. Creating in-memory default clinical records.`);
      // Seeding in-memory records directly as fallback
      seedDefaultStore();
    }
  } catch (error) {
    console.error("[RAG VectorStore] Initialization error:", error);
    seedDefaultStore();
  }
}

function seedDefaultStore() {
  store.addDocument(
    "Fatigue triggers include: sleep hygiene issues (lack of sleep, fragmented schedules, blue-light before bed), nutritional insufficiency (dehydration, iron anemia, Vitamin D/B12 crashes), and chronic cortisol stress/burnout. Monitor fatigue duration: acute (<1mo), subacute (1-6mo), chronic (>6mo). Red flags: sudden weight loss, night sweats, localized pain.",
    { topic: "UNDERSTANDING FATIGUE", source: "in-memory-seed" }
  );
  store.addDocument(
    "Tension headaches feel like a tight band around forehead or neck. Benign triggers: poor posture, dehydration (sip 250ml water), stress, jaw clenching. Relief tips: cool compress for 10-15 mins, neck stretches, LI4 acupressure. Red flags: sudden thunderclap onset, fever, slurred speech, confusion.",
    { topic: "TENSION HEADACHES", source: "in-memory-seed" }
  );
  store.addDocument(
    "Grade 1 muscle strain (pulled muscle) involves minor tears causing soreness but allows walking. Implement standard R.I.C.E protocol: Rest (avoid jogging), Ice (cold pack 15-20 min every 2-3 hours), Compression (elastic wrap), Elevation. Red flags: complete inability to bear weight, cracking sounds, numbness.",
    { topic: "BENIGN MUSCLE STRAIN", source: "in-memory-seed" }
  );
}

export const vectorStore = {
  getRetriever: () => {
    return {
      getRelevantDocuments: async (query) => {
        // Expose matching documents async
        return store.search(query, 2);
      }
    };
  }
};
