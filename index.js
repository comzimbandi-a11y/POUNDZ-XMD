 // AUTO-UPDATE ON RESTART - POUNDZ-MD
const { execSync } = require('child_process');
try {
  if (process.env.AUTO_UPDATE !== 'off') {
    console.log('[POUNDZ] AUTO-UPDATE: Checking GitHub...');
    const out = execSync('git pull origin main 2>&1', { timeout: 60000, encoding: 'utf8' });
    console.log('[POUNDZ] AUTO-UPDATE:', out.slice(0, 500));
    if (!out.includes('Already up to date') && !out.includes('Already up-to-date')) {
      console.log('[POUNDZ] AUTO-UPDATE: New code pulled, installing...');
      try { execSync('npm install --omit=dev', { timeout: 120000, stdio: 'inherit' }); } catch {}
    }
  }
} catch (e) { console.log('[POUNDZ] AUTO-UPDATE skipped (no git):', e.message.slice(0, 200)); }
// index.js - POUNDZ-MD - MULTI-SESSION - FIXED + AUTO-UPDATE
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const P = require('pino');
const qrcode = require('qrcode-terminal');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');
const config = require('./config');
const settings = require('./lib/settings');
const registry = require('./lib/registry');
const { num, unwrap, getBody, getQuoted, runtime } = require('./lib/utils');
const { loadSession } = require('./lib/sessionLoader');
const { startServer } = require('./lib/server');
const { onConnected } = require('./lib/connection');
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const getBotNum = (conn) => num(conn?.user?.id || '');
process.on('uncaughtException', (e) => console.log('[POUNDZ] Uncaught (bot stays online):', e.message));
process.on('unhandledRejection', (e) => console.log('[POUNDZ] Unhandled rejection (bot stays online):', e?.message || e));
const pluginDir = path.join(__dirname, 'plugins');
function loadPlugins(dir) {
  let files = [];
  function collect(d) {
    for (const file of fs.readdirSync(d)) {
      const full = path.join(d, file);
      if (fs.statSync(full).isDirectory()) { collect(full); continue; }
      if (file.endsWith('.js')) files.push(full);
    }
  }
  collect(dir);
  files.sort();
  for (const full of files) {
    try { require(full); } catch (e) { console.error(`Failed to load plugin ${full}:`, e.message); }
  }
}
loadPlugins(pluginDir);
console.log(`Loaded ${registry.commands.length} commands`);
let mainHandler = null;
try { mainHandler = require('./plugins/general/main'); } catch (e) { try { mainHandler = require('./plugins/main'); } catch (e2) { console.log('[POUNDZ] main.js handler not loaded:', e2.message); } }
const metaCache = new Map();
async function getGroupMeta(conn, jid) { const hit = metaCache.get(jid); if (hit && Date.now() - hit.t < 60_000) return hit.data; const data = await conn.groupMetadata(jid).catch(() => null); if (data) metaCache.set(jid, { t: Date.now(), data }); return data; }
function sameUser(p, jid) { const n = num(jid); return [p.id, p.lid, p.phoneNumber].some((x) => x && num(x) === n); }
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const msgCache = new Map();
const REACTS = ['🔥','❤️','😂','😮','😍','👍','🦋','⚡'];
const seenIds = new Set();
const CMD_REACTS = { ping: '🏓', speed: '🏓', p: '🏓', speedtest: '⚡', menu: '🦋', help: '🦋', cmds: '🦋', list: '🦋', alive: '✅', uptime: '⏱️', play: '🎵', song: '🎵', mp3: '🎵', ytmp3: '🎵', video: '🎬', mp4: '🎬', ytv: '🎬', ytmp4: '🎬', apk: '📦', app: '📦', playstore: '📦', application: '📦', apkdl: '📦', vv: '👁️', viewonce: '👁️', view: '👁️', reveal: '👁️', dl: '📥', download: '📥', dlall: '📥', tiktok: '🎵', tt: '🎵', ttmp3: '🎵', ttaudio: '🎵', fb: '📘', facebook: '📘', ig: '📸', insta: '📸', tts: '🔊', gitclone: '📦', sticker: '🎨', s: '🎨', save: '💾', savestatus: '💾', sv: '💾', take: '🎨', steal: '🎨', getpp: '🖼️', pp: '🖼️', profilepic: '🖼️', toimg: '🖼️', tovideo: '🎥', kick: '🚫', tagall: '📢', promote: '⬆️', demote: '⬇️', group: '👥', link: '🔗', autoreact: '❤️', react: '❤️', channel: '📢', follow: '📢', grouplink: '👥', repo: '📦', version: '📦', ver: '📦', hack: '💀', roast: '🔥', joke: '😂', ai: '🤖', ask: '🤖', yts: '🔍', x: '🐦', twitter: '🐦', apistatus: '📡', health: '💚', antilink: '🔗', antitag: '🏷️', antibadword: '🤬', chatbot: '🤖', autolikestatus: '❤️', xvideo: '🔞', xv: '🔞', xnxx: '🔞', xn: '🔞', connect: '🔗', paircode: '🔗', listsessions: '🤖', disconnect: '🔗' };
function normalizeQuoted(mek, message) { const q = getQuoted(mek, message); if (!q) return null; if (q.message) return q; return { message: q }; }
function getPrefixes() {
  const p = settings.get('prefixes');
  if (Array.isArray(p) && p.length) return p;
  const single = settings.get('prefix');
  if (single === '' || single === 'none') return [''];
  if (single) return [single];
  return ['.'];
}
function parseCommand(body) {
  const prefixes = getPrefixes();
  if (prefixes.includes('')) {
    const first = body.trim().split(/\s+/)[0]?.toLowerCase() || '';
    if (registry.find(first)) return { isCmd: true, prefix: '', name: first, args: body.trim().split(/\s+/).slice(1) };
    return { isCmd: false, prefix: '', name: '', args: [] };
  }
  for (const pre of prefixes) {
    if (body.startsWith(pre)) {
      const rest = body.slice(pre.length).trim();
      const [raw, ...args] = rest.split(/\s+/);
      return { isCmd: true, prefix: pre, name: (raw || '').toLowerCase(), args };
    }
  }
  return { isCmd: false, prefix: prefixes[0], name: '', args: [] };
}
async function handleMessage(conn, mek) {
  if (!mek.message) return;
  const from = mek.key.remoteJid;
  if (!from) return;
  const _earlyBody = getBody(unwrap(mek.message)) || '';
  if (mek.key.fromMe && _earlyBody.includes('𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃')) return;
  if (from === 'status@broadcast') {
    try {
      if (isOn(settings.get('autolikestatus'))) {
        const likeEmoji = settings.get('autolikestatusemoji') || '❤️';
        await conn.sendMessage(from, { react: { text: likeEmoji, key: mek.key } }).catch(() => {});
        console.log('[POUNDZ] Liked status:', mek.key.participant || mek.pushName || 'unknown');
      }
    } catch (e) { console.log('[POUNDZ] Like status failed:', e.message); }
    if (isOn(settings.get('autostatus')) || isOn(settings.get('autoreadstatus'))) { await conn.readMessages([mek.key]).catch(() => {}); }
    return;
  }
  try { msgCache.set(mek.key.id, { from, mek, at: Date.now() }); if (msgCache.size > 500) { const k = msgCache.keys().next().value; msgCache.delete(k); } } catch {}
  try { if (mainHandler?.handleAntiVV) { const revealed = await mainHandler.handleAntiVV(conn, mek); if (revealed) return; } } catch {}
  const message = unwrap(mek.message);
  const body = getBody(message) || '';
  const isGroup = from.endsWith('@g.us');
  const senderJid = mek.key.fromMe ? conn.user.id : (isGroup ? (mek.key.participant || mek.key.participantAlt) : (mek.key.remoteJidAlt || from));
  const senderNum = num(senderJid);
  const botNum = getBotNum(conn);
  const extraOwner = settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : '';
  const ownerNums = (config.OWNER_NUMBERS || []).map(n => num(n));
  const isOwner = mek.key.fromMe || senderNum === botNum || senderNum === extraOwner || ownerNums.includes(senderNum) || (config.SUDO || []).includes(senderJid);
  if (!isOwner && !mek.key.fromMe) { const banned = settings.get('banned') || []; if (banned.includes(senderJid) || banned.includes(senderNum + '@s.whatsapp.net') || banned.includes(senderNum)) return; }
  if (isOn(settings.get('autoread')) && !mek.key.fromMe) { await conn.readMessages([mek.key]).catch(() => {}); }
  const reply = (text, extra = {}) => conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});
  let participants = []; let isAdmin = false; let isBotAdmin = false;
  if (isGroup) { const meta = await getGroupMeta(conn, from); participants = meta?.participants || []; const admins = participants.filter((p) => p.admin); isAdmin = admins.some((p) => sameUser(p, senderJid)); isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid)); }
  const parsed = parseCommand(body);
  const isCmd = parsed.isCmd;
  const name = parsed.name;
  const args = parsed.args;
  const prefix = parsed.prefix;
  const text = args.join(' ');
  try {
    if (isCmd) { const emoji = CMD_REACTS[name] || '🔥'; await conn.sendMessage(from, { react: { text: emoji, key: mek.key } }).catch(() => {}); }
    else if (isOn(settings.get('autoreact'))) { await conn.sendMessage(from, { react: { text: REACTS[Math.floor(Math.random() * REACTS.length)], key: mek.key } }).catch(() => {}); }
    if (!mek.key.fromMe) { if (isOn(settings.get('autotyping'))) await conn.sendPresenceUpdate('composing', from).catch(() => {}); else if (isOn(settings.get('autorecord'))) await conn.sendPresenceUpdate('recording', from).catch(() => {}); }
  } catch {}
  const ctx = { conn, mek, message, from, body, args, text, name, prefix, isGroup, isOwner, isAdmin, isBotAdmin, participants, sender: senderJid, senderNum, pushName: mek.pushName || 'User', reply, quoted: normalizeQuoted(mek, message), getGroupMeta: () => getGroupMeta(conn, from) };
  for (const hook of registry.messageHooks) { try { await hook(ctx); } catch (e) { console.error('Hook error:', e.message); } }
  if (!isCmd || !name) { if (mek._chatbotReplied) return; if (isOn(settings.get('chatbot')) && body && !isGroup) { try { const ans = mainHandler?.getAiReply ? await mainHandler.getAiReply(body) : null; if (ans) await reply(detailsBox('🤖 POUNDZ AI', [`${ans}`])); } catch {} } return; }
  if (isOn(settings.get('botOff'))) { if (!isOwner) return; if (name !== 'bot') return; }
  if (settings.get('mode') === 'private' && !isOwner) return;
  const command = registry.find(name);
  console.log(`[POUNDZ] CMD .${name} from ${senderNum} - Text: ${text.slice(0, 80)}`);
  if (!command) { console.log(`[POUNDZ] CMD NOT FOUND: .${name}`); return; }
  if (command.owner && !isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only command.`, `👑 Owner: Dev Poundz`]));
  if (command.group && !isGroup) return reply(detailsBox('⛔ GROUP ONLY', [`⛔ This command only works in groups.`]));
  if (command.admin && !(isAdmin || isOwner)) return reply(detailsBox('⛔ ADMINS ONLY', [`⛔ Group admins only.`]));
  if (command.botAdmin && !isBotAdmin) return reply(detailsBox('⚠️ BOT NOT ADMIN', [`⚠️ Make me a group admin first.`, `📱 Bot: +${getBotNum(conn)}`]));
  try { await command.run(ctx); } catch (e) { console.error(`Command ${name} failed:`, e.message); reply(detailsBox('❌ FAILED', [`❌ Something went wrong running that command.`, `❌ Error: ${e.message}`])).catch(() => {}); }
}
const sessionsMap = new Map();
const pairCodes = new Map();
global.pairCodes = pairCodes;
global.sessionsMap = sessionsMap;
let _onlineTimer = null;
async function startSession(sessionName, pairNumber) {
  if (sessionsMap.has(sessionName)) return sessionsMap.get(sessionName);
  const sessionDir = sessionName === 'main' ? path.join(__dirname, 'sessions') : path.join(__dirname, `sessions-${sessionName}`);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion();
  const logger = P({ level: 'silent' });
  const conn = makeWASocket({ version, logger, browser: Browsers.ubuntu('Chrome'), auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) }, markOnlineOnConnect: true });
  sessionsMap.set(sessionName, conn);
  if (!state.creds.registered && pairNumber && !process.env.SESSION_ID) { setTimeout(async () => { try { const code = await conn.requestPairingCode(pairNumber); pairCodes.set(sessionName, code); console.log(`\n🔗 [${sessionName}] Pairing code for +${pairNumber}: ${code}\nWhatsApp > Linked devices > Link with phone number\n`); } catch (e) { console.error(`[${sessionName}] Could not request pairing code:`, e.message); } }, 3000); }
  conn.ev.on('creds.update', saveCreds);
  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !pairNumber) qrcode.generate(qr, { small: true });
    if (connection === 'open') {
      console.log(`✅ [${sessionName}] ${config.BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      setTimeout(async () => {
        try { await onConnected(conn, settings, runtime); } catch (e) { console.log('[POUNDZ] onConnected failed:', e.message); }
        try { if (mainHandler && typeof mainHandler.initAutobio === 'function') { await mainHandler.initAutobio(conn); console.log('[POUNDZ] Autobio done'); } } catch (e) { console.log('[POUNDZ] Autobio failed:', e.message); }
      }, 5000);
      if (isOn(settings.get('alwaysOnline')) && !_onlineTimer) { _onlineTimer = setInterval(() => { for (const c of sessionsMap.values()) c.sendPresenceUpdate('available').catch(() => {}); }, 30000); }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) { console.log(`❌ [${sessionName}] Logged out. Delete sessions-${sessionName}/ and .connect again.`); sessionsMap.delete(sessionName); return; }
      console.log(`[${sessionName}] Connection closed (${code}), reconnecting in 5s...`);
      sessionsMap.delete(sessionName);
      setTimeout(() => startSession(sessionName, pairNumber), 5000);
    }
  });
  conn.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return;
    for (const mek of messages) {
      if (seenIds.has(mek.key.id)) continue;
      seenIds.add(mek.key.id);
      if (seenIds.size > 1000) { const first100 = [...seenIds].slice(0, 100); first100.forEach(id => seenIds.delete(id)); }
      try { await handleMessage(conn, mek); } catch (e) { console.error('Message error:', e.message); }
    }
  });
  conn.ev.on('group-participants.update', async (update) => {
    metaCache.delete(update.id);
    try { if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') { await mainHandler.antiBanRejoin(conn, [update]); } } catch {}
    for (const h of registry.groupHandlers) { try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); } }
  });
  conn.ev.on('call', async (calls) => {
    if (!isOn(settings.get('anticall'))) return;
    for (const call of calls) { if (call.status !== 'offer') continue; await conn.rejectCall(call.id, call.from).catch(() => {}); await conn.sendMessage(call.from, { text: detailsBox('📵 CALL REJECTED', [`📵 ${config.BOT_NAME} can't take calls. Please send a text.`, `👑 Owner: Dev Poundz`]) }).catch(() => {}); if (isOn(settings.get('autoblock'))) { await conn.updateBlockStatus(call.from, 'block').catch(() => {}); console.log(`[POUNDZ] Autoblocked caller ${call.from}`); } }
  });
  return conn;
}
global.startSession = startSession;
async function start() {
  await startSession('main', config.PAIR_NUMBER);
  try {
    const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'sessions.json'), 'utf8') || '[]');
    for (const n of list) { if (String(n) !== String(config.PAIR_NUMBER)) await startSession(String(n), String(n)); }
  } catch {}
}
startServer(config.BOT_NAME);
(async () => { if (process.env.SESSION_ID) { await loadSession(process.env.SESSION_ID, path.join(__dirname, 'sessions')); } start(); })();
