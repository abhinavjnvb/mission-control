import { MemoryList } from "@/components/MemoryList";
import { Search } from "lucide-react";

export default function MemoryPage() {
  return (
    <div className="p-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-slate-100">Memory</h2>
        <p className="text-slate-400 mt-2">Searchable archive of memories and context</p>
      </header>

      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
        <input
          type="text"
          placeholder="Search memories..."
          className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-12 pr-4 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
      </div>

      <MemoryList />
    </div>
  );
}
