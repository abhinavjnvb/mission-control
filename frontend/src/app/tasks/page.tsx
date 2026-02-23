import { KanbanBoard } from "@/components/KanbanBoard";

export default function TasksPage() {
  return (
    <div className="p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-100">Task Board</h2>
          <p className="text-slate-400 mt-2">Manage work across your team</p>
        </div>
        <button className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-medium px-4 py-2 rounded-lg transition-colors">
          + New Task
        </button>
      </header>

      <KanbanBoard />
    </div>
  );
}
