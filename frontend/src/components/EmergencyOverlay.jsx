import React from "react";
import { AlertOctagon, Phone, ShieldAlert, X } from "lucide-react";

export default function EmergencyOverlay({ isOpen, onClose }) {
  if (!isOpen) return null;

  const redFlags = [
    "Crushing, squeezing, or severe pressure/pain in your chest",
    "Sudden weakness or numbness on one side of your body",
    "Severe, sudden shortness of breath or struggling to breathe",
    "Sudden severe headache or extreme dizziness with loss of balance",
    "Difficulty speaking, slurred words, or sudden confusion",
    "Sudden vision changes or loss of consciousness",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-red-100 animate-scale-up">
        {/* Top Accent Strip */}
        <div className="h-2 bg-gradient-to-r from-red-600 via-rose-500 to-red-600"></div>

        {/* Dismiss Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          aria-label="Close emergency overlay"
        >
          <X size={20} />
        </button>

        <div className="p-8 sm:p-10 flex flex-col gap-6">
          <div className="flex items-center gap-4.5">
            <div className="w-14 h-14 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 animate-pulse shrink-0">
              <AlertOctagon size={30} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-red-600">
                CRITICAL WARNING
              </span>
              <h2 className="font-display font-black text-slate-900 text-xl leading-snug mt-0.5">
                Emphasizing Your Safety First
              </h2>
            </div>
          </div>

          <div className="bg-red-50/50 rounded-2xl p-5 border border-red-100/50">
            <p className="text-sm text-red-950 font-medium leading-relaxed">
              If you or someone nearby is experiencing any of the critical red-flag signs below, please **do not search for advice or wait for answers**. Seconds count. Take immediate action.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Critical Signs to Look For:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs text-slate-700 font-sans">
              {redFlags.map((flag, index) => (
                <div key={index} className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0 mt-1.5 select-none" />
                  <span className="leading-normal">{flag}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <ShieldAlert size={15} className="text-red-500" />
              <span>Standard Medical Protocol: Call emergency services immediately.</span>
            </div>

            <div className="flex gap-3 w-full sm:w-auto shrink-0">
              <button
                onClick={onClose}
                className="flex-1 sm:flex-initial text-slate-500 hover:text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold px-5 py-3 rounded-xl transition-all cursor-pointer text-center"
              >
                I understand
              </button>
              <a
                href="tel:911"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-6 py-3 rounded-xl transition-all shadow-md shadow-red-200"
              >
                <Phone size={14} />
                <span>Call Emergency (911)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
