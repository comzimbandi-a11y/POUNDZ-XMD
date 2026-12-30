// index.js - POUNDZ-MD - KATABUMP FIXED - NO CRASH IF MODULE MISSING
try { require('dotenv').config(); } catch {}
const fs = require('fs');
const path = require('path');
let P = null, qrcode = null, Baileys = null;
// FIXED: fake pino logger now has .child() like real pino
const DUMMY_LOGGER = { level: 'silent', child: () => DUMMY_LOGGER, info: () => {}, error: () => {}, warn: () => {}, debug: () => {}, trace: () => {} };
try { P = require('pino'); } catch { P = () => DUMMY_LOGGER; }
try { qrcode = require('qrcode-terminal'); } catch { qrcode = { generate: () => {} }; }
try { Baileys = require('@whiskeysockets/baileys'); } catch (e) { console.log('❌ Baileys not installed! Run: npm install'); console.log('Missing:', e.message); process.exit(1); }
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion, Browsers, makeCacheableSignalKeyStore } = Baileys;

// Config - safe load
let config = {};
try { config = require('./config.js'); } catch (e) { console.log('❌ config.js missing! Using defaults. Error:', e.message); config = { BOT_NAME: 'POUNDZ-MD', PAIR_NUMBER: '263776196948', SESSION_ID: 'poundzmd-263776196948', OWNER_NUMBERS: ['263776196948'], DEFAULTS: { prefix: '.' }, isOwner: (jid) => String(jid || '').includes('263776196948') }; }

// Libs - safe load, bot still starts if one lib is missing
let settings = { get: (k) => config.DEFAULTS?.[k] || null, set: () => {} };
try { settings = require('./lib/settings'); } catch { console.log('[WARN] lib/settings.js missing - using defaults'); }
let registry = { commands: [], messageHooks: [], groupHandlers: [], find: () => null, clearCommands: () => {} };
try { registry = require('./lib/registry'); } catch { console.log('[WARN] lib/registry.js missing'); }
if (typeof registry.clearCommands === 'function') { try { registry.clearCommands(); } catch {} }
let utils = {};
try { utils = require('./lib/utils'); } catch { console.log('[WARN] lib/utils.js missing'); }
const num = utils.num || ((j) => String(j || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, ''));
const unwrap = utils.unwrap || ((m) => m);
const getBody = utils.getBody || ((m) => m?.conversation || m?.extendedTextMessage?.text || '');
const getQuoted = utils.getQuoted || (() => null);
const runtime = utils.runtime || ((s) => `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${Math.floor(s % 60)}s`);
let loadSession = async () => false;
try { ({ loadSession } = require('./lib/sessionLoader')); } catch { console.log('[WARN] lib/sessionLoader.js missing - Pair mode only'); }
let startServer = () => {};
try { ({ startServer } = require('./lib/server')); } catch { console.log('[WARN] lib/server.js missing - no /health server'); startServer = () => console.log('[POUNDZ-MD] No web server - Katabump OK'); }
let onConnected = null;
try { ({ onConnected } = require('./lib/connection.js')); } catch { onConnected = null; }

// FROM config.js ONLY
const PAIR_NUMBER = (config.PAIR_NUMBER || '263776196948').toString().replace(/[^0-9]/g, '');
const SESSION_ID = (config.SESSION_ID || '').trim();
const BOT_NAME = config.BOT_NAME || 'POUNDZ-MD';
const HAS_REAL_SESSION = SESSION_ID && !SESSION_ID.startsWith('poundzmd-');

function detectHost() { if (process.env.KATABUMP || process.env.PTERODACTYL) return 'Katabump'; if (process.env.RENDER) return 'Render'; if (process.env.RAILWAY_ENVIRONMENT) return 'Railway'; if (process.env.HEROKU_APP_NAME) return 'Heroku'; if (process.env.KOYEB) return 'Koyeb'; return 'VPS'; }
const HOST = detectHost();
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const getBotNum = (conn) => num(conn?.user?.id || '');
process.on('uncaughtException', (e) => console.log('[POUNDZ-MD] Uncaught:', e.message));
process.on('unhandledRejection', (e) => console.log('[POUNDZ-MD] Unhandled:', e?.message || e));

