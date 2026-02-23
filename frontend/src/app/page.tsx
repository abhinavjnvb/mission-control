'use client';

import { AgentCard } from '@/components/AgentCard';
import { ActivityFeed } from '@/components/ActivityFeed';
import { SpawnModal } from '@/components/SpawnModal';
import { useMissionControl } from '@/lib/store';
import { useRealTimeUpdates } from '@/lib/useRealtime';
import { useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function OfficePage() {
  const { agents, gatewayStatus } = useMissionControl();
  const [showSpawnModal, setShowSpawnModal] = useState(false);
  
  // Enable real-time polling and get refresh function
  const { refresh } = useRealTimeUpdates();

  // Use mock data if no real agents yet
  const displayAgents = agents.length > 0 ? agents : [
    {
      id: '1',
      name: 'Lana',
      role: 'Main Assistant',
      model: 'moonshot/kimi-k2.5',
      status: 'working' as const,
      currentTask: 'Building Mission Control UI',
      timeOnTask: '45m',
      avatar: '🌿',
      sessionKey: 'agent:main:main',
    },
  ];

  return (
    <div className="p-8">
      <header className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-100">Office</h2>
            <p className="text-slate-400 mt-2">Live view of all active agents and their current work</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={refresh}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-400 rounded-lg transition-colors"
              title="Refresh agents"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              gatewayStatus === 'online' 
                ? 'bg-emerald-500/20 text-emerald-400' 
                : gatewayStatus === 'error'
                ? 'bg-amber-500/20 text-amber-400'
                : 'bg-red-500/20 text-red-400'
            }`}>
              Gateway: {gatewayStatus}
            </span>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {displayAgents.map((agent) => (
              <AgentCard key={agent.id} {...agent} />
            ))}
            <button 
              onClick={() => setShowSpawnModal(true)}
              className="border-2 border-dashed border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center text-slate-500 hover:border-slate-500 hover:text-slate-300 transition-colors min-h-[200px]"
            >
              <span className="text-4xl mb-2">+</span>
              <span className="font-medium">Spawn New Agent</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>

      <SpawnModal
        isOpen={showSpawnModal}
        onClose={() => setShowSpawnModal(false)}
        onSpawn={() => {
          // Force refresh after spawn
          setTimeout(() => refresh(), 2000);
        }}
      />
    </div>
  );
}
