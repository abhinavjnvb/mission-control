'use client';

import { LayoutDashboard, CheckSquare, Film, CalendarDays, Brain, Users } from 'lucide-react';
import Link from 'next/link';
import { useMissionControl } from '@/lib/store';

const navItems = [
  { href: '/', label: 'Office', icon: LayoutDashboard },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/memory', label: 'Memory', icon: Brain },
  { href: '/team', label: 'Team', icon: Users },
];

export function Navigation() {
  const { gatewayStatus, agents } = useMissionControl();

  const statusColor = {
    online: 'text-emerald-400',
    offline: 'text-red-400',
    error: 'text-amber-400',
  };

  const activeAgentCount = agents.filter(a => a.status === 'working').length;

  return (
    <nav className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col">
      <div className="p-6 border-b border-slate-800">
        <h1 className="text-xl font-bold text-emerald-400">🦞 Mission Control</h1>
        <p className="text-xs text-slate-500 mt-1">OpenClaw Digital Office</p>
      </div>
      <div className="flex-1 py-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-3 px-6 py-3 text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 transition-colors"
          >
            <item.icon className="w-5 h-5" />
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </div>
      <div className="p-4 border-t border-slate-800">
        <div className="text-xs text-slate-500 space-y-1">
          <p>Gateway: <span className={statusColor[gatewayStatus]}>● {gatewayStatus}</span></p>
          <p>Active Agents: {activeAgentCount}</p>
          <p>Total Agents: {agents.length}</p>
        </div>
      </div>
    </nav>
  );
}
