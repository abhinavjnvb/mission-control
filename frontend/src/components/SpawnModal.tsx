'use client';

import { useState } from 'react';
import { X, Cpu, Wrench, Clock } from 'lucide-react';
import { spawnAgent } from '@/lib/api';
import { useMissionControl } from '@/lib/store';
import { useToast } from '@/lib/toast';
import type { Agent } from '@/lib/store';

interface SpawnModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSpawn: () => void;
}

const roles = [
  { id: 'developer', name: 'Developer', avatar: '👨‍💻', defaultModel: 'openai/gpt-5-nano' },
  { id: 'writer', name: 'Writer', avatar: '✍️', defaultModel: 'openai/gpt-5-mini' },
  { id: 'designer', name: 'Designer', avatar: '🎨', defaultModel: 'openai/gpt-5-mini' },
  { id: 'researcher', name: 'Researcher', avatar: '🔍', defaultModel: 'openai/gpt-5-mini' },
];

const models = [
  { id: 'openai/gpt-5-nano', name: 'GPT-5 Nano', cost: 'Cheapest', speed: 'Fastest' },
  { id: 'openai/gpt-5-mini', name: 'GPT-5 Mini', cost: 'Low', speed: 'Fast' },
  { id: 'moonshot/kimi-k2.5', name: 'Kimi K2.5', cost: 'Higher', speed: 'Powerful' },
];

export function SpawnModal({ isOpen, onClose, onSpawn }: SpawnModalProps) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('developer');
  const [model, setModel] = useState('openai/gpt-5-nano');
  const [task, setTask] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { addActivity, addSpawnedAgent, addAgentResult } = useMissionControl();
  const { addToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !task.trim()) return;

    setIsLoading(true);
    try {
      const result = await spawnAgent(role, task, name, model);
      
      if (result.ok) {
        addToast(`Spawned ${name} successfully`, 'success');
        
        // Use the agentId returned from the API
        const agentId = result.agentId;
        const sessionKey = result.sessionKey;
        
        // Add the spawned agent to the store immediately
        const newAgent: Agent = {
          id: agentId,
          name: name,
          role: roles.find(r => r.id === role)?.name || 'Agent',
          model: model,
          status: 'working',
          currentTask: task,
          timeOnTask: 'Just now',
          avatar: roles.find(r => r.id === role)?.avatar || '🤖',
          sessionKey: sessionKey,
          lastSeen: Date.now(),
          results: [
            {
              id: `init-${Date.now()}`,
              type: 'system',
              content: `Task started: ${task}`,
              timestamp: Date.now(),
            },
            {
              id: `user-${Date.now()}`,
              type: 'user',
              content: task,
              timestamp: Date.now(),
            }
          ],
        };
        addSpawnedAgent(newAgent);
        
        addActivity({
          id: Date.now().toString(),
          type: 'spawn',
          agent: name,
          message: `Spawned new ${role} agent`,
          time: 'Just now',
        });
        onSpawn();
        onClose();
        // Reset form
        setName('');
        setTask('');
      } else {
        addToast(`Spawn failed: ${result.err}`, 'error');
      }
    } catch (error: any) {
      addToast(`Spawn error: ${error.message}`, 'error');
    }
    setIsLoading(false);
  };

  const selectedRole = roles.find(r => r.id === role);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div 
        className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-slate-100">Spawn New Agent</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Agent Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Dev-Helper"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
              required
            />
          </div>

          {/* Role */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Role</label>
            <div className="grid grid-cols-2 gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRole(r.id);
                    setModel(r.defaultModel);
                  }}
                  className={`flex items-center gap-2 p-3 rounded-lg border transition-colors ${
                    role === r.id
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600'
                  }`}
                >
                  <span className="text-xl">{r.avatar}</span>
                  <span className="text-sm font-medium">{r.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Model */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Model</label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 focus:outline-none focus:border-emerald-500"
            >
              {models.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.cost}, {m.speed}
                </option>
              ))}
            </select>
          </div>

          {/* Task */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">Initial Task</label>
            <textarea
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="What should this agent do?"
              rows={3}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
              required
            />
          </div>

          {/* Summary */}
          <div className="bg-slate-800/50 rounded-lg p-3 text-sm">
            <div className="flex items-center gap-2 text-slate-400 mb-2">
              <Cpu className="w-4 h-4" />
              <span>Spawning <strong className="text-slate-200">{name || 'Agent'}</strong> as <strong className="text-slate-200">{selectedRole?.name}</strong></span>
            </div>
            <div className="flex items-center gap-2 text-slate-500 text-xs">
              <Wrench className="w-3 h-3" />
              <span>Will inherit values from core soul</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !name.trim() || !task.trim()}
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-medium py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Spawning...' : 'Spawn Agent'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
