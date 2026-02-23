import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Agent {
  id: string;
  name: string;
  role: string;
  model: string;
  status: 'idle' | 'working' | 'error' | 'offline';
  currentTask: string | null;
  timeOnTask: string | null;
  avatar: string;
  sessionKey?: string;
  lastSeen?: number;
  results?: AgentResult[];
}

export interface AgentResult {
  id: string;
  type: 'user' | 'agent' | 'system';
  content: string;
  timestamp: number;
  tokens?: number;
}

export interface Task {
  id: string;
  title: string;
  assignee: string | null;
  status: 'backlog' | 'in_progress' | 'review' | 'done';
  priority: 'high' | 'medium' | 'low';
  dueDate: string;
  description?: string;
}

export interface ContentItem {
  id: string;
  title: string;
  stage: 'idea' | 'script' | 'thumbnail' | 'filming' | 'publish';
  assignee: string | null;
  eta: string | null;
}

export interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  type: 'cron' | 'task' | 'meeting';
  agent: string | null;
  day: number;
}

interface MissionControlState {
  // Agents
  agents: Agent[];
  setAgents: (agents: Agent[]) => void;
  updateAgent: (id: string, updates: Partial<Agent>) => void;
  deletedAgentIds: string[];
  deleteAgent: (id: string) => void;
  addSpawnedAgent: (agent: Agent) => void;
  addAgentResult: (agentId: string, result: AgentResult) => void;
  
  // Tasks
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  moveTask: (id: string, newStatus: Task['status']) => void;
  deleteTask: (id: string) => void;
  
  // Content Pipeline
  content: ContentItem[];
  setContent: (content: ContentItem[]) => void;
  updateContent: (id: string, updates: Partial<ContentItem>) => void;
  moveContent: (id: string, newStage: ContentItem['stage']) => void;
  
  // Calendar
  events: CalendarEvent[];
  setEvents: (events: CalendarEvent[]) => void;
  
  // Gateway
  gatewayStatus: 'online' | 'offline' | 'error';
  setGatewayStatus: (status: 'online' | 'offline' | 'error') => void;
  
  // Activity
  activities: Activity[];
  addActivity: (activity: Activity) => void;
}

export interface Activity {
  id: string;
  type: 'spawn' | 'complete' | 'error' | 'pause' | 'resume' | 'stop';
  agent: string;
  message: string;
  time: string;
}

export const useMissionControl = create<MissionControlState>()(
  persist(
    (set) => ({
      // Initial state
      agents: [],
      tasks: [],
      content: [],
      events: [],
      gatewayStatus: 'offline',
      activities: [],
      deletedAgentIds: [],
      
      // Actions
      setAgents: (agents) => set((state) => ({ 
        agents: agents.filter(a => !state.deletedAgentIds.includes(a.id))
      })),
      updateAgent: (id, updates) => set((state) => ({
        agents: state.agents.map(a => a.id === id ? { ...a, ...updates } : a)
      })),
      deleteAgent: (id) => set((state) => ({
        agents: state.agents.filter(a => a.id !== id),
        deletedAgentIds: [...state.deletedAgentIds, id]
      })),
      addSpawnedAgent: (agent) => set((state) => {
        const newAgents = [...state.agents.filter(a => a.id !== agent.id), agent];
        return { agents: newAgents };
      }),
      addAgentResult: (agentId, result) => set((state) => ({
        agents: state.agents.map(a => 
          a.id === agentId 
            ? { ...a, results: [...(a.results || []), result] }
            : a
        )
      })),
      
      setTasks: (tasks) => set({ tasks }),
      addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
      })),
      moveTask: (id, newStatus) => set((state) => ({
        tasks: state.tasks.map(t => t.id === id ? { ...t, status: newStatus } : t)
      })),
      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter(t => t.id !== id)
      })),
      
      setContent: (content) => set({ content }),
      updateContent: (id, updates) => set((state) => ({
        content: state.content.map(c => c.id === id ? { ...c, ...updates } : c)
      })),
      moveContent: (id, newStage) => set((state) => ({
        content: state.content.map(c => c.id === id ? { ...c, stage: newStage } : c)
      })),
      
      setEvents: (events) => set({ events }),
      setGatewayStatus: (gatewayStatus) => set({ gatewayStatus }),
      
      addActivity: (activity) => set((state) => ({
        activities: [activity, ...state.activities.slice(0, 49)] // Keep last 50
      })),
    }),
    {
      name: 'mission-control-storage',
      partialize: (state) => ({
        tasks: state.tasks,
        content: state.content,
        events: state.events,
        activities: state.activities,
        deletedAgentIds: state.deletedAgentIds,
      }),
    }
  )
);
