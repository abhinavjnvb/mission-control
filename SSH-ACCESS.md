# Mission Control - Permanent Local Access

## Quick Connect (Run on your local machine)

```bash
ssh -L 3456:localhost:3456 root@2a02:4780:12:52e3::1
```

Then open http://localhost:3456 in your browser.

---

## Make it easier (Create an alias)

Add this to your `~/.bashrc` or `~/.zshrc`:

```bash
alias openclaw-ui='ssh -L 3456:localhost:3456 root@2a02:4780:12:52e3::1'
```

Then just run:
```bash
openclaw-ui
```

---

## Even easier (SSH config file)

Add this to `~/.ssh/config` on your local machine:

```
Host openclaw
    HostName 2a02:4780:12:52e3::1
    User root
    LocalForward 3456 localhost:3456
    ServerAliveInterval 60
    ServerAliveCountMax 3
```

Then simply run:
```bash
ssh openclaw
```

And access: http://localhost:3456

---

## Persistent connection (Auto-reconnect)

Install `autossh` on your local machine:

**macOS:**
```bash
brew install autossh
```

**Linux:**
```bash
sudo apt-get install autossh
```

Then run:
```bash
autossh -M 0 -o "ServerAliveInterval 30" -o "ServerAliveCountMax 3" -L 3456:localhost:3456 root@2a02:4780:12:52e3::1
```

This will auto-reconnect if the connection drops.

---

## Make it permanent (systemd user service)

Create `~/.config/systemd/user/openclaw-tunnel.service`:

```ini
[Unit]
Description=OpenClaw Mission Control Tunnel
After=network.target

[Service]
Type=simple
ExecStart=/usr/bin/ssh -NT -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -L 3456:localhost:3456 root@2a02:4780:12:52e3::1
Restart=always
RestartSec=10

[Install]
WantedBy=default.target
```

Then:
```bash
systemctl --user daemon-reload
systemctl --user enable openclaw-tunnel
systemctl --user start openclaw-tunnel
```

Now it runs in background, auto-restarts, and starts on boot.

---

## Current Status

✅ Mission Control running on VPS port 3456  
✅ SSH access configured  
🔄 Just need SSH connection from your local machine

---

## Troubleshooting

**Connection refused?**
- Make sure the server is running: `curl http://localhost:3456` on VPS
- Check firewall: `ufw allow 3456` (though SSH tunnel doesn't need this)

**Permission denied?**
- Ensure your SSH key is added: `ssh-copy-id root@2a02:4780:12:52e3::1`

**IPv6 issues?**
- Try wrapping the IP: `ssh -L 3456:localhost:3456 root@\[2a02:4780:12:52e3::1\]`
