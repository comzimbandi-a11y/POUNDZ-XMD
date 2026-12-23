# POUNDZ MD
<p align="center">
  <img src="assets/menu.jpg" width="100%" />
</p>

<h1 align="center">🦋 POUNDZ-MD 🦋</h1>
<p align="center">YOUR ULTIMATE WHATSAPP BOT - FASTEST IN ZIM, NO DEBATE ⚡</p>

<p align="center">
  <img src="https://img.shields.io/badge/POUNDZ--MD-1.0.0-cyan?style=for-the-badge" />
  <img src="https://img.shields.io/badge/NODE.JS-20+-lime?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/WHATSAPP-MD-green?style=for-the-badge&logo=whatsapp" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/OWNER-Dev%20Poundz-black?style=for-the-badge" />
  <img src="https://img.shields.io/badge/HOST-Render%20%7C%20Panel-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/PREFIX-.-purple?style=for-the-badge" />
</p>

---

### 🦋 WELCOME TO THE

<p align="center">
  <img src="https://img.shields.io/badge/POUNDZ--MD-1.0.0-cyan?style=for-the-badge" />
  <img src="https://img.shields.io/badge/NODE.JS-20+-lime?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/WHATSAPP-MD-green?style=for-the-badge&logo=whatsapp" />
</p>

---

### 📋 MENU

| MENU | WHAT IT DOES |
| --- | --- |
| 👑 MAIN | `.owner` `.poundz` - My Boss contact |
| 👥 GROUP | `.tagall` `.kick` `.addmetaai` `.antilink` `.welcome` `.goodbye` |
| ⚙️ GENERAL | `.ping` `.alive` `.menu` `.repo` `.uptime` |
| 🛠️ TOOLS | `.sticker` `.vv` `.getpp` |
| ⬇️ DOWNLOADER | Download anything |
| 🔄 CONVERTER | Convert anything |
| 🎮 FUN | Fun & Games |
| 🤖 AI | `.ai` `.chatbot` |
| 🔍 SEARCH | Search commands |
| ⚙️ SETTINGS | `.antidelete` `.autobio` `.chatbot` `.mode` |
| 👑 OWNER | `.update` `.broadcast` `.set` `.restart` |

---

### 🚀 DEPLOY NOW

<p align="center">
  <a href="https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork"><img src="https://img.shields.io/badge/FORK-Repo-pink?style=for-the-badge&logo=github" /></a>
  <a href="https://poundz-pair.onrender.com"><img src="https://img.shields.io/badge/SESSION%20CENTER-Pairing-purple?style=for-the-badge" /></a>
</p>

<p align="center">
  <a href="https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t"><img src="https://img.shields.io/badge/WHATSAPP%20CHANNEL-Join-green?style=for-the-badge&logo=whatsapp" /></a>
</p>

<p align="center">
  <a href="https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2"><img src="https://img.shields.io/badge/WHATSAPP%20GROUP-Join-blue?style=for-the-badge&logo=whatsapp" /></a>
</p>

---

### ⚡ HOW TO PAIR

1. Fork repo ☝️
2. Open Session Center ☝️
3. Put bot number `263776196948`
4. Get pairing code
5. WhatsApp > Linked Devices > Link with phone number
6. Copy `POUNDZ~...` session
7. Put in `.env` as `SESSION_ID=POUNDZ~...`
8. Deploy on Render / Panel
9. Done! Bot sends connected msg to Boss

### ⚙️ .env EXAMPLE

A modular WhatsApp bot built on the official `@whiskeysockets/baileys`.

## Setup
```bash
npm install
cp .env.example .env     # set OWNER_NUMBER (and PAIR_NUMBER if you want a pairing code)
npm start
```
- **QR:** leave `PAIR_NUMBER` empty and scan the QR in the terminal.
- **Pairing code:** set `PAIR_NUMBER` to the bot's number; a code prints in the terminal. Enter it under *Linked devices → Link with phone number*.
- The login is stored in `sessions/`. Keep it private and persistent (a volume on Docker/hosts). Delete it to re-pair.

## Commands
`.menu` lists everything. Categories: main, group, tools, owner.
Owner can change behaviour live with `.set` (mode, antilink, antidelete, welcome, autoreadstatus, anticall) and `.setprefix`.

## Adding a command
Create `plugins/hello.js`:
```js
const { cmd } = require('../lib/registry');
cmd({ pattern: 'hello', desc: 'Say hi', category: 'tools' }, async ({ reply, pushName }) => {
  reply(`Hi ${pushName}!`);
});
```
Options: `owner`, `group`, `admin`, `botAdmin`, `alias: []`. Restart the bot to load it.
Use `onMessage(fn)` for passive features and `onGroupUpdate(fn)` for join/leave events.

## Deliberately left out
No remote `eval`, no auto-update from a repo, no third-party session/pairing servers, no hardcoded session or owner.

## Session ID (for hosts without a persistent disk)
1. Pair once locally (`npm start`), then run `npm run session` (or send `.session` to the bot) to get an ID starting with `POUNDZ~`.
2. Set it as the `SESSION_ID` env var on your host. The loader (`lib/sessionLoader.js`) also accepts `POPKID~`, `F~`, `SILA-MD~` and `NEXUS___` strings, zip or gzip payloads, and URL-safe base64. On boot, if `sessions/creds.json` doesn't exist, the bot rebuilds it from the ID.
3. A session ID is a full login to the WhatsApp account. Never post it publicly. If it leaks, unlink the device in WhatsApp → Linked devices.

Note: only the login credentials travel in the ID. If the host has no persistent disk, encryption keys reset on restart, so occasionally an old message may fail to decrypt. A persistent volume is still the more reliable option.
