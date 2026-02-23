"use client";

import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { useState } from "react";

const mockEvents = [
  { id: "1", title: "Morning Briefing", time: "08:00", type: "cron", agent: "Lana" },
  { id: "2", title: "Code Review", time: "10:00", type: "task", agent: "Dev-1" },
  { id: "3", title: "Newsletter Draft", time: "14:00", type: "task", agent: "Writer-A" },
  { id: "4", title: "Daily Standup", time: "09:30", type: "meeting", agent: null },
];

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function Calendar() {
  const [currentWeek, setCurrentWeek] = useState("Feb 17 - Feb 23, 2026");

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl">
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <h3 className="font-semibold text-slate-100">{currentWeek}</h3>
        <div className="flex gap-2">
          <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-slate-400" />
          </button>
          <button className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-sm hover:bg-slate-700 transition-colors">
            Today
          </button>
          <button className="p-2 hover:bg-slate-800 rounded-lg transition-colors">
            <ChevronRight className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-800">
        {days.map((day) => (
          <div key={day} className="p-3 text-center border-r border-slate-800 last:border-r-0">
            <span className="text-sm text-slate-500">{day}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 min-h-[400px]">
        {days.map((day, i) => (
          <div key={day} className="border-r border-slate-800 last:border-r-0 p-2">
            <span className={`text-sm ${i === 3 ? "text-emerald-400 font-semibold" : "text-slate-400"}`}>
              {17 + i}
            </span>
            <div className="mt-2 space-y-1">
              {mockEvents.slice(0, i === 3 ? 2 : 1).map((event) => (
                <div
                  key={event.id}
                  className={`p-2 rounded text-xs ${
                    event.type === "cron"
                      ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                      : event.type === "meeting"
                      ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                      : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  }`}
                >
                  <div className="flex items-center gap-1 mb-1">
                    <Clock className="w-3 h-3" />
                    <span>{event.time}</span>
                  </div>
                  <p className="font-medium truncate">{event.title}</p>
                  {event.agent && <p className="text-slate-500 mt-1">@{event.agent}</p>}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
