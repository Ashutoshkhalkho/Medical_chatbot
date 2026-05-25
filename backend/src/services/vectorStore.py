import os
import re
import math

class MiniVectorStore:
    def __init__(self):
        self.documents = []

    def add_document(self, text, metadata):
        self.documents.append({"text": text, "metadata": metadata})

    def tokenize(self, text):
        # Convert to lower, strip punctuation, split into unique words of length > 2
        clean_text = re.sub(r'[^a-z0-9\s]', '', text.lower())
        tokens = set(t for t in clean_text.split() if len(t) > 2)
        return tokens

    def search(self, query, k=2):
        if not query:
            return []
        
        query_tokens = self.tokenize(query)
        scored_docs = []
        
        for doc in self.documents:
            doc_tokens = self.tokenize(doc["text"])
            match_count = sum(1 for token in query_tokens if token in doc_tokens)
            
            # TF-IDF overlap scoring logic
            score = match_count / (1.0 + math.log(1.0 + len(doc_tokens)))
            scored_docs.append((doc, score))
            
        # Sort by score descending and return top K
        scored_docs.sort(key=lambda item: item[1], reverse=True)
        return [item[0] for item in scored_docs[:k]]

# Global store instance
_store = MiniVectorStore()

def initialize_vector_store():
    try:
        # Build path to medical knowledge
        data_path = os.path.join(os.getcwd(), "backend", "data", "medical_knowledge.pdf")
        
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                raw_content = f.read()
                
            # Parse sections by clinical topic
            sections = raw_content.split("=== CLINICAL TOPIC:")
            for section in sections:
                trimmed = section.strip()
                if trimmed:
                    lines = trimmed.split("\n")
                    topic_name = lines[0].strip()
                    content = "\n".join(lines[1:]).strip()
                    
                    _store.add_document(content, {
                        "topic": topic_name,
                        "source": "medical_knowledge.pdf"
                    })
            print(f"[RAG VectorStore] Python engine indexed {len(_store.documents)} clinical database sections.")
        else:
            print(f"[RAG VectorStore] WARNING: Database file not found at {data_path}. Initializing with seed records.")
            seed_default_store()
    except Exception as e:
        print(f"[RAG VectorStore] Initialization error: {e}")
        seed_default_store()

def seed_default_store():
    _store.add_document(
        "Fatigue triggers include: sleep hygiene issues (lack of sleep, fragmented schedules, blue-light before bed), nutritional insufficiency (dehydration, iron anemia, Vitamin D/B12 crashes), and chronic cortisol stress/burnout. Monitor fatigue duration: acute (<1mo), subacute (1-6mo), chronic (>6mo). Red flags: sudden weight loss, night sweats, localized pain.",
        {"topic": "UNDERSTANDING FATIGUE", "source": "in-memory-seed"}
    )
    _store.add_document(
        "Tension headaches feel like a tight band around forehead or neck. Benign triggers: poor posture, dehydration (sip 250ml water), stress, jaw clenching. Relief tips: cool compress for 10-15 mins, neck stretches, LI4 acupressure. Red flags: sudden thunderclap onset, fever, slurred speech, confusion.",
        {"topic": "TENSION HEADACHES", "source": "in-memory-seed"}
    )
    _store.add_document(
        "Grade 1 muscle strain (pulled muscle) involves minor tears causing soreness but allows walking. Implement standard R.I.C.E protocol: Rest (avoid jogging), Ice (cold pack 15-20 min every 2-3 hours), Compression (elastic wrap), Elevation. Red flags: complete inability to bear weight, cracking sounds, numbness.",
        {"topic": "BENIGN MUSCLE STRAIN", "source": "in-memory-seed"}
    )

class PythonRetriever:
    def get_relevant_documents(self, query):
        return _store.search(query, 2)

# Expose retriever config API
vector_store = {
    "get_retriever": lambda: PythonRetriever()
}
