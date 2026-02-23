import { Brain, FileText, Clock } from "lucide-react";

const mockMemories = [
  {
    id: "1",
    title: "Morning Briefing Delivery Issues",
    excerpt: "Daily morning briefing cron job runs successfully but fails to deliver to WhatsApp due to gateway instability...",
    source: "memory/2026-02-16.md",
    tags: ["cron", "whatsapp", "gateway"],
    createdAt: "Feb 16, 2026",
  },
  {
    id: "2",
    title: "Model Usage Optimization Setup",
    excerpt: "Configured subagent auto-routing to optimize token usage. Main model kept on Kimi for complex tasks...",
    source: "memory/2026-02-14.md",
    tags: ["config", "models", "optimization"],
    createdAt: "Feb 14, 2026",
  },
  {
    id: "3",
    title: "Mission Control Project Brief",
    excerpt: "Digital Office / Mission Control UI that visualizes OpenClaw + all subagents, shows live status...",
    source: "conversation",
    tags: ["project", "ui", "dashboard"],
    createdAt: "Feb 19, 2026",
  },
];

export function MemoryList() {
  return (
    <div className="space-y-4">
      {mockMemories.map((memory) => (
        <div
          key={memory.id}
          className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors cursor-pointer"
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Brain className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h3 className="font-semibold text-slate-100 hover:text-emerald-400 transition-colors">
                  {memory.title}
                </h3>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <FileText className="w-3 h-3" />
                  <span>{memory.source}</span>
                  <span>•</span>
                  <Clock className="w-3 h-3" />
                  <span>{memory.createdAt}</span>
                </div>
              </div>
            </div>
          </div>
          
          <p className="text-slate-400 text-sm mb-4 leading-relaxed">{memory.excerpt}</p>
          
          <div className="flex gap-2">
            {memory.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs px-2 py-1 bg-slate-800 text-slate-400 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
