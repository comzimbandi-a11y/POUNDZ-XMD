/**
    * POUNDZ-XMD - WhatsApp bot (Baileys)
    * FIXED: connected msg ALWAYS works + photo + autobio + reconnect + HOST AUTO-DETECT + BOSS + EFFECTS + NEWSLETTER AUTOJOIN
 */
const fs = require('fs');
const path = require('path');
const P = require('pino');
const qrcode = require('qrcode-terminal');
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
  Browsers,
  makeCacheableSignalKeyStore,
} = require('@whiskeysockets/baileys');

const config = require('./config');
const settings = require('./lib/settings');
const registry = require('./lib/registry');
const { num, unwrap, getBody, getQuoted } = require('./lib/utils');
const { loadSession } = require('./lib/sessionLoader');
const { startServer } = require('./lib/server');
const { fx } = require('./lib/effects');
let onConnectedLib = null;
try { onConnectedLib = require('./lib/connection').onConnected; } catch { onConnectedLib = null; }

// DETECT HOST - Render or Panel ✅
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();
console.log(`[POUNDZ] Host detected: ${HOST}`);
const BOT_QUOTE = '🦋 POUNDZ-MD | Fastest in Zim, No Debate ⚡ | 👑 My Boss - Dev Poundz';
const OWNER_NUMBER = '263776196948';
const OWNER_JID = '263776196948@s.whatsapp.net';

function runtime(s) {
  s = Math.floor(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }

process.on('uncaughtException', (e) => console.error('Uncaught exception:', e.message));
process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e.message));

// ---- load plugins RECURSIVELY ----
const pluginDir = path.join(__dirname, 'plugins');
function loadPlugins(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) { loadPlugins(full); continue; }
    if (!file.endsWith('.js')) continue;
    try { require(full); }
    catch (e) { console.error(`Failed to load plugin ${full}:`, e.message); }
  }
}
loadPlugins(pluginDir);
console.log(`Loaded ${registry.commands.length} commands`);

let mainHandler = null;
try { mainHandler = require('./plugins/main'); }
catch (e) { console.log('[POUNDZ] main.js handler not loaded:', e.message); }

const metaCache = new Map();
async function getGroupMeta(conn, jid) {
  const hit = metaCache.get(jid);
  if (hit && Date.now() - hit.t < 60_000) return hit.data;
  const data = await conn.groupMetadata(jid).catch(() => null);
  if (data) metaCache.set(jid, { t: Date.now(), data });
  return data;
}

// FIXED - TRUE botAdmin check, handles LID + phone
function sameUser(p, jid) {
  if (!p || !jid) return false;
  const n = num(jid);
  const ids = [p.id, p.lid, p.phoneNumber].filter(Boolean);
  if (ids.some(x => x === jid)) return true;
  return ids.some((x) => x && num(x) === n);
}

async function handleMessage(conn, mek) {
  if (!mek.message) return;
  const from = mek.key.remoteJid;
  if (!from) return;
  if (from === 'status@broadcast') {
    if (settings.get('autoreadstatus') === 'on') await conn.readMessages([mek.key]).catch(() => {});
    return;
  }
  const message = unwrap(mek.message);
  const body = getBody(message) || '';
  const isGroup = from.endsWith('@g.us');
  const senderJid = mek.key.fromMe ? conn.user.id : (isGroup ? (mek.key.participant || mek.key.participantAlt) : (mek.key.remoteJidAlt || from));
  const senderNum = num(senderJid);
  const isOwner = mek.key.fromMe || (config.OWNER_NUMBERS || []).includes(senderNum) || senderNum === OWNER_NUMBER;

  if (settings.get('autotyping') === true || settings.get('autotyping') === 'on') {
    await conn.sendPresenceUpdate('composing', from).catch(() => {});
  } else if (settings.get('autorecord') === true || settings.get('autorecord') === 'on') {
    await conn.sendPresenceUpdate('recording', from).catch(() => {});
  }

  const reply = (text, extra = {}) => conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});

  let participants = [];
  let isAdmin = false;
  let isBotAdmin = false;
  if (isGroup) {
    const meta = await getGroupMeta(conn, from);
    participants = meta?.participants || [];
    const admins = participants.filter((p) => p.admin);
    isAdmin = admins.some((p) => sameUser(p, senderJid));
    isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid) || (p.id && p.id.includes((conn.user.id || '').split(':')[0].split('@')[0])));
  }

  const prefix = settings.get('prefix') || '.';
  const isCmd = body.startsWith(prefix);
  const [rawName, ...args] = isCmd ? body.slice(prefix.length).trim().split(/\s+/) : [''];
  const name = (rawName || '').toLowerCase();
  const text = args.join(' '
