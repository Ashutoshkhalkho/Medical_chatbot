import React from "react";
import { AlertOctagon, RefreshCw, FolderHeart, Menu } from "lucide-react";

export default function ChatHeader({
  onMenuClick,
  onSafetyClick,
  showCrisisWarning,
  onRestartClick,
  messagesLength,
  isCareLogOpen,
  onCareLogToggle,
}) {
  return (
    <header className="h-20 bg-white border-b border-[#e2e8f0] flex items-center justify-between px-6 sm:px-8 shrink-0 z-10 relative">
      <div className="flex items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-100 transition-all mr-1 cursor-pointer"
          title="Open Navigation"
        >
          <Menu size={18} />
        </button>

        {/* Doctor Profile Header details */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-600 to-emerald-400 flex items-center justify-center text-white font-semibold font-display shadow-xs text-lg shrink-0 select-none">
          A
        </div>
        <div>
          <h2 className="font-display font-bold text-slate-900 text-sm leading-tight">Dr. Ashu</h2>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#10b981]"></span>
            <p className="text-[11px] text-[#10b981] font-semibold tracking-wide uppercase select-none">Online & Ready to Help</p>
          </div>
        </div>
      </div>

      {/* Inline header utility actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={onSafetyClick}
          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all border cursor-pointer ${
            showCrisisWarning
              ? "bg-red-500 border-red-500 text-white"
              : "bg-red-50/60 text-red-600 border-red-200 hover:bg-red-100"
          }`}
        >
          <AlertOctagon size={13} />
          <span className="hidden sm:inline">Safety Precautions</span>
        </button>

        {messagesLength > 0 && (
          <button
            onClick={onRestartClick}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all cursor-pointer"
            title="Restart conversation"
          >
            <RefreshCw size={15} />
          </button>
        )}

        <button
          onClick={onCareLogToggle}
          className={`p-2 rounded-lg border transition-all cursor-pointer ${
            isCareLogOpen
              ? "bg-teal-50 text-teal-600 border-teal-100"
              : "bg-white text-slate-400 border-[#e2e8f0] hover:text-slate-600"
          }`}
          title="Toggle Care Log"
        >
          <FolderHeart size={15} />
        </button>
      </div>
    </header>
  );
}
