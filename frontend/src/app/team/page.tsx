import { RoleCard } from "@/components/RoleCard";

const mockRoles = [
  {
    id: "developer",
    name: "Developer",
    model: "openai/gpt-5-nano",
    fallbackModel: "moonshot/kimi-k2.5",
    tools: ["exec", "git", "web_fetch"],
    timeout: "10m",
    maxConcurrent: 2,
    description: "Run tests, write code changes, and produce diffs.",
    avatar: "👨‍💻",
  },
  {
    id: "writer",
    name: "Writer",
    model: "openai/gpt-5-mini",
    fallbackModel: "moonshot/kimi-k2.5",
    tools: ["web_search", "web_fetch"],
    timeout: "5m",
    maxConcurrent: 3,
    description: "Draft content, newsletters, and documentation.",
    avatar: "✍️",
  },
  {
    id: "designer",
    name: "Designer",
    model: "openai/gpt-5-mini",
    fallbackModel: "moonshot/kimi-k2.5",
    tools: ["image", "web_fetch"],
    timeout: "5m",
    maxConcurrent: 2,
    description: "Create visual assets and review UI/UX.",
    avatar: "🎨",
  },
  {
    id: "researcher",
    name: "Researcher",
    model: "openai/gpt-5-mini",
    fallbackModel: "moonshot/kimi-k2.5",
    tools: ["web_search", "web_fetch", "exec"],
    timeout: "15m",
    maxConcurrent: 2,
    description: "Deep research and analysis on any topic.",
    avatar: "🔍",
  },
];

export default function TeamPage() {
  return (
    <div className="p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-100">Team & Roles</h2>
          <p className="text-slate-400 mt-2">Manage agent role templates and configurations</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-medium px-4 py-2 rounded-lg transition-colors">
          + New Role
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {mockRoles.map((role) => (
          <RoleCard key={role.id} {...role} />
        ))}
      </div>

      <div className="mt-8 bg-slate-900 border border-slate-800 rounded-xl p-6">
        <h3 className="font-semibold text-slate-100 mb-4">Core Souls (Values Inheritance)</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { id: "architect", name: "Architect", role: "Strategy", avatar: "🏗️" },
            { id: "builder", name: "Builder", role: "Execution", avatar: "🔨" },
            { id: "money-maker", name: "Money Maker", role: "Growth", avatar: "💰" },
            { id: "operator", name: "Operator", role: "Operations", avatar: "⚙️" },
          ].map((soul) => (
            <div
              key={soul.id}
              className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{soul.avatar}</span>
                <div>
                  <h4 className="font-medium text-slate-100">{soul.name}</h4>
                  <p className="text-xs text-slate-500">{soul.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
