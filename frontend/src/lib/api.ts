// OpenClaw API Bridge - Real implementation

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export async function fetchSessions(): Promise<any[]> {
  try {
    const response = await fetch(`${API_BASE}/api/sessions`);
    if (!response.ok) throw new Error('Failed to fetch sessions');
    const data = await response.json();
    return data.sessions || [];
  } catch (error) {
    console.error('Error fetching sessions:', error);
    return [];
  }
}

export async function fetchSessionHistory(sessionKey: string): Promise<any[]> {
  try {
    const response = await fetch(`${API_BASE}/api/sessions/${encodeURIComponent(sessionKey)}/history`);
    if (!response.ok) throw new Error('Failed to fetch history');
    return await response.json();
  } catch (error) {
    console.error('Error fetching history:', error);
    return [];
  }
}

export async function spawnAgent(roleId: string, task: string, name: string, model: string): Promise<any> {
  try {
    const response = await fetch(`${API_BASE}/api/spawn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ roleId, task, name, model }),
    });
    if (!response.ok) throw new Error('Failed to spawn agent');
    return await response.json();
  } catch (error) {
    console.error('Error spawning agent:', error);
    throw error;
  }
}

export async function pauseAgent(sessionKey: string): Promise<any> {
  try {
    const response = await fetch(`${API_BASE}/api/sessions/${encodeURIComponent(sessionKey)}/pause`, {
      method: 'POST',
    });
    return await response.json();
  } catch (error) {
    console.error('Error pausing agent:', error);
    throw error;
  }
}

export async function resumeAgent(sessionKey: string): Promise<any> {
  try {
    const response = await fetch(`${API_BASE}/api/sessions/${encodeURIComponent(sessionKey)}/resume`, {
      method: 'POST',
    });
    return await response.json();
  } catch (error) {
    console.error('Error resuming agent:', error);
    throw error;
  }
}

export async function stopAgent(sessionKey: string): Promise<any> {
  try {
    const response = await fetch(`${API_BASE}/api/sessions/${encodeURIComponent(sessionKey)}/stop`, {
      method: 'POST',
    });
    return await response.json();
  } catch (error) {
    console.error('Error stopping agent:', error);
    throw error;
  }
}

export async function checkGatewayStatus(): Promise<'online' | 'offline' | 'error'> {
  try {
    const response = await fetch(`${API_BASE}/api/status`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });
    const data = await response.json();
    return data.online ? 'online' : 'error';
  } catch {
    return 'offline';
  }
}
