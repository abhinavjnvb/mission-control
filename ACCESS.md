# Mission Control - Local Access

## SSH Port Forwarding (Recommended)

From your local machine, run:

```bash
ssh -L 3456:localhost:3456 root@<your-vps-ip>
```

Then open http://localhost:3456 in your browser.

The `-L` flag tunnels port 3456 from the VPS to your local machine.

## Option 2: Reverse Proxy (Public URL)

If you want a public URL (for sharing or mobile access):

**Using ngrok:**
```bash
# On the VPS
ngrok http 3456
```

**Using Cloudflare Tunnel:**
```bash
# On the VPS
cloudflared tunnel --url http://localhost:3456
```

## Option 3: Nginx (Permanent Setup)

If you want a permanent subdomain:

```nginx
server {
    listen 80;
    server_name mission.yourdomain.com;
    
    location / {
        proxy_pass http://localhost:3456;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Then point DNS to your VPS.

## Current Status

The UI is already running on the VPS at:
- http://localhost:3456 (internal)

Just need to forward the port to access it locally.

---

**What's your VPS IP or domain?** I can give you the exact SSH command to run.
