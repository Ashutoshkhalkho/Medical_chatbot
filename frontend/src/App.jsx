import React, { useState, useEffect, useRef } from "react";
import {
  Send,
  HeartPulse,
  Sparkles,
  AlertOctagon,
  Phone,
  Compass,
  Menu,
  X,
  FolderHeart,
  ChevronRight,
  Info,
} from "lucide-react";

import ChatHeader from "./components/ChatHeader";
import ChatWindow from "./components/ChatWindow";
import QuickPills from "./components/QuickPills";
import EmergencyOverlay from "./components/EmergencyOverlay";
import SavedTipsSidebar from "./components/SavedTipsSidebar";

import useChatStream from "./hooks/useChatStream";
import useSpeech from "./hooks/useSpeech";

export default function App() {
  // RAG SSE stream hook
  const { messages, setMessages, isLoading, sendMessage } = useChatStream();
  
  // Speech recognition hook
  const {
    isListening,
    transcript,
    browserSupportsSpeech,
    startListening,
    stopListening,
    clearTranscript
  } = useSpeech();

  // Local state variables
  const [inputValue, setInputValue] = useState("");
  const [savedTips, setSavedTips] = useState([]);
  const [showCrisisWarning, setShowCrisisWarning] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [savedId, setSavedId] = useState(null);
  
  // Breathing exercise state
  const [breathingPhase, setBreathingPhase] = useState("Inhale");
  const [breathCount, setBreathCount] = useState(4);
  const [isBreathingGuided, setIsBreathingGuided] = useState(false);

  // Layout UI states
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isCareLogOpen, setIsCareLogOpen] = useState(true);

  const messagesEndRef = useRef(null);

  // Sync speech recognition transcript with input field
  useEffect(() => {
    if (transcript) {
      setInputValue((prev) => (prev ? prev + " " + transcript : transcript));
      clearTranscript();
    }
  }, [transcript, clearTranscript]);

  // Load care tips from local storage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("dr_ashu_care_log") || localStorage.getItem("dr_sam_care_log");
      if (stored) {
        setSavedTips(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Error reading from localstorage", e);
    }
  }, []);

  // Save care tips to local storage when changed
  const persistTips = (newTips) => {
    setSavedTips(newTips);
    try {
      localStorage.setItem("dr_ashu_care_log", JSON.stringify(newTips));
    } catch (e) {
      console.error("Error writing to localstorage", e);
    }
  };

  // Breathing Guide Loop
  useEffect(() => {
    if (!isBreathingGuided) return;

    const timer = setInterval(() => {
      setBreathCount((prev) => {
        if (prev === 1) {
          if (breathingPhase === "Inhale") {
            setBreathingPhase("Hold");
            return 4; // Hold for 4 secs
          } else if (breathingPhase === "Hold") {
            setBreathingPhase("Exhale");
            return 4; // Exhale for 4 secs
          } else {
            setBreathingPhase("Inhale");
            return 4; // Inhale for 4 secs
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [breathingPhase, isBreathingGuided]);

  // Check if response mentions life-threatening emergency terms to trigger crisis overlay
  const checkForCrisisFlags = (text) => {
    const keywords = [
      "emergency", "911", "112", "108", "chest pain", "shortness of breath", 
      "sudden numbness", "difficulty speaking", "severe weakness", "slurred words"
    ];
    const lowercase = text.toLowerCase();
    const matches = keywords.some(key => lowercase.includes(key));
    if (matches) {
      setShowCrisisWarning(true);
    }
  };

  // Handle message sending with auto crisis checks
  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim() || isLoading) return;

    setInputValue("");
    await sendMessage(textToSend, {
      onSuccess: (finalReply) => {
        checkForCrisisFlags(finalReply);
      }
    });
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleSaveToCareLog = (message) => {
    const lower = message.text.toLowerCase();
    let category = "general";
    if (lower.includes("watch out") || lower.includes("symptom") || lower.includes("monitor")) {
      category = "symptom-watch";
    } else if (lower.includes("remedy") || lower.includes("tea") || lower.includes("warm") || lower.includes("rest")) {
      category = "home-care";
    } else if (lower.includes("emergency") || lower.includes("911") || lower.includes("doctor immediately")) {
      category = "emergency";
    }

    const firstUserMsg = messages[messages.length - 2]?.text || "wellness chat";
    const contextPreview = firstUserMsg.length > 25 ? firstUserMsg.slice(0, 22) + "..." : firstUserMsg;

    const newTip = {
      id: `tip-${Date.now()}`,
      text: message.text,
      category,
      context: contextPreview,
      timestamp: new Date(),
    };

    const newTips = [newTip, ...savedTips];
    persistTips(newTips);
    
    setSavedId(message.id);
    setTimeout(() => setSavedId(null), 2500);
  };

  const handleRemoveTip = (id) => {
    persistTips(savedTips.filter(t => t.id !== id));
  };

  const handleClearAllTips = () => {
    persistTips([]);
  };

  const handleResetChat = () => {
    if (messages.length > 0 && confirm("Would you like to clear our conversation history and start fresh?")) {
      setMessages([]);
      setShowCrisisWarning(false);
    }
  };

  // Shared left sidebar content
  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white text-slate-800 p-6 select-none">
      {/* Brand logo */}
      <div className="flex items-center gap-3.5 pb-8 mb-6 border-b border-slate-100">
        <div className="dot-grid" aria-hidden="true">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot opacity-30"></div>
        </div>
        <span className="font-display font-black text-xl tracking-tight text-slate-900">
          ASHU<span className="text-teal-600">WELLNESS</span>
        </span>
      </div>

      {/* Main navigation list */}
      <div className="flex-1 space-y-7">
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-widest text-[#64748b] mb-3">
            Consultations
          </span>
          <div className="space-y-1">
            <button className="flex items-center justify-between w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold bg-teal-50 text-teal-600 border border-teal-100/40 transition-all cursor-pointer">
              <span className="flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-ping"></span>
                <span>Dr. Ashu (Active)</span>
              </span>
              <ChevronRight size={14} className="text-teal-600" />
            </button>
            <button
              onClick={() => setIsCareLogOpen(!isCareLogOpen)}
              className={`flex items-center justify-between w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-all cursor-pointer ${
                isCareLogOpen ? "bg-slate-50" : ""
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FolderHeart size={14} className="text-slate-400" />
                <span>Care Log Logs</span>
              </span>
              <span className="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded text-[10px] font-bold">
                {savedTips.length}
              </span>
            </button>
          </div>
        </div>

        {/* Breathing Exercise */}
        <div>
          <span className="block text-[10px] font-bold uppercase tracking-widest text-[#64748b] mb-3">
            Your Wellness
          </span>

          <div className="bg-slate-50 border border-slate-100/80 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Sparkles size={13} className="text-teal-600 animate-pulse" />
                <span>Breath Exercise</span>
              </span>
              <button
                onClick={() => {
                  setIsBreathingGuided(!isBreathingGuided);
                  if(!isBreathingGuided) {
                    setBreathingPhase("Inhale");
                    setBreathCount(4);
                  }
                }}
                className={`text-[10px] font-bold py-1 px-2.5 rounded uppercase tracking-wider transition-colors cursor-pointer ${
                  isBreathingGuided
                    ? "bg-teal-600 text-white shadow-sm shadow-teal-100"
                    : "bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-100/50"
                }`}
              >
                {isBreathingGuided ? "Pause" : "Start"}
              </button>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Take 30 seconds to follow this clinical rhythm. It calms thoughts and reduces head pressure.
            </p>

            <div className="flex items-center justify-center py-2 relative">
              <div
                className={`absolute rounded-full border border-teal-400/20 transition-all duration-1000 ${
                  !isBreathingGuided
                    ? "w-14 h-14"
                    : breathingPhase === "Inhale"
                    ? "w-20 h-20 scale-110 bg-teal-500/5"
                    : breathingPhase === "Hold"
                    ? "w-20 h-20 scale-110 bg-emerald-500/10"
                    : "w-14 h-14 scale-95"
                }`}
              ></div>

              <div className="w-16 h-16 rounded-full bg-white border border-slate-200 shadow-xs flex flex-col items-center justify-center text-center relative z-10 transition-transform duration-1000">
                <span className="text-[9px] uppercase font-bold tracking-widest text-slate-400">
                  {isBreathingGuided ? breathingPhase : "Focus"}
                </span>
                <span className="text-base font-display font-bold mt-0.5 text-teal-700">
                  {isBreathingGuided ? `${breathCount}s` : "•"}
                </span>
              </div>
            </div>

            <div className="text-center">
              <span className="text-[10px] font-medium text-teal-600">
                {isBreathingGuided
                  ? breathingPhase === "Inhale"
                    ? "Inhale calmly..."
                    : breathingPhase === "Hold"
                    ? "Hold gently..."
                    : "Exhale fully..."
                  : "Click Start to sync breath"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Understated metadata */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#64748b]">
        <span>Care Companion V1.2</span>
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
          <span>Security OK</span>
        </span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans flex overflow-hidden w-full">
      
      {/* Emergency Modal Overlay */}
      <EmergencyOverlay
        isOpen={showCrisisWarning}
        onClose={() => setShowCrisisWarning(false)}
      />

      {/* 1. Left Sidebar - Desktop View */}
      <aside className="hidden lg:flex lg:w-72 border-r border-[#e2e8f0] h-screen shrink-0 sticky top-0 bg-white z-20">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay Drawer */}
      {isMobileSidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
          ></div>

          {/* Drawer Paper */}
          <div className="relative flex w-full max-w-xs flex-col flex-1 bg-white animate-slide-in">
            <div className="absolute top-4 right-4 z-10">
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 hover:text-slate-700 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* 2. Main Content Container */}
      <div className="flex-1 flex flex-col h-screen min-w-0 relative bg-[#f8fafc]">
        {/* Geometric Rotate blueprint accent path background */}
        <svg
          className="geometric-pattern absolute top-8 right-8 w-80 h-80 text-slate-200 pointer-events-none z-0 select-none animate-spin-slow opacity-15"
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <circle cx="50" cy="50" r="42" stroke="currentColor" fill="none" strokeWidth="0.5" />
          <rect x="12" y="12" width="76" height="76" stroke="currentColor" fill="none" strokeWidth="0.5" transform="rotate(45 50 50)" />
          <line x1="12" y1="50" x2="88" y2="50" stroke="currentColor" strokeWidth="0.25" />
          <line x1="50" y1="12" x2="50" y2="88" stroke="currentColor" strokeWidth="0.25" />
        </svg>

        {/* Modular Header */}
        <ChatHeader
          onMenuClick={() => setIsMobileSidebarOpen(true)}
          onSafetyClick={() => setShowCrisisWarning(!showCrisisWarning)}
          showCrisisWarning={showCrisisWarning}
          onRestartClick={handleResetChat}
          messagesLength={messages.length}
          isCareLogOpen={isCareLogOpen}
          onCareLogToggle={() => setIsCareLogOpen(!isCareLogOpen)}
        />

        {/* Modular Chat Window */}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          copiedId={copiedId}
          savedId={savedId}
          onCopy={handleCopyText}
          onSave={handleSaveToCareLog}
          onSendMessage={handleSendMessage}
          showCrisisWarning={false} // Crisis warnings handled via full overlay now
          onCloseCrisisWarning={() => setShowCrisisWarning(false)}
          messagesEndRef={messagesEndRef}
        />

        {/* 4. Bottom Input Action Tray Area */}
        <footer className="bg-white border-t border-[#e2e8f0] px-6 py-5 sm:px-8 shrink-0 z-10 relative">
          <div className="max-w-4xl mx-auto flex flex-col gap-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputValue);
              }}
              className="flex gap-3"
            >
              <div className="flex-1 bg-[#f8fafc] border border-[#e2e8f0] focus-within:border-teal-500 focus-within:ring-1 focus-within:ring-teal-500/10 rounded-xl px-4 py-2.5 flex items-center justify-between transition-all">
                <input
                  type="text"
                  maxLength={600}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask me a question or share how you're feeling right now..."
                  className="flex-1 bg-transparent border-none outline-none focus:ring-0 text-sm py-1.5 text-slate-800 placeholder-slate-400"
                  disabled={isLoading}
                />
                
                {inputValue.length > 0 && (
                  <span className="text-[10px] text-slate-400 select-none mr-2 font-mono">
                    {inputValue.length}/600
                  </span>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="bg-teal-600 hover:bg-teal-700 text-white px-5 rounded-xl transition-all font-semibold text-xs tracking-wider uppercase flex items-center gap-1.5 disabled:bg-slate-150 disabled:text-slate-400 cursor-pointer shadow-xs disabled:shadow-none shrink-0"
              >
                <span>Send</span>
                <Send size={13} />
              </button>
            </form>

            {/* Smart tags suggestion pills line */}
            {messages.length > 0 && (
              <QuickPills
                onSelectPill={handleSendMessage}
                isLoading={isLoading}
              />
            )}
          </div>
        </footer>

      </div>

      {/* 3. Pinned Care Logs sliding side panel */}
      {isCareLogOpen && (
        <aside className="fixed lg:static right-0 top-0 bottom-0 w-80 max-w-sm bg-white border-l border-[#e2e8f0] h-screen shrink-0 z-30 transition-all flex flex-col shadow-lg lg:shadow-none animate-slide-in">
          <div className="absolute lg:hidden top-4 right-4 z-10">
            <button
              onClick={() => setIsCareLogOpen(false)}
              className="p-1.5 bg-slate-100 rounded-lg text-slate-500 hover:text-slate-700 cursor-pointer"
            >
              <X size={15} />
            </button>
          </div>
          <div className="flex-1 overflow-hidden h-full">
            <SavedTipsSidebar
              savedTips={savedTips}
              onRemoveTip={handleRemoveTip}
              onClearAll={handleClearAllTips}
            />
          </div>
        </aside>
      )}

    </div>
  );
}
