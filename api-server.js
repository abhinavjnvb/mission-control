const express = require('express');
const cors = require('cors');
const { execSync } = require('child_process');
const WebSocket = require('ws');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;
const GATEWAY_URL = process.env.GATEWAY_URL || 'ws://127.0.0.1:8080';
const GATEWAY_TOKEN = process.env.GATEWAY_TOKEN || '';

app.use(cors());
app.use(express.json());

// Helper to call Gateway via WebSocket
async function callGateway(method, params) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(GATEWAY_URL, [], {
      headers: GATEWAY_TOKEN ? { 'Authorization': `Bearer ${GATEWAY_TOKEN}` } : {}
    });
    
    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error('Gateway timeout'));
    }, 10000);
    
    ws.on('open', () => {
      ws.send(JSON.stringify({
        jsonrpc: '2.0',
        id: Date.now().toString(),
        method,
        params
      }));
    });
    
    ws.on('message', (data) => {
      clearTimeout(timeout);
      try {
        const response = JSON.parse(data);
        ws.close();
        if (response.error) {
          reject(new Error(response.error.message || 'Gateway error'));
        } else {
          resolve(response.result);
        }
      } catch (e) {
        reject(e);
      }
    });
    
    ws.on('error', (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });
}

// Helper to run OpenClaw commands
function runOpenClaw(args) {
  try {
    const output = execSync(`openclaw ${args}`, {
      encoding: 'utf8',
      timeout: 30000,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return { success: true, output };
  } catch (error) {
    return { success: false, error: error.message, output: error.stdout };
  }
}

// Get all sessions
app.get('/api/sessions', async (req, res) => {
  try {
    const result = runOpenClaw('sessions --json');
    if (result.success) {
      const data = JSON.parse(result.output);
      res.json(data);
    } else {
      res.json({ count: 0, sessions: [] });
    }
  } catch (error) {
    console.error('Error fetching sessions:', error);
    res.json({ count: 0, sessions: [] });
  }
});

// Get session history
app.get('/api/sessions/:key/history', async (req, res) => {
  try {
    // Try to read session file directly
    const sessionPath = `/root/.openclaw/agents/main/sessions/${req.params.key}.json`;
    if (fs.existsSync(sessionPath)) {
      const data = fs.readFileSync(sessionPath, 'utf8');
      res.json(JSON.parse(data));
    } else {
      res.json([]);
    }
  } catch (error) {
    console.error('Error fetching history:', error);
    res.json([]);
  }
});

// Spawn new agent
app.post('/api/spawn', async (req, res) => {
  const { roleId, task, name, model } = req.body;
  
  try {
    // Load role and soul templates
    const spawnBridge = require('./backend/spawn_bridge.js');
    const result = await spawnBridge.spawnAgent({ 
      roleId, 
      task: task || 'New task from Mission Control',
      owner: 'user',
      preferredModel: model
    });
    
    res.json(result);
  } catch (error) {
    console.error('Spawn error:', error);
    res.status(500).json({ ok: false, err: error.message });
  }
});

// Get spawned agent results
app.get('/api/spawned/:agentId/results', async (req, res) => {
  try {
    const spawnBridge = require('./backend/spawn_bridge.js');
    const results = spawnBridge.getAgentResults(req.params.agentId);
    
    if (results) {
      res.json(results);
    } else {
      res.status(404).json({ error: 'Agent results not found' });
    }
  } catch (error) {
    console.error('Get results error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get all spawned agent results
app.get('/api/spawned', async (req, res) => {
  try {
    const spawnBridge = require('./backend/spawn_bridge.js');
    const results = spawnBridge.getAllAgentResults();
    res.json(results);
  } catch (error) {
    console.error('Get all results error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Send message to session (for pause/resume/stop)
app.post('/api/sessions/:key/message', async (req, res) => {
  const { message } = req.body;
  const { key } = req.params;
  
  try {
    // Extract session ID from key or use key directly
    const sessionId = key.includes(':') ? key.split(':').pop() : key;
    
    // For main session, use special handling
    if (key === 'agent:main:main') {
      // Send via message tool to the main session
      const result = runOpenClaw(`message send --target main --message "${message.replace(/"/g, '\\"')}" --json`);
      res.json(result);
      return;
    }
    
    res.json({ success: false, error: 'Session not controllable via API' });
  } catch (error) {
    console.error('Message error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Pause agent - send PAUSE command
app.post('/api/sessions/:key/pause', async (req, res) => {
  const { key } = req.params;
  
  try {
    // Store pause state in a simple file-based system
    const statePath = `/tmp/mission-control-agent-states.json`;
    let states = {};
    if (fs.existsSync(statePath)) {
      states = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    }
    states[key] = { status: 'idle', pausedAt: Date.now() };
    fs.writeFileSync(statePath, JSON.stringify(states));
    
    res.json({ success: true, action: 'pause', message: 'Agent marked as paused' });
  } catch (error) {
    console.error('Pause error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Resume agent - send RESUME command
app.post('/api/sessions/:key/resume', async (req, res) => {
  const { key } = req.params;
  
  try {
    // Update pause state
    const statePath = `/tmp/mission-control-agent-states.json`;
    let states = {};
    if (fs.existsSync(statePath)) {
      states = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    }
    states[key] = { status: 'working', resumedAt: Date.now() };
    fs.writeFileSync(statePath, JSON.stringify(states));
    
    res.json({ success: true, action: 'resume', message: 'Agent marked as resumed' });
  } catch (error) {
    console.error('Resume error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Stop agent
app.post('/api/sessions/:key/stop', async (req, res) => {
  const { key } = req.params;
  
  try {
    // Update state to offline
    const statePath = `/tmp/mission-control-agent-states.json`;
    let states = {};
    if (fs.existsSync(statePath)) {
      states = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    }
    states[key] = { status: 'offline', stoppedAt: Date.now() };
    fs.writeFileSync(statePath, JSON.stringify(states));
    
    res.json({ success: true, action: 'stop', message: 'Agent marked as stopped' });
  } catch (error) {
    console.error('Stop error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get agent state
app.get('/api/sessions/:key/state', async (req, res) => {
  const { key } = req.params;
  
  try {
    const statePath = `/tmp/mission-control-agent-states.json`;
    if (fs.existsSync(statePath)) {
      const states = JSON.parse(fs.readFileSync(statePath, 'utf8'));
      res.json(states[key] || { status: 'unknown' });
    } else {
      res.json({ status: 'unknown' });
    }
  } catch (error) {
    res.json({ status: 'unknown' });
  }
});

// Get cron jobs
app.get('/api/crons', (req, res) => {
  const result = runOpenClaw('cron list --json');
  if (result.success) {
    try {
      const crons = JSON.parse(result.output);
      res.json(crons);
    } catch {
      res.json([]);
    }
  } else {
    res.status(500).json({ error: result.error });
  }
});

// Search memories
app.get('/api/memory/search', (req, res) => {
  const { q } = req.query;
  const result = runOpenClaw(`memory search "${q}" --json`);
  if (result.success) {
    try {
      const memories = JSON.parse(result.output);
      res.json(memories);
    } catch {
      res.json([]);
    }
  } else {
    res.status(500).json({ error: result.error });
  }
});

// Gateway status - try to connect directly
app.get('/api/status', async (req, res) => {
  try {
    // Try to connect to gateway WebSocket directly
    const ws = new WebSocket(GATEWAY_URL, [], {
      headers: GATEWAY_TOKEN ? { 'Authorization': `Bearer ${GATEWAY_TOKEN}` } : {}
    });
    
    const timeout = setTimeout(() => {
      ws.close();
      res.json({ online: false, error: 'Connection timeout' });
    }, 3000);
    
    ws.on('open', () => {
      clearTimeout(timeout);
      ws.close();
      res.json({ online: true });
    });
    
    ws.on('error', (err) => {
      clearTimeout(timeout);
      res.json({ online: false, error: err.message });
    });
  } catch (error) {
    res.json({ online: false, error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Mission Control API running on port ${PORT}`);
});
