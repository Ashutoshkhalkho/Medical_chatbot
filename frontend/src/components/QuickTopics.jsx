import React from "react";
import { Sparkles, Activity, Moon, Heart } from "lucide-react";

const topics = [
  {
    title: "Understanding Fatigue",
    subtitle: "Why am I feeling so tired lately?",
    prompt: "I've been feeling unusually tired and fatigued over the past couple of weeks. Can you help me understand some common, simple triggers for this, and what questions I might need to ask myself?",
    iconName: "Activity",
  },
  {
    title: "Tension Headaches",
    subtitle: "How can I soothe mild head pressure?",
    prompt: "I have a mild, dull headache that feels like a tight band around my forehead. What are some safe, comforting home tips I can use right now, and what should I monitor?",
    iconName: "Heart",
  },
  {
    title: "Sleeping Advice",
    subtitle: "Establish a healthy wind-down routine",
    prompt: "I'm having trouble falling asleep at night. Can you suggest a warm, calming bedtime wind-down routine that doesn't involve screens?",
    iconName: "Moon",
  },
  {
    title: "Muscle Strain Comfort",
    subtitle: "First-aid steps for a benign leg twinge",
    prompt: "I slightly tweaked my calf muscle while jogging this morning. It's a bit sore but I can still walk. What is the best safe research-backed home care approach for a mild muscle strain?",
    iconName: "Sparkles",
  },
];

export default function QuickTopics({ onSelect }) {
  const getIcon = (name) => {
    switch (name) {
      case "Activity":
        return <Activity size={18} className="text-emerald-600" />;
      case "Moon":
        return <Moon size={18} className="text-indigo-600" />;
      case "Heart":
        return <Heart size={18} className="text-rose-500" />;
      default:
        return <Sparkles size={18} className="text-teal-600" />;
    }
  };

  const getBgColor = (name) => {
    switch (name) {
      case "Activity":
        return "bg-emerald-50";
      case "Moon":
        return "bg-indigo-50";
      case "Heart":
        return "bg-rose-50";
      default:
        return "bg-teal-50";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {topics.map((topic) => (
        <button
          key={topic.title}
          onClick={() => onSelect(topic.prompt)}
          className="text-left bg-white/60 hover:bg-white rounded-2xl p-5 border border-slate-100 hover:border-teal-200/80 hover:shadow-md transition-all duration-300 group flex items-start gap-4 cursor-pointer animate-fade-in"
        >
          <div className={`w-10 h-10 rounded-xl ${getBgColor(topic.iconName)} flex items-center justify-center shrink-0`}>
            {getIcon(topic.iconName)}
          </div>
          <div>
            <h4 className="font-display font-semibold text-slate-800 text-sm leading-snug group-hover:text-teal-950 transition-colors">
              {topic.title}
            </h4>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {topic.subtitle}
            </p>
          </div>
        </button>
      ))}
    </div>
  );
}
