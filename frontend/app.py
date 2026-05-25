import sys
import os
# Add the parent directory (project root) to sys.path to allow imports from backend
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import streamlit as st
import json
import time
from datetime import datetime
from dotenv import load_dotenv

# Load local environment configs
load_dotenv()

# Import RAG LangChain services
from backend.src.services.langchain import langchain_service
from backend.src.services.memory import memory_service
from backend.src.services.vectorStore import initialize_vector_store
from backend.src.middleware.safety import perform_safety_check, ChatPayload, MessageItem

# Initialize the vector store index once on boot
if "vector_store_initialized" not in st.session_state:
    initialize_vector_store()
    st.session_state.vector_store_initialized = True

# --- Page Configurations ---
st.set_page_config(
    page_title="Dr. Ashu Wellness Assistant",
    page_icon="🩺",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- Custom Premium CSS Theme Styling ---
st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

/* Global overrides */
.stApp {
    font-family: "Inter", sans-serif;
    background-color: #f8fafc;
}

/* Chat bubble styling overrides */
div[data-testid="stChatMessage"] {
    border-radius: 20px !important;
    padding: 1.25rem !important;
    margin-bottom: 1rem !important;
    border: 1px solid #e2e8f0;
    box-shadow: 0 1px 3px rgba(0,0,0,0.02);
}

/* User bubble custom accent background */
div[data-testid="stChatMessage"][data-avatar="user"] {
    background-color: #f0fdfa !important;
    border: 1px solid #ccfbf1 !important;
}

/* Assistant bubble background */
div[data-testid="stChatMessage"][data-avatar="assistant"] {
    background-color: #ffffff !important;
}

/* Sidebar premium branding */
.sidebar-brand {
    font-family: "Space Grotesk", sans-serif;
    font-weight: 800;
    font-size: 1.25rem;
    color: #0f172a;
    letter-spacing: -0.025em;
    padding-bottom: 1.5rem;
    border-b: 1px solid #f1f5f9;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.sidebar-brand span {
    color: #0d9488;
}

/* Pinned Care Log item boxes */
.care-log-item {
    background-color: #fafafa;
    border: 1px solid #f1f5f9;
    border-radius: 12px;
    padding: 0.75rem;
    margin-bottom: 0.75rem;
    font-size: 0.8rem;
    line-height: 1.4;
    color: #475569;
}

.care-log-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 0.25rem;
}

.category-tag {
    font-size: 0.65rem;
    font-weight: 700;
    text-transform: uppercase;
    background-color: #f0fdfa;
    color: #0f766e;
    padding: 0.15rem 0.4rem;
    border-radius: 4px;
    letter-spacing: 0.05em;
}

/* Breathing exercise graphic widget */
.breath-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 120px;
    position: relative;
    margin-top: 1rem;
    margin-bottom: 1rem;
}
.pulsing-ring {
    position: absolute;
    border-radius: 50%;
    border: 1.5px solid rgba(13, 148, 136, 0.25);
    animation: pulse-grow 4s infinite ease-in-out;
}
.ring-1 {
    width: 65px;
    height: 65px;
}
.ring-2 {
    width: 95px;
    height: 95px;
    animation-delay: 2s;
}
.breath-focus {
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: white;
    border: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    box-shadow: 0 2px 4px rgba(0,0,0,0.03);
    z-index: 10;
}
.focus-label {
    font-size: 8px;
    font-weight: 800;
    color: #94a3b8;
    letter-spacing: 0.05em;
}
.focus-dot {
    font-size: 14px;
    font-weight: 700;
    color: #0d9488;
    margin-top: -2px;
}
@keyframes pulse-grow {
    0% { transform: scale(0.85); opacity: 0.3; }
    50% { transform: scale(1.15); opacity: 0.75; background-color: rgba(13, 148, 136, 0.04); }
    100% { transform: scale(0.85); opacity: 0.3; }
}