// Load plugins ONCE - skip broken files, don't crash whole bot
const pluginDir = path.join(__dirname, 'plugins');
function loadPlugins(dir) {
  let files = [];
  function collect(d) { if (!fs.existsSync(d)) return; for (const file of fs.readdirSync(d)) { const full = path.join(d, file); try { if (fs.statSync(full).isDirectory()) { collect(full); continue; } if (file.endsWith('.js')) files.push(full); } catch {} } }
  collect(dir); files.sort();
  for (const full of files) { try { require(full); } catch (e) { console.error(`Failed plugin ${path.basename(full)}:`, e.message); } }
}
loadPlugins(pluginDir);
console.log(`Loaded ${registry.commands?.length || 0} commands`);

let mainHandler = {};
try { mainHandler = require('./plugins/general/main.js'); } catch { mainHandler = {}; }
let protectionHook = null, groupUpdateHook = null, chatbotHook = null;
try { const g = require('./plugins/group/group.js'); protectionHook = g.protectionHook; groupUpdateHook = g.groupUpdateHook; console.log('[POUNDZ-MD] ✅ group hook loaded'); } catch (e) { console.log('[POUNDZ-MD] group hook not loaded:', e.message); }
try { const c = require('./plugins/chatbot/chatbot.js'); chatbotHook = c.chatbotHook; console.log('[POUNDZ-MD] ✅ chatbot hook loaded'); } catch { try { const c2 = require('./plugins/chatbot.js'); chatbotHook = c2.chatbotHook; } catch {} }

const metaCache = new Map();
async function getGroupMeta(conn, jid) { const hit = metaCache.get(jid); if (hit && Date.now() - hit.t < 60_000) return hit.data; const data = await conn.groupMetadata(jid).catch(() => null); if (data) metaCache.set(jid, { t: Date.now(), data }); return data; }
function sameUser(p, jid) { const n = num(jid); return [p.id, p.lid, p.phoneNumber].some((x) => x && num(x) === n); }
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const msgCache = new Map(); const seenIds = new Set();
const CMD_REACTS = { ping: '🏓', speed: '🏓', menu: '🦋', help: '🦋', alive: '✅', play: '🎵', video: '🎬', apk: '📦', vv: '👁️', kick: '🚫', tagall: '📢', ai: '🤖', antilink: '🔗', chatbot: '🤖', connect: '🔗' };
function normalizeQuoted(mek, message) { const q = getQuoted(mek, message); if (!q) return null; if (q.message) return q; return { message: q }; }
function getPrefixes() { try { const p = settings.get('prefixes'); if (Array.isArray(p) && p.length) return p; const single = settings.get('prefix'); if (single === '' || single === 'none') return ['']; if (single) return [single]; } catch {} return [config.DEFAULTS?.prefix || '.']; }
function parseCommand(body) { const prefixes = getPrefixes(); if (prefixes.includes('')) { const first = body.trim().split(/\s+/)[0]?.toLowerCase() || ''; if (registry.find && registry.find(first)) return { isCmd: true, prefix: '', name: first, args: body.trim().split(/\s+/).slice(1) }; return { isCmd: false, prefix: '', name: '', args: [] }; } for (const pre of prefixes) { if (body.startsWith(pre)) { const rest = body.slice(pre.length).trim(); const [raw, ...args] = rest.split(/\s+/); return { isCmd: true, prefix: pre, name: (raw || '').toLowerCase(), args }; } } return { isCmd: false, prefix: prefixes[0], name: '', args: [] }; }

