#!/bin/bash
# setup-mission-control-tunnel.sh
# Run this on your LOCAL machine (not the VPS)

VPS_IP="2a02:4780:12:52e3::1"
VPS_USER="root"
LOCAL_PORT=3456

echo "🦞 Mission Control Tunnel Setup"
echo "==============================="
echo ""

# Check if autossh is installed
if ! command -v autossh &> /dev/null; then
    echo "❌ autossh not found. Installing..."
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if ! command -v brew &> /dev/null; then
            echo "❌ Homebrew not found. Please install from https://brew.sh"
            exit 1
        fi
        brew install autossh
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        if command -v apt-get &> /dev/null; then
            sudo apt-get update && sudo apt-get install -y autossh
        elif command -v yum &> /dev/null; then
            sudo yum install -y autossh
        else
            echo "❌ Package manager not found. Please install autossh manually."
            exit 1
        fi
    else
        echo "❌ Unsupported OS. Please install autossh manually."
        exit 1
    fi
fi

echo "✅ autossh is installed"
echo ""

# Create SSH config entry
SSH_CONFIG="$HOME/.ssh/config"
mkdir -p "$HOME/.ssh"

if ! grep -q "Host mission-control" "$SSH_CONFIG" 2>/dev/null; then
    echo "📝 Adding SSH config entry..."
    cat >> "$SSH_CONFIG" << EOF

# Mission Control Tunnel
Host mission-control
    HostName $VPS_IP
    User $VPS_USER
    LocalForward $LOCAL_PORT localhost:$LOCAL_PORT
    ServerAliveInterval 30
    ServerAliveCountMax 3
    ExitOnForwardFailure yes
EOF
    chmod 600 "$SSH_CONFIG"
    echo "✅ SSH config updated"
else
    echo "✅ SSH config already has mission-control entry"
fi

echo ""
echo "🧪 Testing connection..."
if ssh -o ConnectTimeout=5 -o BatchMode=yes "$VPS_USER@$VPS_IP" exit 2>/dev/null; then
    echo "✅ SSH connection works"
else
    echo "⚠️  SSH connection test failed (may need password on first connect)"
fi

echo ""
echo "==============================="
echo "✅ Setup complete!"
echo ""
echo "To start the tunnel, run:"
echo "  autossh -M 0 -N mission-control"
echo ""
echo "Or manually:"
echo "  ssh -L $LOCAL_PORT:localhost:$LOCAL_PORT $VPS_USER@$VPS_IP"
echo ""
echo "Then open: http://localhost:$LOCAL_PORT"
echo ""
echo "To make it permanent (auto-start on boot):"
echo ""

# Detect OS and provide appropriate instructions
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "macOS - Create a LaunchAgent:"
    echo "  mkdir -p ~/Library/LaunchAgents"
    echo "  cat > ~/Library/LaunchAgents/com.openclaw.tunnel.plist << 'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.openclaw.tunnel</string>
    <key>ProgramArguments</key>
    <array>
        <string>/usr/local/bin/autossh</string>
        <string>-M</string>
        <string>0</string>
        <string>-N</string>
        <string>mission-control</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>KeepAlive</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/openclaw-tunnel.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/openclaw-tunnel.log</string>
</dict>
</plist>
PLIST"
    echo "  launchctl load ~/Library/LaunchAgents/com.openclaw.tunnel.plist"
    
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    echo "Linux - Create a systemd user service:"
    echo "  mkdir -p ~/.config/systemd/user"
    echo "  cat > ~/.config/systemd/user/mission-control-tunnel.service << 'SERVICE'
[Unit]
Description=Mission Control Tunnel
After=network.target

[Service]
Type=simple
ExecStart=/usr/bin/autossh -M 0 -N mission-control
Restart=always
RestartSec=10

[Install]
WantedBy=default.target
SERVICE"
    echo "  systemctl --user daemon-reload"
    echo "  systemctl --user enable mission-control-tunnel"
    echo "  systemctl --user start mission-control-tunnel"
fi

echo ""
