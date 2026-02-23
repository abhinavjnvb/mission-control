'use client';

import { Cpu, Wrench, Clock, Layers, Play } from "lucide-react";

interface RoleCardProps {
  id: string;
  name: string;
  model: string;
  fallbackModel: string;
  tools: string[];
  timeout: string;
  maxConcurrent: number;
  description: string;
  avatar: string;
}

export function RoleCard({ name, model, fallbackModel, tools, timeout, maxConcurrent, description, avatar }: RoleCardProps) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-2xl">
            {avatar}
          </div>
          <div>
            <h3 className="font-semibold text-slate-100">{name}</h3>
            <p className="text-xs text-slate-500">{description}</p>
          </div>
        </div>
        <button className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 rounded-lg text-sm hover:bg-emerald-500/30 transition-colors flex items-center gap-2">
          <Play className="w-4 h-4" />
          Spawn
        </button>
      </div>

      <div className="space-y-2 text-sm mb-4">
        <div className="flex items-center justify-between">
          <span className="text-slate-500 flex items-center gap-2">
            <Cpu className="w-4 h-4" />
            Model
          </span>
          <span className="text-slate-300 font-mono text-xs">{model}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 flex items-center gap-2">
            <Layers className="w-4 h-4" />
            Fallback
          </span>
          <span className="text-slate-300 font-mono text-xs">{fallbackModel}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Timeout
          </span>
          <span className="text-slate-300">{timeout}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-slate-500 flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Tools
          </span>
          <span className="text-slate-300">{tools.length} enabled</span>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-slate-800">
        <span className="text-xs text-slate-500">Max concurrent: {maxConcurrent}</span>
        <button className="text-slate-400 hover:text-slate-200 text-sm transition-colors">
          Edit Role →
        </button>
      </div>
    </div>
  );
}
