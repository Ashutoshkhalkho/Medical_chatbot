import React from "react";
import { Trash2, Pin, Calendar, ClipboardList } from "lucide-react";

export default function SavedTipsSidebar({
  savedTips,
  onRemoveTip,
  onClearAll,
}) {
  return (
    <div className="bg-white rounded-2xl border border-teal-100/80 shadow-sm p-6 flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
            <ClipboardList size={18} />
          </div>
          <div>
            <h3 className="font-display font-medium text-slate-800 text-sm">Your Personal Care Log</h3>
            <p className="text-xs text-slate-400">Pinned advice & home remedies</p>
          </div>
        </div>
        {savedTips.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-red-500 hover:text-red-600 transition-colors uppercase font-semibold tracking-wider font-sans cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>

      {savedTips.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-300 mb-3">
            <Pin size={22} className="rotate-45" />
          </div>
          <p className="text-sm font-medium text-slate-500 mb-1">Your Care Log is Empty</p>
          <p className="text-xs text-slate-400 max-w-xs font-sans">
            When Dr. Ashu gives practical advice, click the **Save to Log** button to pin key remedies and symptoms to watch out for.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {savedTips.map((tip) => (
            <div
              key={tip.id}
              className="group relative bg-slate-50/60 rounded-xl p-4 border border-slate-100 hover:border-teal-100/80 hover:bg-teal-50/20 transition-all duration-200"
            >
              <div className="flex justify-between items-start gap-2 mb-1.5">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-teal-50 text-teal-700 uppercase tracking-wider">
                  {tip.category.replace("-", " ")}
                </span>
                <button
                  onClick={() => onRemoveTip(tip.id)}
                  className="text-slate-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100 cursor-pointer"
                  title="Remove tip"
                >
                  <Trash2 size={14} />
                </button>
              </div>

              <div className="text-xs text-slate-600 font-sans leading-relaxed line-clamp-4 whitespace-pre-wrap">
                {tip.text}
              </div>

              <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                <span className="truncate italic">Context: "{tip.context}"</span>
                <span className="flex items-center gap-1 shrink-0">
                  <Calendar size={10} />
                  {new Date(tip.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
