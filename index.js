// index.js - POUNDZMD - FULLY FIXED - pairing + no double load + env PAIR_NUMBER
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const P = require('pino');
const qrcode = require('qrcode-terminal');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore } = require('@whiskeysockets/baileys');

let config = {};
try { config = require('./config.js'); } catch { config = {}; }
const settings = require('./lib/settings');
const registry = require('./lib/registry');
const { num, unwrap, getBody, getQuoted, runtime } = require('./lib/utils');
const { loadSession } = require('./lib/sessionLoader');
const { startServer } = require('./lib/server');
let onConnected = null;
try { ({ onConnected } = require('./lib/connection.js')); } catch { onConnected = null; }

// ✅ FIX: PAIR_NUMBER from Render Env FIRST, then config, then settings
const PAIR_NUMBER = (process.env.PAIR_NUMBER || config.PAIR_NUMBER || settings.get('pairNumber') || '').toString().replace(/[^0-9]/g, '');
const BOT_NAME = config.BOT_NAME || process.env.BOT_NAME || 'POUNDZ-MD';

function detectHost() { if (process.env.RENDER) return 'Render'; if (process.env.PTERODACTYL) return 'Panel'; if (process.env.RAILWAY_ENVIRONMENT) return 'Railway'; if (process.env.HEROKU_APP_NAME) return 'Heroku'; if (process.env.KOYEB) return 'Koyeb'; return 'VPS'; }
const HOST = detectHost();
const FOOT = `\n\n> *POUNDZMD TECH SUPPORT*\n> *Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const getBotNum = (conn) => num(conn?.user?.id || '');
process.on('uncaughtException', (e) => console.log('[POUNDZMD] Uncaught:', e.message));
process.on('unhandledRejection', (e) => console.log('[POUNDZMD] Unhandled:', e?.message || e));

// ✅ FIX: load plugins ONCE, no re-require below
const pluginDir = path.join(__dirname, 'plugins');
function loadPlugins(dir) {
  let files = [];
  function collect(d) {
    if (!fs.existsSync(d)) return;
    for (const file of fs.readdirSync(d)) {
      const full = path.join(d, file);
      try {
        if (fs.statSync(full).isDirectory()) { collect(full); continue; }
        if (file.endsWith('.js')) files.push(full);
      } catch {}
    }
  }
  collect(dir); files.sort();
  for (const full of files) {
    try { require(full); } catch (e) { console.error(`Failed to load plugin ${full}:`, e.message); }
  }
}
loadPlugins(pluginDir);
console.log(`Loaded ${registry.commands.length} commands`);

// ✅ FIX: get hooks from already-loaded files via registry, don't require again
let mainHandler = null;
try { mainHandler = require('./plugins/general/main.js'); } catch { try { mainHandler = require('./plugins/main.js'); } catch { mainHandler = {}; } }
let protectionHook = null, groupUpdateHook = null, chatbotHook = null;
try { const g = require('./plugins/group/group.js'); protectionHook = g.protectionHook; groupUpdateHook = g.groupUpdateHook; console.log('[POUNDZMD] ✅ group hook loaded'); } catch (e) { console.log('[POUNDZMD] group hook not loaded:', e.message); }
try { const c = require('./plugins/chatbot.js'); chatbotHook = c.chatbotHook; console.log('[POUNDZMD] ✅ chatbot hook loaded'); } catch { try { const c2 = require('./plugins/chatbot/chatbot.js'); chatbotHook = c2.chatbotHook; } catch (e) { console.log('[POUNDZMD] chatbot hook not loaded:', e.message); } }

const metaCache = new Map();
async function getGroupMeta(conn, jid) { const hit = metaCache.get(jid); if (hit && Date.now() - hit.t < 60_000) return hit.data; const data = await conn.groupMetadata(jid).catch(() => null); if (data) metaCache.set(jid, { t: Date.now(), data }); return data; }
function sameUser(p, jid) { const n = num(jid); return [p.id, p.lid, p.phoneNumber].some((x) => x && num(x) === n); }
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const msgCache = new Map(); const seenIds = new Set();
const CMD_REACTS = { ping: '🏓', speed: '🏓', menu: '🦋', help: '🦋', alive: '✅', play: '🎵', video: '🎬', apk: '📦', vv: '👁️', kick: '🚫', tagall: '📢', ai: '🤖', antilink: '🔗', chatbot: '🤖', connect: '🔗' };
function normalizeQuoted(mek, message) { const q = getQuoted(mek, message); if (!q) return null; if (q.message) return q; return { message: q }; }
function getPrefixes() { const p = settings.get('prefixes'); if (Array.isArray(p) && p.length) return p; const single = settings.get('prefix'); if (single === '' || single === 'none') return ['']; if (single) return [single]; return ['.']; }
function parseCommand(body) { const prefixes = getPrefixes(); if (prefixes.includes('')) { const first = body.trim().split(/\s+/)[0]?.toLowerCase() || ''; if (registry.find(first)) return { isCmd: true, prefix: '', name: first, args: body.trim().split(/\s+/).slice(1) }; return { isCmd: false, prefix: '', name: '', args: [] }; } for (const pre of prefixes) { if (body.startsWith(pre)) { const rest = body.slice(pre.length).trim(); const [raw, ...args] = rest.split(/\s+/); return { isCmd: true, prefix: pre, name: (raw || '').toLowerCase(), args }; } } return { isCmd: false, prefix: prefixes[0], name: '', args: [] }; }

async function handleMessage(conn, mek) {
  if (!mek.message) return; const from = mek.key.remoteJid; if (!from) return;
  const _earlyBody = getBody(unwrap(mek.message)) || ''; if (mek.key.fromMe && _earlyBody.includes('POUNDZMD TECH SUPPORT')) return;
  if (from === 'status@broadcast') { try { if (isOn(settings.get('autolikestatus'))) { await conn.sendMessage(from, { react: { text: settings.get('autolikestatusemoji') || '❤️', key: mek.key } }).catch(() => {}); } } catch {} if (isOn(settings.get('autostatus')) || isOn(settings.get('autoreadstatus'))) { await conn.readMessages([mek.key]).catch(() => {}); } return; }
  try { msgCache.set(mek.key.id, { from, mek, at: Date.now() }); if (msgCache.size > 500) { const k = msgCache.keys().next().value; msgCache.delete(k); } } catch {}
  try { if (mainHandler?.handleAntiVV) { await mainHandler.handleAntiVV(conn, mek); } } catch {}
  const message = unwrap(mek.message); const body = getBody(message) || ''; const isGroup = from.endsWith('@g.us');
  const senderJid = mek.key.fromMe ? conn.user.id : (isGroup ? (mek.key.participant || mek.key.participantAlt) : (mek.key.remoteJidAlt || from)); const senderNum = num(senderJid); const botNum = getBotNum(conn);
  const extraOwner = settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : ''; const ownerNums = (config.OWNER_NUMBERS || []).map(n => num(n));
  const isOwner = mek.key.fromMe || senderNum === botNum || senderNum === extraOwner || ownerNums.includes(senderNum) || (config.SUDO || []).includes(senderJid);
  if (!isOwner && !mek.key.fromMe) { const banned = settings.get('banned') || []; if (banned.includes(senderJid) || banned.includes(senderNum + '@s.whatsapp.net') || banned.includes(senderNum)) return; }
  if (isOn(settings.get('autoread')) && !mek.key.fromMe) { await conn.readMessages([mek.key]).catch(() => {}); }
  const reply = (text, extra = {}) => conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});
  let participants = []; let isAdmin = false; let isBotAdmin = false;
  if (isGroup) { const meta = await getGroupMeta(conn, from); participants = meta?.participants || []; const admins = participants.filter((p) => p.admin); isAdmin = admins.some((p) => sameUser(p, senderJid)); isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid)); }
  const parsed = parseCommand(body); const isCmd = parsed.isCmd; const name = parsed.name; const args = parsed.args; const prefix = parsed.prefix; const text = args.join(' ');
  try { if (isCmd) { const emoji = CMD_REACTS[name] || '🔥'; await conn.sendMessage(from, { react: { text: emoji, key: mek.key } }).catch(() => {}); } if (!mek.key.fromMe) { if (isOn(settings.get('autotyping'))) await conn.sendPresenceUpdate('composing', from).catch(() => {}); else if (isOn(settings.get('autorecord'))) await conn.sendPresenceUpdate('recording', from).catch(() => {}); } } catch {}
  const ctx = { conn, mek, m: mek, message, from, body, args, text, name, pattern: name, prefix, isGroup, isOwner, isAdmin, isBotAdmin, participants, sender: senderJid, senderNum, pushName: mek.pushName || 'User', reply, quoted: normalizeQuoted(mek, message), getGroupMeta: () => getGroupMeta(conn, from) };
  for (const hook of registry.messageHooks) { try { await hook(ctx); if (ctx._botOff || ctx._banned) return; } catch (e) { console.error('Hook error:', e.message); } }
  try { if (protectionHook) await protectionHook(ctx); } catch (e) { console.log('[POUNDZMD] protection hook failed:', e.message); }
  if (ctx._botOff || ctx._banned) return;
  if (!isCmd || !name) { try { if (chatbotHook) await chatbotHook(ctx); } catch (e) { console.log('[POUNDZMD] chatbot hook failed:', e.message); } return; }
  if (isOn(settings.get('botOff'))) { if (!isOwner) return; if (name !== 'bot') return; }
  if (settings.get('mode') === 'private' && !isOwner) return;
  const command = registry.find(name); console.log(`[POUNDZMD] CMD .${name} from ${senderNum}`);
  if (!command) return;
  if (command.owner && !isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only command.`]));
  if (command.group && !isGroup) return reply(detailsBox('⛔ GROUP ONLY', [`⛔ Group only.`]));
  if (command.admin && !(isAdmin || isOwner)) return reply(detailsBox('⛔ ADMINS ONLY', [`⛔ Admins only.`]));
  if (command.botAdmin && !isBotAdmin) return reply(detailsBox('⚠️ BOT NOT ADMIN', [`⚠️ Make me admin first.`]));
  try { await command.run(ctx); } catch (e) { console.error(`Command ${name} failed:`, e.message); reply(detailsBox('❌ FAILED', [`❌ ${e.message}`])).catch(() => {}); }
}

