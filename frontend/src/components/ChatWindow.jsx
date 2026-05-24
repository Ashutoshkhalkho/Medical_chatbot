import React from "react";
import { HeartPulse, Compass, Info } from "lucide-react";
import ChatBubble from "./ChatBubble";
import QuickTopics from "./QuickTopics";
import CrisisCard from "./CrisisCard";

export default function ChatWindow({
  messages,
  isLoading,
  copiedId,
  savedId,
  onCopy,
  onSave,
  onSendMessage,
  showCrisisWarning,
  onCloseCrisisWarning,
  messagesEndRef,
}) {
  return (
    <div className="flex-1 overflow-y-auto p-6 sm:p-8 relative z-5">
      {/* Safety card dropdown indicator */}
      {showCrisisWarning && (
        <div className="mb-6 max-w-4xl mx-auto shadow-sm">
          <CrisisCard onClose={onCloseCrisisWarning} />
        </div>
      )}

      <div className="max-w-4xl mx-auto w-full">
        {messages.length === 0 ? (
          /* Geometric Layout Splash screen template */
          <div className="py-8 space-y-10">
            <div className="text-center space-y-4 max-w-lg mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 mx-auto select-none">
                <HeartPulse size={26} className="animate-pulse" />
              </div>
              <h3 className="font-display font-extrabold text-slate-900 text-2xl tracking-tight">
                Welcome to Your Health Space
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed font-sans">
                Ask me clear medical terms on symptoms, get comforting wind-down sleep practices, or understand fatigue with direct explanations. 
              </p>
            </div>

            {/* Grid topics block */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 select-none">
                <Compass size={13} className="text-teal-600" />
                <span>Select a safe topic to start our conversation</span>
              </div>
              <QuickTopics onSelect={onSendMessage} />
            </div>

            <div className="bg-white border border-[#e2e8f0] rounded-xl p-5 text-center mt-6 shadow-xs select-none">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold flex items-center justify-center gap-1">
                <Info size={12} className="text-teal-500" strokeWidth={2.5} />
                <span>Standard Medical Framework Warning</span>
              </p>
              <p className="text-xs text-slate-500 leading-relaxed mt-2 max-w-2xl mx-auto font-sans">
                Dr. Ashu helps make clinical topics comfortable, plain, and structured. However, I am an AI and cannot formulate diagnostic assessments. It’s always safest to consult a qualified physician for personalized advice.
              </p>
            </div>
          </div>
        ) : (
          /* Conversation Messages list */
          <div className="space-y-8 pb-10">
            {messages.map((msg) => (
              <ChatBubble
                key={msg.id}
                msg={msg}
                copiedId={copiedId}
                savedId={savedId}
                onCopy={onCopy}
                onSave={onSave}
              />
            ))}

            {/* loading dynamic indicator */}
            {isLoading && (
              <div className="flex flex-col items-start gap-1 w-full animate-pulse">
                <div className="flex items-center gap-2 mb-2 text-xs text-slate-500 font-sans pl-1.5 select-none">
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-ping"></span>
                  <span className="font-bold text-slate-800">Dr. Ashu is formulating guidance...</span>
                </div>

                <div className="bg-white border border-[#e2e8f0] rounded-[20px] rounded-bl-xs px-6 py-4 flex items-center gap-2.5 shadow-xs">
                  <span className="text-xs text-slate-400 select-none">Reviewing clinical notes</span>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-bounce"></span>
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
    </div>
  );
}
