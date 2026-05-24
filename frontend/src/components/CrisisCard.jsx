import React from "react";
import { AlertOctagon, Phone, ShieldAlert, X } from "lucide-react";

export default function CrisisCard({ onClose }) {
  const redFlags = [
    "Crushing, squeezing, or severe pain in your chest",
    "Sudden weakness or numbness on one side of your body",
    "Severe, sudden shortness of breath or struggling to breathe",
    "Sudden severe headache or extreme dizziness with loss of balance",
    "Difficulty speaking, slurred words, or sudden confusion",
    "Sudden vision changes or loss of consciousness",
  ];

  return (
    <div className="bg-red-50/70 border border-red-100 rounded-2xl p-6 relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          aria-label="Close warning banner"
        >
          <X size={16} />
        </button>
      )}

      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
          <AlertOctagon size={22} />
        </div>
        <div>
          <h3 className="font-display font-semibold text-red-950 text-base leading-snug">
            Emphasizing Your Safety
          </h3>
          <p className="text-xs text-red-800 mt-1 max-w-2xl leading-relaxed">
            If you or a loved one are experiencing any of the following critical warning signs, please do not search for advice online or type questions. **Call emergency services immediately (911 in the US, 112 in Europe, 108 in India)** or go to the nearest emergency room.
          </p>

          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-red-950 font-medium font-sans">
            {redFlags.map((flag, index) => (
              <div key={index} className="flex items-start gap-2">
                <span className="text-red-500 shrink-0 select-none">•</span>
                <span>{flag}</span>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-red-100 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-red-900 font-medium">
              <ShieldAlert size={14} className="text-red-600" />
              <span>Standard Medical Precaution: Seconds count in a crisis.</span>
            </div>
            
            <a
              href="tel:911"
              className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all duration-200 shadow-sm"
            >
              <Phone size={14} />
              <span>Call Emergency Help</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
