import React from "react";
import { CornerDownRight } from "lucide-react";

export default function QuickPills({ onSelectPill, isLoading }) {
  const pills = [
    {
      label: "Symptom checklists",
      prompt: "Are there any secondary symptoms I should monitor for this?",
    },
    {
      label: "Home Comfort Tips",
      prompt: "What kind of safe, standard home care options or comforting routines can help?",
    },
    {
      label: "Dietary Suggestions",
      prompt: "Are there specific foods or hydration tips that could help soothe my symptoms?",
    },
    {
      label: "When to see a doctor",
      prompt: "What are the key markers or timelines that indicate I should seek in-person professional care?",
    }
  ];

  return (
    <div className="flex gap-2 items-center overflow-x-auto py-1 scrollbar-none select-none w-full">
      <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold pr-1 shrink-0">
        Follow up:
      </span>
      <div className="flex gap-2 overflow-x-auto no-scrollbar scroll-smooth">
        {pills.map((pill, idx) => (
          <button
            key={idx}
            onClick={() => onSelectPill(pill.prompt)}
            className="text-xs text-slate-600 hover:text-teal-700 hover:bg-teal-50 border border-[#e2e8f0] hover:border-teal-200 px-3 py-1 rounded-full bg-white transition-all flex items-center gap-1 cursor-pointer shrink-0"
            disabled={isLoading}
          >
            <CornerDownRight size={11} className="text-teal-500" />
            <span>{pill.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
