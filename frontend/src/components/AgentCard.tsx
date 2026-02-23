'use client';

import { Play, Pause, Square, Eye, RefreshCw, Trash2 } from 'lucide-react';
import { pauseAgent, resumeAgent, stopAgent } from '@/lib/api';
import { useMissionControl } from '@/lib/store';
import { useToast } from '@/lib/toast';
import { useState } from 'react';

interface AgentCardProps {
  id: string;
  name: string;
  role: string;
  model: string;
  status: 'idle' | 'working' | 'error' | 'offline';
  currentTask: string | null;
  timeOnTask: string | null;
  avatar: string;
  sessionKey?: string;
  results?: { id: string; type: 'user' | 'agent' | 'system'; content: string; timestamp: number; tokens?: number }[];
}

const statusColors = {
  idle: 'bg-slate-500',
  working: 'bg-emerald-500 animate-pulse',
  error: 'bg-red-500',
  offline: 'bg-slate-700',
};

const statusLabels = {
  idle: 'Idle',
  working: 'Working',
  error: 'Error',
  offline: 'Offline',
};

export function AgentCard({ id, name, role, model, status, currentTask, timeOnTask, avatar, sessionKey, results }: AgentCardProps) {
  const { updateAgent, addActivity, deleteAgent } = useMissionControl();
  const { addToast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [showInspect, setShowInspect] = useState(false);

  const handlePause = async () => {
    if (!sessionKey) {
      // For spawned agents without real sessions, just update UI
      updateAgent(id, { status: 'idle' });
      addToast(`${name} paused`, 'success');
      addActivity({
        id: Date.now().toString(),
        type: 'pause',
        agent: name,
        message: 'Agent paused',
        time: 'Just now',
      });
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await pauseAgent(sessionKey);
      if (result.success) {
        updateAgent(id, { status: 'idle' });
        addToast(`${name} paused`, 'success');
        addActivity({
          id: Date.now().toString(),
          type: 'pause',
          agent: name,
          message: 'Agent paused',
          time: 'Just now',
        });
      } else {
        addToast(`Pause failed: ${result.error}`, 'error');
      }
    } catch (error: any) {
      // Fallback: just update UI
      updateAgent(id, { status: 'idle' });
      addToast(`${name} paused (local)`, 'success');
    }
    setIsLoading(false);
  };

  const handleResume = async () => {
    if (!sessionKey) {
      updateAgent(id, { status: 'working' });
      addToast(`${name} resumed`, 'success');
      addActivity({
        id: Date.now().toString(),
        type: 'resume',
        agent: name,
        message: 'Agent resumed',
        time: 'Just now',
      });
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await resumeAgent(sessionKey);
      if (result.success) {
        updateAgent(id, { status: 'working' });
        addToast(`${name} resumed`, 'success');
        addActivity({
          id: Date.now().toString(),
          type: 'resume',
          agent: name,
          message: 'Agent resumed',
          time: 'Just now',
        });
      } else {
        addToast(`Resume failed: ${result.error}`, 'error');
      }
    } catch (error: any) {
      updateAgent(id, { status: 'working' });
      addToast(`${name} resumed (local)`, 'success');
    }
    setIsLoading(false);
  };

  const handleStop = async () => {
    if (!sessionKey) {
      updateAgent(id, { status: 'offline' });
      addToast(`${name} stopped`, 'success');
      addActivity({
        id: Date.now().toString(),
        type: 'stop',
        agent: name,
        message: 'Agent stopped',
        time: 'Just now',
      });
      return;
    }
    
    setIsLoading(true);
    try {
      const result = await stopAgent(sessionKey);
      if (result.success) {
        updateAgent(id, { status: 'offline' });
        addToast(`${name} stopped`, 'success');
        addActivity({
          id: Date.now().toString(),
          type: 'stop',
          agent: name,
          message: 'Agent stopped',
          time: 'Just now',
        });
      } else {
        addToast(`Stop failed: ${result.error}`, 'error');
      }
    } catch (error: any) {
      updateAgent(id, { status: 'offline' });
      addToast(`${name} stopped (local)`, 'success');
    }
    setIsLoading(false);
  };

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) {
      return;
    }

    setIsLoading(true);
    try {
      // Stop first if possible
      if (sessionKey) {
        await stopAgent(sessionKey).catch(() => {});
      }
      
      // Delete from store
      deleteAgent(id);
      addToast(`${name} deleted`, 'success');
      addActivity({
        id: Date.now().toString(),
        type: 'stop',
        agent: name,
        message: 'Agent deleted',
        time: 'Just now',
      });
    } catch (error: any) {
      deleteAgent(id);
      addToast(`${name} removed from dashboard`, 'success');
    }
    setIsLoading(false);
  };

  const handleInspect = () => {
    setShowInspect(true);
  };

  return (
    <>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-2xl">
              {avatar}
            </div>
            <div>
              <h3 className="font-semibold text-slate-100">{name}</h3>
              <p className="text-sm text-slate-500">{role}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
            <span className="text-xs text-slate-400">{statusLabels[status]}</span>
          </div>
        </div>

        <div className="space-y-3 mb-4">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Model</span>
            <span className="text-slate-300 font-mono text-xs">{model}</span>
          </div>
          {currentTask && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Current Task</span>
              <span className="text-slate-300 text-right max-w-[150px] truncate">{currentTask}</span>
            </div>
          )}
          {timeOnTask && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Time</span>
              <span className="text-slate-300">{timeOnTask}</span>
            </div>
          )}
          {sessionKey && (
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">Session</span>
              <span className="text-slate-400 font-mono text-xs truncate max-w-[120px]">{sessionKey}</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          <button 
            onClick={handleInspect}
            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            disabled={isLoading}
          >
            <Eye className="w-4 h-4" />
            Inspect
          </button>
          
          {status === 'working' ? (
            <button 
              onClick={handlePause}
              disabled={isLoading}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-amber-400 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          ) : status === 'idle' ? (
            <button 
              onClick={handleResume}
              disabled={isLoading}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Play className="w-4 h-4" />
              Start
            </button>
          ) : (
            <button 
              onClick={handleResume}
              disabled={isLoading}
              className="flex-1 bg-slate-800 hover:bg-slate-700 text-emerald-400 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              Restart
            </button>
          )}
          
          <button 
            onClick={handleStop}
            disabled={isLoading || status === 'offline'}
            className="px-3 bg-slate-800 hover:bg-slate-700 text-slate-400 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Square className="w-4 h-4" />
          </button>
          
          <button 
            onClick={handleDelete}
            disabled={isLoading}
            className="px-3 bg-slate-800 hover:bg-red-500/20 hover:text-red-400 text-slate-500 py-2 rounded-lg transition-colors disabled:opacity-50"
            title="Delete agent"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Inspect Modal */}
      {showInspect && (
        <InspectModal 
          agent={{ id, name, role, model, status, currentTask, timeOnTask, avatar, sessionKey, results }}
          onClose={() => setShowInspect(false)}
        />
      )}
    </>
  );
}

