'use client';

import { User, Clock } from "lucide-react";

interface PipelineItem {
  id: string;
  title: string;
  stage: string;
  assignee: string | null;
  eta: string | null;
}

interface PipelineColumnProps {
  title: string;
  color: string;
  items: PipelineItem[];
}

export function PipelineColumn({ title, color, items }: PipelineColumnProps) {
  return (
    <div className="bg-slate-900/50 rounded-xl min-h-[400px]">
      <div className={`p-3 border-b-2 ${color}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-100 text-sm">{title}</h3>
          <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
            {items.length}
          </span>
        </div>
      </div>
      <div className="p-3 space-y-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-slate-800 border border-slate-700 rounded-lg p-3 hover:border-slate-600 transition-colors cursor-pointer"
          >
            <h4 className="font-medium text-slate-100 text-sm mb-2">{item.title}</h4>
            <div className="flex items-center justify-between text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <User className="w-3 h-3" />
                <span>{item.assignee || "Unassigned"}</span>
              </div>
              {item.eta && (
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{item.eta}</span>
                </div>
              )}
            </div>
          </div>
        ))}
        <button className="w-full py-2 text-slate-500 hover:text-slate-300 text-xs transition-colors">
          + Add
        </button>
      </div>
    </div>
  );
}
