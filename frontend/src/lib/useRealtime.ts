'use client';

import { useEffect, useCallback, useState, useRef } from 'react';
import { useMissionControl } from './store';
import { fetchSessions, checkGatewayStatus } from './api';

const POLL_INTERVAL = 5000; // 5 seconds
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export function useRealTimeUpdates() {
  const { agents, setAgents, setGatewayStatus, deletedAgentIds, addAgentResult, updateAgent } = useMissionControl();
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  
  const agentsRef = useRef(agents);
  const deletedIdsRef = useRef(deletedAgentIds);
  
  useEffect(() => {
    agentsRef.current = agents;
  }, [agents]);
  
  useEffect(() => {
    deletedIdsRef.current = deletedAgentIds;
  }, [deletedAgentIds]);

  // Poll for spawned agent results from the results API
  const pollSpawnedAgents = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/api/spawned`);
      if (!response.ok) return;
      
      const allResults = await response.json();
      const currentAgents = agentsRef.current;
      
      for (const resultData of allResults) {
        const agent = currentAgents.find((a: any) => a.id === resultData.id);
        if (!agent) continue;
        
        // Check if status changed
        if (resultData.status !== agent.status) {
          updateAgent(agent.id, { status: resultData.status });
        }
        
        // Add any new results
        if (resultData.results && resultData.results.length > (agent.results?.length || 0)) {
          const existingResultIds = new Set(agent.results?.map((r: any) => r.id) || []);
          
          for (const result of resultData.results) {
            if (!existingResultIds.has(result.id || `${result.timestamp}-${result.type}`)) {
              addAgentResult(agent.id, {
                id: result.id || `result-${Date.now()}-${Math.random()}`,
                type: result.type,
                content: result.content,
                timestamp: result.timestamp,
                tokens: result.tokens
              });
            }
          }
        }
      }
    } catch (error) {
      // Silently fail
    }
  }, [addAgentResult, updateAgent]);

  const fetchData = useCallback(async () => {
    const status = await checkGatewayStatus();
    setGatewayStatus(status);

    if (status === 'online') {
      const sessions = await fetchSessions();
      
      const apiAgents = sessions
        .filter((session: any) => session.key && !session.key.includes('cron'))
        .map((session: any, index: number) => {
          const isMain = session.key === 'agent:main:main';
          const role = isMain ? 'Main Assistant' : 
                       session.key.includes('developer') ? 'Developer' :
                       session.key.includes('writer') ? 'Writer' :
                       session.key.includes('designer') ? 'Designer' : 'Agent';
          
          return {
            id: session.sessionId || session.key,
            name: isMain ? 'Lana' : `${role}-${index}`,
            role: role,
            model: session.modelProvider 
              ? `${session.modelProvider}/${session.model}` 
              : session.model || 'unknown',
            status: mapSessionStatus(session),
            currentTask: isMain ? 'Building Mission Control UI' : 'Active',
            timeOnTask: calculateTimeOnTask(session.updatedAt),
            avatar: getAvatarForRole(role),
            sessionKey: session.key,
            lastSeen: session.updatedAt,
          };
        });
      
      const currentAgents = agentsRef.current;
      const currentDeletedIds = deletedIdsRef.current;
      
      const agentMap = new Map();
      
      apiAgents.forEach((agent: any) => {
        if (!currentDeletedIds.includes(agent.id)) {
          agentMap.set(agent.id, agent);
        }
      });
      
      currentAgents.forEach((agent: any) => {
        if (agent.id.startsWith('spawned-') && !currentDeletedIds.includes(agent.id)) {
          agentMap.set(agent.id, agent);
        }
      });
      
      setAgents(Array.from(agentMap.values()));
      
      // Poll for spawned agent results
      await pollSpawnedAgents();
    }
  }, [setAgents, setGatewayStatus, pollSpawnedAgents]);

  const refresh = useCallback(async () => {
    setLastRefresh(Date.now());
    await fetchData();
  }, [fetchData]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, POLL_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchData]);

  useEffect(() => {
    fetchData();
  }, [lastRefresh]);

  return { refresh, lastRefresh };
}

function mapSessionStatus(session: any): 'idle' | 'working' | 'error' | 'offline' {
  const lastActive = session.updatedAt || 0;
  const now = Date.now();
  const isRecent = (now - lastActive) < 120000;
  
  if (session.abortedLastRun) return 'error';
  if (isRecent) return 'working';
  return 'idle';
}

function calculateTimeOnTask(lastActivity?: number): string | null {
  if (!lastActivity) return null;
  const diff = Math.floor((Date.now() - lastActivity) / 60000);
  
  if (diff < 1) return 'Just now';
  if (diff < 60) return `${diff}m`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h`;
  return `${Math.floor(diff / 1440)}d`;
}

function getAvatarForRole(role?: string): string {
  const avatars: Record<string, string> = {
    'Main Assistant': '🌿',
    'Developer': '👨‍💻',
    'Writer': '✍️',
    'Designer': '🎨',
    'Researcher': '🔍',
    'Ops': '⚙️',
    'QA': '🧪',
    'Agent': '🤖',
  };
  return avatars[role || ''] || '🤖';
}
