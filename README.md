# Mission Control

Digital Office / Mission Control dashboard for OpenClaw — visualize agents, tasks, calendar, content pipeline, memory, and team.

## Structure

```
mission-control/
├── backend/
│   └── spawn_bridge.js       # Agent spawning with values inheritance
├── convex/
│   └── schema.js             # Database schema (tasks, agents, memories, events)
├── frontend/                 # Next.js 16 + Tailwind + TypeScript
│   ├── src/app/              # Pages (Office, Tasks, Pipeline, Calendar, Memory, Team)
│   ├── src/components/       # UI components
│   └── dist/                 # Built static files
├── roles/
│   ├── developer.json        # Developer role template
│   ├── designer.json         # Designer role template
│   └── writer.json           # Writer role template
└── souls/
    ├── architect.json        # Strategy soul (values inheritance)
    ├── builder.json          # Execution soul
    ├── money-maker.json      # Growth soul
    └── operator.json         # Operations soul
```

## Features

### 1. Office View (`/`)
- Live agent cards with status (idle/working/error/offline)
- Avatar, role, model, current task, time-on-task
- Quick actions: Inspect, Pause/Start/Restart, Stop
- Activity feed with recent events

### 2. Task Board (`/tasks`)
- Kanban columns: Backlog → In Progress → Review → Done
- Task cards with priority, assignee, due date
- Add new tasks inline

### 3. Content Pipeline (`/pipeline`)
- Content stages: Idea → Script → Thumbnail → Filming → Publish
- Track content production workflow
- Assign agents to content pieces

### 4. Calendar (`/calendar`)
- Weekly view of scheduled cron jobs and tasks
- Color-coded events (cron, tasks, meetings)
- Shows agent assignments

### 5. Memory (`/memory`)
- Searchable memory archive
- Shows excerpts from MEMORY.md and conversations
- Tags for filtering

### 6. Team (`/team`)
- Role templates (Developer, Writer, Designer, Researcher)
- Model preferences, tools, timeouts
- Core souls for values inheritance
- Spawn agents directly from roles

## Backend Bridge

`spawn_bridge.js` provides:
- Complexity detection (auto-escalates to Kimi for complex tasks)
- Values inheritance from core souls
- Role-based agent spawning
- Model fallback handling

## Development

```bash
cd frontend
npm install
npm run dev          # Development server
npm run build        # Static export to dist/
```

## Next Steps

1. **Wire real-time connection** — Connect to OpenClaw gateway for live agent status
2. **Convex integration** — Wire up database for persistent tasks/events
3. **Spawn integration** — Actually call `sessions_spawn` from the UI
4. **Memory search** — Integrate with memory_search tool

## Built With

- Next.js 16 + TypeScript + Tailwind CSS
- Lucide React icons
- OpenClaw backend bridge