async function handleMessage(conn, mek) {
  if (!mek.message) return; const from = mek.key.remoteJid; if (!from) return;
  const _earlyBody = getBody(unwrap(mek.message)) || ''; if (mek.key.fromMe && _earlyBody.includes('POUNDZ-MD')) return;
  if (from === 'status@broadcast') { try { if (isOn(settings.get('autolikestatus'))) { await conn.sendMessage(from, { react: { text: settings.get('autolikestatusemoji') || '❤️', key: mek.key } }).catch(() => {}); } } catch {} if (isOn(settings.get('autostatus')) || isOn(settings.get('autoreadstatus'))) { await conn.readMessages([mek.key]).catch(() => {}); } return; }
  try { msgCache.set(mek.key.id, { from, mek, at: Date.now() }); if (msgCache.size > 500) { const k = msgCache.keys().next().value; msgCache.delete(k); } } catch {}
  try { if (mainHandler?.handleAntiVV) { await mainHandler.handleAntiVV(conn, mek); } } catch {}
  const message = unwrap(mek.message); const body = getBody(message) || ''; const isGroup = from.endsWith('@g.us');
  const senderJid = mek.key.fromMe ? conn.user.id : (isGroup ? (mek.key.participant || mek.key.participantAlt) : (mek.key.remoteJidAlt || from)); const senderNum = num(senderJid); const botNum = getBotNum(conn);
  const isOwner = mek.key.fromMe || (config.isOwner ? config.isOwner(senderJid, conn.user.id) : senderNum === PAIR_NUMBER);
  if (!isOwner && !mek.key.fromMe) { try { const banned = settings.get('banned') || []; if (banned.includes(senderJid) || banned.includes(senderNum + '@s.whatsapp.net') || banned.includes(senderNum)) return; } catch {} }
  if (isOn(settings.get('autoread')) && !mek.key.fromMe) { await conn.readMessages([mek.key]).catch(() => {}); }
  const reply = (text, extra = {}) => conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});
  let participants = []; let isAdmin = false; let isBotAdmin = false;
  if (isGroup) { const meta = await getGroupMeta(conn, from); participants = meta?.participants || []; const admins = participants.filter((p) => p.admin); isAdmin = admins.some((p) => sameUser(p, senderJid)); isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid)); }
  const parsed = parseCommand(body); const isCmd = parsed.isCmd; const name = parsed.name; const args = parsed.args; const prefix = parsed.prefix; const text = args.join(' ');
  try { if (isCmd) { const emoji = CMD_REACTS[name] || '🔥'; await conn.sendMessage(from, { react: { text: emoji, key: mek.key } }).catch(() => {}); } if (!mek.key.fromMe) { if (isOn(settings.get('autotyping'))) await conn.sendPresenceUpdate('composing', from).catch(() => {}); else if (isOn(settings.get('autorecord'))) await conn.sendPresenceUpdate('recording', from).catch(() => {}); } } catch {}
  const ctx = { conn, mek, m: mek, message, from, body, args, text, name, pattern: name, prefix, isGroup, isOwner, isAdmin, isBotAdmin, participants, sender: senderJid, senderNum, pushName: mek.pushName || 'User', reply, quoted: normalizeQuoted(mek, message), getGroupMeta: () => getGroupMeta(conn, from) };
  for (const hook of (registry.messageHooks || [])) { try { await hook(ctx); if (ctx._botOff || ctx._banned) return; } catch (e) { console.error('Hook error:', e.message); } }
  try { if (protectionHook) await protectionHook(ctx); } catch (e) { console.log('[POUNDZ-MD] protection hook failed:', e.message); }
  if (ctx._botOff || ctx._banned) return;
  if (!isCmd || !name) { try { if (chatbotHook) await chatbotHook(ctx); } catch (e) { console.log('[POUNDZ-MD] chatbot hook failed:', e.message); } return; }
  if (isOn(settings.get('botOff'))) { if (!isOwner) return; if (name !== 'bot') return; }
  if (settings.get('mode') === 'private' && !isOwner) return;
  const command = registry.find ? registry.find(name) : null; console.log(`[POUNDZ-MD] CMD .${name} from ${senderNum}`);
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
  console.log(`[POUNDZ-MD] Session ${sessionName} - registered: ${!!state.creds.registered} - pairNumber: ${pairNumber || 'NONE'} - sessionId: ${SESSION_ID}`);
  if (!state.creds.registered && pairNumber) {
    setTimeout(async () => {
      try {
        const clean = String(pairNumber).replace(/[^0-9]/g, '');
        const code = await conn.requestPairingCode(clean);
        pairCodes.set(sessionName, code);
        console.log(`\n🦋 POUNDZ-MD PAIR CODE: ${code} for +${clean}\n🦋 WhatsApp > Linked Devices > Link with phone number\n`);
      } catch (e) { console.error(`[${sessionName}] Pair code failed:`, e.message); }
    }, 3000);
  } else if (!state.creds.registered && !pairNumber) {
    console.log(`❌ [POUNDZ-MD] NO PAIR_NUMBER! Edit config.js MY_PAIR_NUMBER, then restart.`);
  }
  conn.ev.on('creds.update', saveCreds);
  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !pairNumber) qrcode.generate(qr, { small: true });
    if (connection === 'open') {
      console.log(`✅ [${sessionName}] ${BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      setTimeout(async () => { try { if (onConnected) await onConnected(conn, settings, runtime); } catch (e) { console.log('[POUNDZ-MD] onConnected failed:', e.message); } try { if (mainHandler && typeof mainHandler.initAutobio === 'function') { await mainHandler.initAutobio(conn); } } catch {} }, 5000);
      if (isOn(settings.get('alwaysOnline')) && !_onlineTimer) { _onlineTimer = setInterval(() => { for (const c of sessionsMap.values()) c.sendPresenceUpdate('available').catch(() => {}); }, 30000); }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) { console.log(`❌ [${sessionName}] Logged out - delete sessions/ and re-pair.`); sessionsMap.delete(sessionName); return; }
      console.log(`[${sessionName}] Reconnecting in 5s... (code ${code})`); sessionsMap.delete(sessionName); setTimeout(() => startSession(sessionName, pairNumber), 5000);
    }
  });
  conn.ev.on('messages.upsert', async ({ messages, type }) => { if (type !== 'notify' && type !== 'append') return; for (const mek of messages) { if (seenIds.has(mek.key.id)) continue; seenIds.add(mek.key.id); if (seenIds.size > 1000) { const first100 = [...seenIds].slice(0, 100); first100.forEach(id => seenIds.delete(id)); } try { await handleMessage(conn, mek); } catch (e) { console.error('Message error:', e.message); } } });
  conn.ev.on('group-participants.update', async (update) => { metaCache.delete(update.id); try { if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') { await mainHandler.antiBanRejoin(conn, [update]); } } catch {} for (const h of (registry.groupHandlers || [])) { try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); } } try { if (groupUpdateHook) await groupUpdateHook(conn, update); } catch (e) { console.log('[POUNDZ-MD] group update hook failed:', e.message); } });
  conn.ev.on('call', async (calls) => { if (!isOn(settings.get('anticall'))) return; for (const call of calls) { if (call.status !== 'offer') continue; await conn.rejectCall(call.id, call.from).catch(() => {}); await conn.sendMessage(call.from, { text: detailsBox('📵 CALL REJECTED', [`📵 Can't take calls. Send text.`]) }).catch(() => {}); if (isOn(settings.get('autoblock'))) { await conn.updateBlockStatus(call.from, 'block').catch(() => {}); } } });
  return conn;
}
global.startSession = startSession;

async function start() {
  await startSession('main', PAIR_NUMBER);
  try {
    const list = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'sessions.json'), 'utf8') || '[]');
    if (Array.isArray(list)) for (const n of list) { if (String(n) !== String(PAIR_NUMBER)) await startSession(String(n), String(n)); }
  } catch {}
}
try { startServer(BOT_NAME); } catch {}

(async () => {
  console.log(`[POUNDZ-MD] Boot - HOST: ${HOST} - PAIR_NUMBER: ${PAIR_NUMBER || 'NOT SET'} - SESSION_ID: ${SESSION_ID} - HAS_REAL_SESSION: ${HAS_REAL_SESSION}`);
  if (HAS_REAL_SESSION) {
    const ok = await loadSession(SESSION_ID, path.join(__dirname, 'sessions'));
    console.log(`[POUNDZ-MD] SESSION_ID load: ${ok ? 'OK - connecting directly' : 'FAILED - will use PAIR_NUMBER'}`);
  }
  if (!HAS_REAL_SESSION && !PAIR_NUMBER) {
    console.log(`\n❌❌ NO PAIR_NUMBER AND NO SESSION_ID - BOT CANNOT LINK ❌❌\nEdit config.js MY_PAIR_NUMBER=263776196948, then restart\n`);
  }
  await start();
})();