function InspectModal({ agent, onClose }: { agent: AgentCardProps; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-100">Agent Details</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300">
            <Square className="w-5 h-5 rotate-45" />
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center text-3xl">
              {agent.avatar}
            </div>
            <div>
              <h4 className="font-semibold text-slate-100">{agent.name}</h4>
              <p className="text-xs text-slate-500">{agent.role}</p>
              <span className={`inline-flex items-center gap-1 text-xs mt-1 ${
                agent.status === 'working' ? 'text-emerald-400' :
                agent.status === 'error' ? 'text-red-400' :
                agent.status === 'idle' ? 'text-amber-400' :
                'text-slate-500'
              }`}>
                <span className={`w-2 h-2 rounded-full ${
                  agent.status === 'working' ? 'bg-emerald-500 animate-pulse' :
                  agent.status === 'error' ? 'bg-red-500' :
                  agent.status === 'idle' ? 'bg-amber-500' :
                  'bg-slate-500'
                }`} />
                {agent.status}
              </span>
            </div>
          </div>
          
          <div className="bg-slate-800 rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">ID</span>
              <span className="text-slate-300 font-mono text-xs">{agent.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Model</span>
              <span className="text-slate-300 font-mono text-xs">{agent.model}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Session Key</span>
              <span className="text-slate-300 font-mono text-xs truncate max-w-[150px]">{agent.sessionKey || 'N/A'}</span>
            </div>
            {agent.currentTask && (
              <div className="flex justify-between">
                <span className="text-slate-500">Current Task</span>
                <span className="text-slate-300 text-right">{agent.currentTask}</span>
              </div>
            )}
            {agent.timeOnTask && (
              <div className="flex justify-between">
                <span className="text-slate-500">Time on Task</span>
                <span className="text-slate-300">{agent.timeOnTask}</span>
              </div>
            )}
          </div>
          
          {/* Results Section */}
          {agent.results && agent.results.length > 0 && (
            <div className="mt-4">
              <h5 className="text-sm font-medium text-slate-300 mb-2">Results / Output</h5>
              <div className="bg-slate-800 rounded-lg p-4 max-h-[300px] overflow-y-auto space-y-3">
                {agent.results.map((result) => (
                  <div 
                    key={result.id} 
                    className={`p-3 rounded-lg text-sm ${
                      result.type === 'user' ? 'bg-blue-500/10 border border-blue-500/20' :
                      result.type === 'agent' ? 'bg-emerald-500/10 border border-emerald-500/20' :
                      'bg-slate-700/50 border border-slate-600/30'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-medium ${
                        result.type === 'user' ? 'text-blue-400' :
                        result.type === 'agent' ? 'text-emerald-400' :
                        'text-slate-400'
                      }`}>
                        {result.type === 'user' ? 'You' : result.type === 'agent' ? agent.name : 'System'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(result.timestamp).toLocaleTimeString()}
                      </span>
                      {result.tokens && (
                        <span className="text-xs text-slate-600">
                          {result.tokens} tokens
                        </span>
                      )}
                    </div>
                    <div className="text-slate-300 whitespace-pre-wrap">{result.content}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {(!agent.results || agent.results.length === 0) && (
            <p className="text-xs text-slate-500">
              No results yet. The agent is still processing or no output was generated.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