const sessionsMap = new Map(); const pairCodes = new Map(); global.pairCodes = pairCodes; global.sessionsMap = sessionsMap; let _onlineTimer = null;

async function startSession(sessionName, pairNumber) {
  if (sessionsMap.has(sessionName)) return sessionsMap.get(sessionName);
  const sessionDir = sessionName === 'main' ? path.join(__dirname, 'sessions') : path.join(__dirname, `sessions-${sessionName}`);
  const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
  const { version } = await fetchLatestBaileysVersion(); const logger = P({ level: 'silent' });
  const conn = makeWASocket({ version, logger, browser: Browsers.ubuntu('Chrome'), auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) }, markOnlineOnConnect: true });
  sessionsMap.set(sessionName, conn);

  // ✅ FIX: ALWAYS log status - so you know why no code
  console.log(`[POUNDZMD] Session ${sessionName} - registered: ${!!state.creds.registered} - pairNumber: ${pairNumber || 'NONE'}`);
  if (!state.creds.registered && pairNumber) {
    setTimeout(async () => {
      try {
        const cleanNum = String(pairNumber).replace(/[^0-9]/g, '');
        const code = await conn.requestPairingCode(cleanNum);
        pairCodes.set(sessionName, code);
        console.log(`\n🦋 POUNDZMD PAIR CODE: ${code} for +${cleanNum}\n`);
        console.log(`🦋 Enter this code in WhatsApp > Linked Devices > Link with phone number\n`);
      } catch (e) { console.error(`[${sessionName}] Pair code failed:`, e.message); }
    }, 3000);
  } else if (!state.creds.registered && !pairNumber) {
    console.log(`❌ [POUNDZMD] NO PAIR_NUMBER set! Add PAIR_NUMBER in Render Env, then redeploy.`);
  }

  conn.ev.on('creds.update', saveCreds);
  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !pairNumber) qrcode.generate(qr, { small: true });
    if (connection === 'open') {
      console.log(`✅ [${sessionName}] ${BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      setTimeout(async () => { try { if (onConnected) await onConnected(conn, settings, runtime); } catch (e) { console.log('[POUNDZMD] onConnected failed:', e.message); } try { if (mainHandler && typeof mainHandler.initAutobio === 'function') { await mainHandler.initAutobio(conn); } } catch {} }, 5000);
      if (isOn(settings.get('alwaysOnline')) && !_onlineTimer) { _onlineTimer = setInterval(() => { for (const c of sessionsMap.values()) c.sendPresenceUpdate('available').catch(() => {}); }, 30000); }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) { console.log(`❌ [${sessionName}] Logged out - delete sessions/ and re-pair.`); sessionsMap.delete(sessionName); return; }
      console.log(`[${sessionName}] Reconnecting in 5s... (code ${code})`); sessionsMap.delete(sessionName); setTimeout(() => startSession(sessionName, pairNumber), 5000);
    }
  });
  conn.ev.on('messages.upsert', async ({ messages, type }) => { if (type !== 'notify' && type !== 'append') return; for (const mek of messages) { if (seenIds.has(mek.key.id)) continue; seenIds.add(mek.key.id); if (seenIds.size > 1000) { const first100 = [...seenIds].slice(0, 100); first100.forEach(id => seenIds.delete(id)); } try { await handleMessage(conn, mek); } catch (e) { console.error('Message error:', e.message); } } });
  conn.ev.on('group-participants.update', async (update) => { metaCache.delete(update.id); try { if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') { await mainHandler.antiBanRejoin(conn, [update]); } } catch {} for (const h of registry.groupHandlers) { try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); } } try { if (groupUpdateHook) await groupUpdateHook(conn, update); } catch (e) { console.log('[POUNDZMD] group update hook failed:', e.message); } });
  conn.ev.on('call', async (calls) => { if (!isOn(settings.get('anticall'))) return; for (const call of calls) { if (call.status !== 'offer') continue; await conn.rejectCall(call.id, call.from).catch(() => {}); await conn.sendMessage(call.from, { text: detailsBox('📵 CALL REJECTED', [`📵 Can't take calls. Send text.`]) }).catch(() => {}); if (isOn(settings.get('autoblock'))) { await conn.updateBlockStatus(call.from, 'block').catch(() => {}); } } });
  return conn;
}
global.startSession = startSession;

async function start() {
  // ✅ FIX: start main with ENV pair number, not only config
  await startSession('main', PAIR_NUMBER);
  try {
    const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'sessions.json'), 'utf8') || '[]');
    if (Array.isArray(list)) for (const n of list) { if (String(n) !== String(PAIR_NUMBER)) await startSession(String(n), String(n)); }
  } catch {}
}
startServer(BOT_NAME);

// ✅ FIX: load SESSION_ID BEFORE start, await it, then start
(async () => {
  console.log(`[POUNDZMD] Boot - HOST: ${HOST} - PAIR_NUMBER: ${PAIR_NUMBER || 'NOT SET'} - SESSION_ID: ${process.env.SESSION_ID ? 'SET' : 'NOT SET'}`);
  if (process.env.SESSION_ID) {
    const ok = await loadSession(process.env.SESSION_ID, path.join(__dirname, 'sessions'));
    console.log(`[POUNDZMD] SESSION_ID load: ${ok ? 'OK' : 'FAILED - will use PAIR_NUMBER'}`);
  }
  // If no SESSION_ID and no PAIR_NUMBER, warn loudly
  if (!process.env.SESSION_ID && !PAIR_NUMBER) {
    console.log(`\n❌❌ NO PAIR_NUMBER AND NO SESSION_ID - BOT CANNOT LINK ❌❌\nAdd PAIR_NUMBER=263776196948 in Render > Environment > Redeploy\n`);
  }
  await start();
})();
