import { PipelineColumn } from "@/components/PipelineColumn";

const pipelineStages = [
  { id: "idea", title: "💡 Idea", color: "border-slate-600" },
  { id: "script", title: "📝 Script", color: "border-blue-500" },
  { id: "thumbnail", title: "🎨 Thumbnail", color: "border-purple-500" },
  { id: "filming", title: "🎬 Filming", color: "border-amber-500" },
  { id: "publish", title: "🚀 Publish", color: "border-emerald-500" },
];

const mockContent = [
  { id: "1", title: "AI Agents Explained", stage: "script", assignee: "Writer-A", eta: "2 days" },
  { id: "2", title: "Mission Control Demo", stage: "thumbnail", assignee: "Designer-1", eta: "1 day" },
  { id: "3", title: "OpenClaw Tutorial", stage: "idea", assignee: null, eta: null },
  { id: "4", title: "Subagent Best Practices", stage: "publish", assignee: "Lana", eta: "Today" },
];

export default function PipelinePage() {
  return (
    <div className="p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-100">Content Pipeline</h2>
          <p className="text-slate-400 mt-2">Track content from idea to publish</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-medium px-4 py-2 rounded-lg transition-colors">
          + New Content
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {pipelineStages.map((stage) => (
          <PipelineColumn
            key={stage.id}
            title={stage.title}
            color={stage.color}
            items={mockContent.filter((c) => c.stage === stage.id)}
          />
        ))}
      </div>
    </div>
  );
}
