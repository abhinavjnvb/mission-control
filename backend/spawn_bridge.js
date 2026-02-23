// spawn_bridge.js
// Mediator: spawn agents with values inheritance

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const RESULTS_DIR = '/tmp/mission-control-results';

if (!fs.existsSync(RESULTS_DIR)) {
  fs.mkdirSync(RESULTS_DIR, { recursive: true });
}

async function loadSoul(soulId){
  const p = `/root/.openclaw/workspace/skills/mission-control/souls/${soulId}.json`;
  if(!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p,'utf8'));
}

async function loadRole(roleId){
  const p = `/root/.openclaw/workspace/skills/mission-control/roles/${roleId}.json`;
  if(!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p,'utf8'));
}

async function isComplexTask(task){
  if((task||'').length > 400) return true;
  const complexKeywords = ['design','architecture','security','optimiz','scale','proof','analysis'];
  for(const k of complexKeywords) if(task.toLowerCase().includes(k)) return true;
  return false;
}

async function spawnAgent({roleId, task, owner, preferredModel}){
  const role = await loadRole(roleId);
  if(!role) throw new Error('role not found');

  const coreMapping = {
    developer: 'builder',
    writer: 'money_maker',
    designer: 'builder'
  };
  const coreSoulId = coreMapping[roleId] || 'operator';
  const coreSoul = await loadSoul(coreSoulId);

  const systemPromptParts = [];
  if(coreSoul) systemPromptParts.push(coreSoul.systemPrompt);
  if(role.promptTemplate) systemPromptParts.push(role.promptTemplate.replace('{{task}}', task));
  const systemPrompt = systemPromptParts.join('\n\n---\n\n');

  const complex = await isComplexTask(task);
  const model = preferredModel || (complex && role.allowedModels?.includes('moonshot/kimi-k2.5') 
    ? 'moonshot/kimi-k2.5' 
    : (role.model || 'openai/gpt-5-nano'));

  const agentId = `spawned-${Date.now()}`;
  const sessionKey = `agent:main:${agentId}`;
  const resultsFile = path.join(RESULTS_DIR, `${agentId}.json`);
  
  // Save initial state
  fs.writeFileSync(resultsFile, JSON.stringify({
    id: agentId,
    sessionKey: sessionKey,
    task: task,
    systemPrompt: systemPrompt,
    model: model,
    status: 'working',
    createdAt: Date.now(),
    results: [
      { type: 'system', content: `Task: ${task}`, timestamp: Date.now() },
      { type: 'user', content: task, timestamp: Date.now() }
    ]
  }));

  // Run the agent via sessions_send to a new session
  setImmediate(async () => {
    try {
      // Use sessions_send to create a new session and send the task
      const fullMessage = `${systemPrompt}\n\nTask: ${task}`;
      
      // Generate a session label
      const sessionLabel = `${role.name}: ${task.substring(0, 40)}`;
      
      // Run via openclaw agent with a target session
      // Use --agent main to run in main session context but with our message
      const cmd = `openclaw agent --agent main --message "${fullMessage.replace(/"/g, '\\"')}" --json 2>&1`;
      
      const output = execSync(cmd, { 
        encoding: 'utf8', 
        timeout: 300000,
        cwd: '/root/.openclaw/workspace'
      });
      
      // Parse the result
      let result;
      try {
        result = JSON.parse(output);
      } catch (e) {
        result = { text: output };
      }
      
      // Extract the actual response text
      let responseText = '';
      if (result.result && result.result.payloads && result.result.payloads[0]) {
        responseText = result.result.payloads[0].text;
      } else if (result.text) {
        responseText = result.text;
      } else {
        responseText = output;
      }
      
      // Update results file with output
      const data = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
      data.results.push({
        type: 'agent',
        content: responseText,
        timestamp: Date.now(),
        tokens: result.meta?.agentMeta?.usage?.total || result.result?.meta?.agentMeta?.usage?.total
      });
      data.status = 'completed';
      data.completedAt = Date.now();
      fs.writeFileSync(resultsFile, JSON.stringify(data, null, 2));
      
    } catch (error) {
      console.error(`[SpawnBridge] Error for ${agentId}:`, error.message);
      // Update with error
      try {
        const data = JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
        data.results.push({
          type: 'system',
          content: `Error: ${error.message}`,
          timestamp: Date.now()
        });
        data.status = 'error';
        fs.writeFileSync(resultsFile, JSON.stringify(data, null, 2));
      } catch (e) {}
    }
  });

  return { 
    ok: true, 
    model, 
    agentId,
    sessionKey,
    message: 'Agent spawned and running in background. Results will appear in Inspect after completion.'
  };
}

function getAgentResults(agentId) {
  const resultsFile = path.join(RESULTS_DIR, `${agentId}.json`);
  if (fs.existsSync(resultsFile)) {
    return JSON.parse(fs.readFileSync(resultsFile, 'utf8'));
  }
  return null;
}

function getAllAgentResults() {
  if (!fs.existsSync(RESULTS_DIR)) return [];
  
  const files = fs.readdirSync(RESULTS_DIR);
  return files
    .filter(f => f.endsWith('.json'))
    .map(f => {
      const data = JSON.parse(fs.readFileSync(path.join(RESULTS_DIR, f), 'utf8'));
      return data;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

module.exports = { spawnAgent, getAgentResults, getAllAgentResults, isComplexTask, loadSoul, loadRole };
