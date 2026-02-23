// Convex schema scaffold (types)
export const schema = {
  tasks: {
    // Task document
    title: 'string',
    body: 'string',
    status: 'string', // idea, backlog, assigned, in_progress, review, done, blocked, cancelled
    assignee: 'string', // agent id or user id
    owner: 'string',
    priority: 'number',
    tags: ['string'],
    createdAt: 'number',
    dueAt: 'number',
    startedAt: 'number',
    finishedAt: 'number',
    lastUpdateAt: 'number',
    history: [{ ts: 'number', actor: 'string', action: 'string', note: 'string' }],
    attachments: [{ type: 'string', url: 'string', name: 'string' }],
    shortSnippet: 'string',
    spawnTemplate: 'string'
  },
  agents: {
    // Agent document
    name: 'string',
    role: 'string',
    model: 'string',
    tools: ['string'],
    status: 'string', // idle, working, stuck, error, offline
    sessionKey: 'string',
    lastSeen: 'number',
    currentTaskId: 'string',
    elapsedMs: 'number',
    costEstimateCents: 'number'
  },
  memories: {
    title: 'string',
    text: 'string',
    source: 'string',
    tags: ['string'],
    createdAt: 'number',
    sessionKey: 'string',
    excerpt: 'string'
  },
  roleTemplates: {
    id: 'string',
    definition: 'json'
  },
  events: {
    ts: 'number',
    type: 'string',
    payload: 'json'
  }
};