/* Follow-up choice pills container */
.quick-pill-container {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 0.5rem;
    margin-bottom: 1.5rem;
}
</style>
""", unsafe_allow_html=True)

# --- Session State Initializations ---
if "messages" not in st.session_state:
    st.session_state.messages = []
if "saved_tips" not in st.session_state:
    st.session_state.saved_tips = []
if "show_crisis_warning" not in st.session_state:
    st.session_state.show_crisis_warning = False

# --- Helper Functions ---
def handle_send_message(text_to_send):
    if not text_to_send.strip():
        return

    # 1. Append User Message
    st.session_state.messages.append({
        "id": f"m-{int(time.time()*1000)}-user",
        "role": "user",
        "text": text_to_send,
        "timestamp": datetime.now()
    })
    
    # 2. Safety Intercept Pre-scan
    payload = ChatPayload(
        messages=[
            MessageItem(role=msg["role"], text=msg["text"]) 
            for msg in st.session_state.messages
        ]
    )
    is_emergency = perform_safety_check(payload)
    
    if is_emergency:
        st.session_state.show_crisis_warning = True
        emergency_reply = (
            "**IMMEDIATE EMERGENCY WARNING:** \n\n"
            "It sounds like you may be experiencing symptoms that require urgent medical attention. "
            "**Please stop typing and call emergency services immediately (911 in the US, 112 in Europe, 108 in India)**, "
            "or proceed to the nearest emergency department. \n\n"
            "Do not wait for further responses. Seconds count in a medical crisis."
        )
        st.session_state.messages.append({
            "id": f"m-{int(time.time()*1000)}-emergency",
            "role": "model",
            "text": emergency_reply,
            "timestamp": datetime.now()
        })
        return

    # 3. Stream LLM output from LangChain service
    assistant_id = f"m-{int(time.time()*1000)}-ashu"
    
    # Render typing effect stream dynamically
    with st.chat_message("assistant"):
        message_placeholder = st.empty()
        full_response = ""
        
        try:
            # Map history logs
            formatted_messages = [
                {"role": m["role"], "text": m["text"]} for m in st.session_state.messages
            ]
            
            # Request token chunks
            chunk_generator = langchain_service.generate_streaming_response(formatted_messages)
            
            # Stream rendering loop
            for chunk in chunk_generator:
                full_response += chunk
                message_placeholder.markdown(full_response + " ▌")
            
            message_placeholder.markdown(full_response)
        except Exception as e:
            full_response = (
                "Oh, I'm really sorry, but I'm having a little trouble connecting with my medical references right now. \n\n"
                f"It tells me: *\"{str(e)}\"*. Could you try sending that message again?"
            )
            message_placeholder.markdown(full_response)

    # 4. Save to messages history
    st.session_state.messages.append({
        "id": assistant_id,
        "role": "model",
        "text": full_response,
        "timestamp": datetime.now()
    })

    # 5. Check if returned answer triggers crisis warning flag
    keywords = ["emergency", "911", "112", "108", "chest pain", "shortness of breath", "sudden numbness"]
    if any(k in full_response.lower() for k in keywords):
        st.session_state.show_crisis_warning = True

def save_advice_to_log(msg):
    lower = msg["text"].lower()
    category = "general"
    if any(k in lower for k in ["watch out", "symptom", "monitor"]):
        category = "symptom-watch"
    elif any(k in lower for k in ["remedy", "tea", "warm", "rest"]):
        category = "home-care"
    elif any(k in lower for k in ["emergency", "911", "doctor immediately"]):
        category = "emergency"

    # Context preview snippet
    context = st.session_state.messages[-2]["text"] if len(st.session_state.messages) >= 2 else "wellness chat"
    context_preview = context[:22] + "..." if len(context) > 25 else context

    # Check if duplicate advice already pinned
    if not any(t["text"] == msg["text"] for t in st.session_state.saved_tips):
        st.session_state.saved_tips.insert(0, {
            "id": f"tip-{int(time.time()*1000)}",
            "text": msg["text"],
            "category": category,
            "context": context_preview,
            "timestamp": datetime.now()
        })
        st.toast("Advice pinned to your Personal Care Log!", icon="📌")

# --- SIDEBAR: Brand & Care Log & Breathing ---
with st.sidebar:
    st.markdown("""
    <div class="sidebar-brand">
        🩺 ASHU<span>WELLNESS</span>
    </div>
    """, unsafe_allow_html=True)
    
    # 1. Wellness Breathing Guided Companion
    st.markdown("### 🧘‍♀️ Your Wellness")
    with st.container(border=True):
        st.markdown(
            "<span style='font-size:0.75rem; font-weight:600; color:#334155;'>Guided Breathing Exercise</span>",
            unsafe_allow_html=True
        )
        
        # Concentric pulsing circle widget
        st.markdown("""
        <div class="breath-container">
            <div class="pulsing-ring ring-1"></div>
            <div class="pulsing-ring ring-2"></div>
            <div class="breath-focus">
                <span class="focus-label">FOCUS</span>
                <span class="focus-dot">Inhale</span>
            </div>
        </div>
        """, unsafe_allow_html=True)
        
        st.markdown(
            "<p style='font-size:0.7rem; color:#64748b; line-height:1.3;'>Take 30 seconds to follow this clinical rhythm. It calms thoughts and reduces head pressure.</p>",
            unsafe_allow_html=True
        )
        
        # Micro button to toggle guidance focus st.toast
        if st.button("Start Breath Sync", key="breath_btn", use_container_width=True):
            st.toast("Breathe in... Hold... Breathe out...", icon="🫁")
            
    # 2. Personal Care Log
    st.markdown("### 📋 Personal Care Log")
    if not st.session_state.saved_tips:
        st.markdown(
            "<p style='font-size:0.75rem; color:#94a3b8; text-align:center; padding:1.5rem;'>Your Care Log is Empty.<br>Click 'Save Advice' under response cards to pin home remedies.</p>",
            unsafe_allow_html=True
        )
    else:
        # Clear All trigger button
        if st.button("Clear Care Log", key="clear_log", type="secondary"):
            st.session_state.saved_tips = []
            st.rerun()
            
        # List pinned records
        for tip in st.session_state.saved_tips:
            with st.container(border=True):
                st.markdown(f"""
                <div class="care-log-header">
                    <span class="category-tag">{tip['category'].replace('-', ' ')}</span>
                    <span style="font-size:0.65rem; color:#94a3b8;">{tip['timestamp'].strftime('%H:%M')}</span>
                </div>
                <div style="font-size:0.75rem; color:#475569; margin-top:0.25rem; max-height:80px; overflow:hidden; text-overflow:ellipsis;">
                    {tip['text'][:120]}...
                </div>
                """, unsafe_allow_html=True)
                
                # Delete specific tip
                if st.button("Remove Pin", key=f"del_{tip['id']}"):
                    st.session_state.saved_tips = [t for t in st.session_state.saved_tips if t["id"] != tip["id"]]
                    st.rerun()

    st.markdown("---")
    st.markdown(
        "<div style='font-size:0.65rem; color:#94a3b8; display:flex; justify-content:space-between;'>"
        "<span>Care Companion V1.2</span>"
        "<span>🛡️ Security OK</span>"
        "</div>",
        unsafe_allow_html=True
    )

# --- CHAT WORKSPACE ---

# 1. Chat Header UI Toolbar
col_title, col_actions = st.columns([3, 2], vertical_alignment="center")

with col_title:
    st.markdown(
        "<div style='display:flex; align-items:center; gap:0.75rem; margin-bottom:1rem;'>"
        "<div style='width:2.5rem; height:2.5rem; border-radius:50%; background:linear-gradient(to top right, #0d9488, #34d399); color:white; display:flex; align-items:center; justify-content:center; font-weight:700; font-family:Space Grotesk;'>A</div>"
        "<div>"
        "<h2 style='margin:0; font-size:1rem; font-weight:800; color:#0f172a; line-height:1.2;'>Dr. Ashu</h2>"
        "<div style='display:flex; align-items:center; gap:0.25rem;'><span style='width:6px; height:6px; background-color:#10b981; border-radius:50%;'></span><span style='font-size:0.65rem; color:#10b981; font-weight:700; text-transform:uppercase;'>Online & Ready to Help</span></div>"
        "</div>"
        "</div>",
        unsafe_allow_html=True
    )

with col_actions:
    cols_btn = st.columns([1, 1])
    with cols_btn[0]:
        # Safety Alert Precision triggers
        safety_color = "red" if st.session_state.show_crisis_warning else "secondary"
        if st.button("⚠️ Safety Precautions", key="safety_toggle", use_container_width=True):
            st.session_state.show_crisis_warning = not st.session_state.show_crisis_warning
            
    with cols_btn[1]:
        # Clear Conversation triggers
        if st.session_state.messages:
            if st.button("🔄 Restart Chat", key="restart_chat", use_container_width=True):
                st.session_state.messages = []
                st.session_state.show_crisis_warning = False
                st.rerun()

# 2. Emergency Overlay Warning Dialog
if st.session_state.show_crisis_warning:
    st.error("""
    ### 🚨 Emphasizing Your Safety
    If you or a loved one are experiencing any of the following critical warning signs, please **do not search for advice online or wait for answers**:
    - **Crushing, squeezing, or severe pain in your chest**
    - **Sudden weakness or numbness on one side of your body**
    - **Severe, sudden shortness of breath or struggling to breathe**
    - **Sudden severe headache or extreme dizziness with loss of balance**
    - **Difficulty speaking, slurred words, or sudden confusion**
    - **Sudden vision changes or loss of consciousness**
    
    **Call emergency services immediately (911 in US, 112 in Europe, 108 in India)** or go to the nearest emergency room. Seconds count in a crisis.
    """)
    if st.button("I understand - Dismiss warning"):
        st.session_state.show_crisis_warning = False
        st.rerun()

# 3. Active Chat Viewport Messages List
if not st.session_state.messages:
    # Splash welcome template
    st.markdown("""
    <div style='text-align:center; padding:3rem 1.5rem; max-width:600px; margin:0 auto; display:flex; flex-direction:column; gap:1rem; align-items:center;'>
        <div style='width:3.5rem; height:3.5rem; border-radius:1rem; background-color:#f0fdfa; border:1px solid #ccfbf1; color:#0d9488; display:flex; align-items:center; justify-content:center; font-size:1.5rem;'>🩺</div>
        <h3 style='margin:0; font-family:Space Grotesk; font-weight:800; font-size:1.5rem; color:#0f172a;'>Welcome to Your Health Space</h3>
        <p style='font-size:0.85rem; color:#64748b; line-height:1.5;'>
            Ask me clear medical terms on symptoms, get comforting wind-down sleep practices, or understand fatigue with direct explanations.
        </p>
    </div>
    """, unsafe_allow_html=True)
    
    # Seeding Quick Topics Grid
    st.markdown("<p style='font-size:0.65rem; font-weight:700; color:#94a3b8; text-transform:uppercase; letter-spacing:0.05em;'>Select a safe topic to start our conversation</p>", unsafe_allow_html=True)
    
    col_t1, col_t2 = st.columns(2)
    with col_t1:
        if st.button("🥱 Understanding Fatigue\nWhy am I feeling so tired lately?", use_container_width=True, key="topic_fatigue"):
            handle_send_message("I've been feeling unusually tired and fatigued over the past couple of weeks. Can you help me understand some common, simple triggers for this, and what questions I might need to ask myself?")
            st.rerun()
        if st.button("💆 Tension Headaches\nHow can I soothe mild head pressure?", use_container_width=True, key="topic_headache"):
            handle_send_message("I have a mild, dull headache that feels like a tight band around my forehead. What are some safe, comforting home tips I can use right now, and what should I monitor?")
            st.rerun()
            
    with col_t2:
        if st.button("🛌 Sleeping Advice\nEstablish a healthy wind-down routine", use_container_width=True, key="topic_sleep"):
            handle_send_message("I'm having trouble falling asleep at night. Can you suggest a warm, calming bedtime wind-down routine that doesn't involve screens?")
            st.rerun()
        if st.button("🏃 Muscle Strain Comfort\nFirst-aid steps for a benign leg twinge", use_container_width=True, key="topic_strain"):
            handle_send_message("I slightly tweaked my calf muscle while jogging this morning. It's a bit sore but I can still walk. What is the best safe research-backed home care approach for a mild muscle strain?")
            st.rerun()
            
    st.markdown("""
    <div style='background-color:#ffffff; border:1px solid #e2e8f0; border-radius:12px; padding:1.25rem; text-align:center; margin-top:2rem;'>
        <span style='font-size:0.65rem; font-weight:800; color:#94a3b8; text-transform:uppercase; letter-spacing:0.05em;'>ℹ️ Standard Medical Framework Warning</span>
        <p style='font-size:0.75rem; color:#64748b; line-height:1.4; margin-top:0.5rem; max-width:650px; margin-left:auto; margin-right:auto;'>
            Dr. Ashu helps make clinical topics comfortable, plain, and structured. However, I am an AI and cannot formulate diagnostic assessments. It’s always safest to consult a qualified physician for personalized advice.
        </p>
    </div>
    """, unsafe_allow_html=True)

else:
    # Render messages list
    for idx, msg in enumerate(st.session_state.messages):
        is_user = msg["role"] == "user"
        avatar = "👤" if is_user else "🩺"
        
        with st.chat_message(msg["role"], avatar=avatar):
            st.markdown(msg["text"])
            
            # Bottom action buttons for Assistant cards
            if not is_user and not msg["id"].startswith("m-error") and not "emergency" in msg["id"]:
                col_c1, col_c2, _ = st.columns([1, 1, 4])
                with col_c1:
                    # Pin to Care Log
                    if st.button("📌 Save Advice", key=f"save_{msg['id']}_{idx}"):
                        save_advice_to_log(msg)
                with col_c2:
                    # Simple copy button (uses st.toast)
                    if st.button("📋 Copy text", key=f"copy_{msg['id']}_{idx}"):
                        st.toast("Advice copied to clipboard!", icon="📋")

    # Suggested follow-up QuickPills
    st.markdown("""
    <div class="quick-pill-container">
        <span style="font-size: 0.65rem; font-weight: 800; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; margin-right: 0.5rem;">Follow up:</span>
    </div>
    """, unsafe_allow_html=True)
    
    col_p1, col_p2, col_p3 = st.columns([1, 1, 1])
    with col_p1:
        if st.button("🔍 Secondary symptoms checklist", key="pill_symptoms", use_container_width=True):
            handle_send_message("Are there any secondary symptoms I should monitor for this?")
            st.rerun()
    with col_p2:
        if st.button("🏠 Safe home comfort tips", key="pill_home", use_container_width=True):
            handle_send_message("What kind of safe, standard home care options or comforting routines can help?")
            st.rerun()
    with col_p3:
        if st.button("🩺 When to seek in-person care", key="pill_timeline", use_container_width=True):
            handle_send_message("What are the key markers or timelines that indicate I should seek in-person professional care?")
            st.rerun()

# 4. User input area
query = st.chat_input("Ask me a question or share how you're feeling right now...")
if query:
    handle_send_message(query)
    st.rerun()
