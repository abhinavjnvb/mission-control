'use client';

import { Terminal, CheckCircle, AlertCircle, Pause, Play, Square } from 'lucide-react';
import { useMissionControl } from '@/lib/store';

const iconMap = {
  spawn: Terminal,
  complete: CheckCircle,
  error: AlertCircle,
  pause: Pause,
  resume: Play,
  stop: Square,
};

const colorMap = {
  spawn: 'bg-blue-500/20 text-blue-400',
  complete: 'bg-emerald-500/20 text-emerald-400',
  error: 'bg-red-500/20 text-red-400',
  pause: 'bg-amber-500/20 text-amber-400',
  resume: 'bg-emerald-500/20 text-emerald-400',
  stop: 'bg-slate-500/20 text-slate-400',
};

export function ActivityFeed() {
  const { activities } = useMissionControl();

  // Default activities if none exist
  const displayActivities = activities.length > 0 ? activities : [
    { id: '1', type: 'spawn' as const, agent: 'System', message: 'Mission Control initialized', time: 'Just now' },
  ];

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
      <h3 className="font-semibold text-slate-100 mb-4">Recent Activity</h3>
      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {displayActivities.map((activity) => {
          const Icon = iconMap[activity.type];
          return (
            <div key={activity.id} className="flex gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colorMap[activity.type]}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-slate-300">
                  <span className="font-medium text-slate-100">{activity.agent}</span>{' '}
                  {activity.message}
                </p>
                <p className="text-xs text-slate-500 mt-1">{activity.time}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
