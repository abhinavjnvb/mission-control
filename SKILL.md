---
name: mission-control
description: Digital Office / Mission Control for OpenClaw — dashboard to visualize agents, task board, calendar, content pipeline, memory, and team screens.
metadata:
  openclaw:
    requires:
      bins: ["node"]
    install:
      - id: node
        kind: node
        package: mission-control-svc
        bins: ["mission-control"]
---

# Mission Control

Scaffold: Next.js + Convex. This skill provides a Mission Control UI that connects to the OpenClaw gateway to show agents, tasks, calendar, memory and team screens.

Files:
- /app - Next.js app skeleton
- /convex - Convex schema and functions
- /roles - JSON role templates for subagents
- README with dev/run instructions
