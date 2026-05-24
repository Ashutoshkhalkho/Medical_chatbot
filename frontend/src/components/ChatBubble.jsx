import React from "react";
import Markdown from "react-markdown";
import { Check, Copy, BookmarkPlus } from "lucide-react";

export default function ChatBubble({
  msg,
  copiedId,
  savedId,
  onCopy,
  onSave,
}) {
  const isUser = msg.role === "user";
  const isErr = msg.id.includes("error");

  return (
    <div className={`flex flex-col relative ${isUser ? "items-end" : "items-start"} w-full animate-fade-in`}>
      {/* Doctor avatar indicator for Ashu messages */}
      {!isUser && (
        <div className="flex items-center gap-2 mb-2 text-xs text-slate-500 tracking-wide font-sans pl-1.5 select-none">
          <span className="w-2 h-2 rounded-full bg-teal-500"></span>
          <span className="font-bold text-slate-800">Dr. Ashu</span>
          <span className="text-[#64748b]">• AI Companion</span>
        </div>
      )}

      {/* Bubble with geometric corner radius rules */}
      <div
        className={`bubble max-w-[85%] rounded-[20px] px-6 py-4.5 text-slate-800 text-[15px] leading-relaxed relative transition-all duration-200 ${
          isUser
            ? "bg-teal-600 text-white rounded-br-xs font-medium"
            : isErr
            ? "bg-red-50/50 border border-red-200 text-red-950 rounded-bl-xs"
            : "bg-white border border-[#e2e8f0] rounded-bl-xs shadow-xs"
        }`}
      >
        {isUser ? (
          <div className="whitespace-pre-wrap">{msg.text}</div>
        ) : (
          <div className="markdown-body">
            <Markdown>{msg.text}</Markdown>
          </div>
        )}
      </div>

      {/* Msg actions bottom section */}
      <div className="flex items-center gap-3.5 mt-2 px-1 text-[11px] text-[#64748b] font-medium tracking-wide">
        <span>
          {new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
        
        {!isUser && !isErr && (
          <>
            <button
              onClick={() => onSave(msg)}
              className="hover:text-teal-600 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Pin key advice to care companion sidebar"
            >
              {savedId === msg.id ? (
                <>
                  <Check size={11} className="text-emerald-600" />
                  <span className="text-emerald-600 font-semibold">Saved to Log!</span>
                </>
              ) : (
                <>
                  <BookmarkPlus size={11} />
                  <span>Save advice</span>
                </>
              )}
            </button>

            <button
              onClick={() => onCopy(msg.text, msg.id)}
              className="hover:text-teal-600 transition-colors flex items-center gap-1.5 cursor-pointer"
              title="Copy response copy"
            >
              {copiedId === msg.id ? (
                <>
                  <Check size={11} className="text-emerald-600" />
                  <span className="text-emerald-600 font-semibold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy size={11} />
                  <span>Copy</span>
                </>
              )}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
