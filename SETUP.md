# Discord Radio Bot — Setup Guide

## 1. Create a Discord Application & Bot

1. Go to https://discord.com/developers/applications → **New Application**
2. Name it (e.g. "Your Station Bot"), click **Create**
3. Left sidebar → **Bot** → **Add Bot**
4. Under **Privileged Gateway Intents**, enable **Server Members Intent** (optional, for welcome messages)
5. Copy your **Bot Token** — you'll need it in `.env`
6. Left sidebar → **OAuth2 → General** — copy your **Client ID**

## 2. Invite the Bot to Your Server

1. Go to **OAuth2 → URL Generator**
2. Scopes: check `bot` and `applications.commands`
3. Bot Permissions: check:
   - `Manage Channels` (for setup-server.js)
   - `Manage Roles` (for setup-server.js)
   - `Send Messages`
   - `Embed Links`
   - `Use Slash Commands`
4. Copy the generated URL and open it to add the bot to your server

## 3. Configure Environment

```bash
cd discord-bot
cp .env.example .env
# Edit .env with your values
```

Fill in `.env`:
- `DISCORD_TOKEN` — from Bot page
- `CLIENT_ID` — from OAuth2 General
- `GUILD_ID` — right-click your server → Copy Server ID (enable Dev Mode in Discord settings first)
- `AZURACAST_URL` — your AzuraCast instance URL
- `AZURACAST_STATION_ID` — usually `1` for your first station
- `AZURACAST_API_KEY` — from AzuraCast: Admin → API Keys (needed for song requests)
- `STATION_NAME` — display name for embeds
- `LISTEN_URL` — your MP3 stream URL (find in AzuraCast → Station → Edit → Mount Points)

## 4. Install & Run

```bash
npm install

# Scaffold all channels and roles (run ONCE on a fresh server)
npm run setup-server

# Register slash commands with Discord
npm run deploy

# Start the bot
npm start
```

## Commands

| Command | Description |
|---------|-------------|
| `/nowplaying` | Shows current song, progress bar, listener count |
| `/tunein` | Shows all stream links (browser, VLC, HLS) |
| `/request <song>` | Search and request a song via dropdown |
| `/schedule` | Shows upcoming show schedule from AzuraCast |

## Channel Structure Created by setup-server.js

```
📻 WELCOME
  📜│rules              — read-only pinned rules
  👋│welcome            — introductions
  📢│announcements      — mods-only posting

🎶 THE STATION
  🔴│now-playing        — /nowplaying updates
  📅│schedule           — /schedule updates
  🎵│requests           — /request here
  🎤│dj-chat            — live show chat

💬 COMMUNITY
  💬│general
  🎧│music-talk
  📸│show-and-tell
  🤖│bot-commands       — slash command spam goes here

🎙️ DJ LOUNGE (DJ role only)
  🎙️│dj-only
  📋│set-planning

🔊 VOICE
  🎧 Listen Together
  🎙️ DJ Booth (DJ only)
  💬 Hangout
```

## Roles Created

| Role | Color | Purpose |
|------|-------|---------|
| 🎙️ DJ | Red | Access to DJ Lounge, DJ Booth voice |
| 🛡️ Moderator | Orange | Manage messages, kick members |
| 🎵 Supporter | Green | Community members who support the station |
| 📻 Listener | Blue | Default role for verified listeners |

## AzuraCast API Key for Requests

In AzuraCast: **Admin → API Keys → Create API Key**
Permissions needed: `station:media:read`, `station:queue:view`, `station:requests:*`

## Production Deployment

For 24/7 uptime, run with PM2:

```bash
npm install -g pm2
pm2 start npm --name "radio-bot" -- start
pm2 save
pm2 startup
```
