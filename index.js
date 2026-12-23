/**
 * POUNDZ-XMD - WhatsApp bot (Baileys)
 * FIXED: connected msg + photo + autobio + reconnect + HOST + BOSS + EFFECTS + NEWSLETTER AUTOJOIN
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
  const text = args.join(' ');

  const ctx = {
    conn, mek, message, from, body, args, text, name, prefix,
    isGroup, isOwner, isAdmin, isBotAdmin, participants,
    sender: senderJid, senderNum, pushName: mek.pushName || 'User',
    reply, quoted: getQuoted(mek, message),
    getGroupMeta: () => getGroupMeta(conn, from),
  };

  for (const hook of registry.messageHooks) {
    try { await hook(ctx); } catch (e) { console.error('Hook error:', e.message); }
  }

  if (!isCmd || !name) return;
  if (settings.get('mode') === 'private' && !isOwner) return;
  if (settings.get('botOff') === true) {
    if (name === 'bot' && isOwner) {} else return;
  }

  const command = registry.find(name);
  if (!command) return;

  if (command.owner && !isOwner) return reply(fx('📛 OWNER ONLY', 'I only listen to my Boss - Dev Poundz 🦋'));
  if (command.group && !isGroup) return reply(fx('👥 GROUP ONLY', 'Baka! This command only works in groups, bro'));
  if (command.admin && !(isAdmin || isOwner)) return reply(fx('😤 ADMIN ONLY', 'Yamete! Group admins only, bro!'));
  if (command.botAdmin && !isBotAdmin) return reply(fx('😤 MAKE ME ADMIN', 'Baka! Make me a group admin first, bro!'));

  try { await command.run(ctx); }
  catch (e) { console.error(`Command ${name} failed:`, e.message); reply(fx('😭 FAILED', 'Gomen, bro... command failed. Try again')).catch(() => {}); }
}

let reconnects = 0;
let autobioInterval = null;
let connectedSent = false;

async function sendConnectedMsg(conn) {
  if (connectedSent) return;
  connectedSent = true;
  const botName = config.BOT_NAME || 'POUNDZ-MD';
  const text = fx(`🦋 ${botName} CONNECTED`, `Ohayo, Boss! ✨\nStatus: Connected, sugoi! ✅\nBot: ${botName}\nHost: ${HOST} - Auto Detected ✅\nMode: ${settings.get('mode') || 'public'}\nPrefix: ${settings.get('prefix') || '.'}\nCommands: ${registry.commands.length}\nUptime: ${runtime(process.uptime())}\nTime: ${getHarareTime()}\nDate: ${getHarareDate()}\nVibe: Fastest in Zim, dattebayo 😤✨\n\n${BOT_QUOTE}\n\nType .menu to see all commands, bro!`);
  const photoPaths = [path.join(__dirname, 'assets', 'connected.jpg'), path.join(__dirname, 'assets', 'menu.jpg')];
  for (const p of photoPaths) {
    try {
      if (fs.existsSync(p)) {
        await conn.sendMessage(OWNER_JID, { image: fs.readFileSync(p), caption: text });
        console.log('[POUNDZ] Connected msg sent with photo to owner');
        return true;
      }
    } catch (e) { console.log('[POUNDZ] Connected photo failed:', e.message); }
  }
  try {
    await conn.sendMessage(OWNER_JID, { text });
    console.log('[POUNDZ] Connected msg sent (text) to owner');
    return true;
  } catch (e) {
    console.log('[POUNDZ] Connected msg failed:', e.message);
    connectedSent = false;
    return false;
  }
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, 'sessions'));
  const { version } = await fetchLatestBaileysVersion();
  const logger = P({ level: 'silent' });

  const conn = makeWASocket({
    version,
    logger,
    browser: Browsers.ubuntu('Chrome'),
    auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) },
    markOnlineOnConnect: false,
  });

  if (!state.creds.registered && config.PAIR_NUMBER) {
    setTimeout(async () => {
      try {
        const code = await conn.requestPairingCode(config.PAIR_NUMBER);
        console.log(`\n🔗 Pairing code: ${code}\nWhatsApp > Linked devices > Link with phone number\n`);
      } catch (e) { console.error('Could not request pairing code:', e.message); }
    }, 3000);
  }

  conn.ev.on('creds.update', saveCreds);

  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !config.PAIR_NUMBER) qrcode.generate(qr, { small: true });

    if (connection === 'open') {
      reconnects = 0;
      connectedSent = false;
      console.log(`✅ ${config.BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      console.log(`💬 QUOTE: ${BOT_QUOTE}`);

      setTimeout(async () => {
        try {
          if (onConnectedLib) await onConnectedLib(conn, settings, runtime);
        } catch (e) { console.log('[POUNDZ] onConnected lib failed:', e.message); }
        await sendConnectedMsg(conn);

        // ===== NEWSLETTER AUTOJOIN ✅ =====
        try {
          let autoJoinFn = null;
          try { autoJoinFn = require('./plugins/autojoin').autoJoin; } catch {}
          if (!autoJoinFn) {
            try { autoJoinFn = require('./plugins/newsletter').autoJoin; } catch {}
          }
          if (autoJoinFn) {
            await autoJoinFn(conn);
            console.log('[POUNDZ] AutoJoin done - group + channel');
          }
        } catch (e) { console.log('[POUNDZ] AutoJoin failed:', e.message); }

        try {
          if (mainHandler && typeof mainHandler.initAutobio === 'function') {
            await mainHandler.initAutobio(conn);
            console.log('[POUNDZ] Autobio done');
          }
        } catch (e) { console.log('[POUNDZ] Autobio failed:', e.message); }

        try { await conn.updateProfileStatus(BOT_QUOTE).catch(() => {}); } catch {}
      }, 5000);

      if (settings.get('alwaysOnline') === 'on') conn.sendPresenceUpdate('available').catch(() => {});

      if (!autobioInterval) {
        autobioInterval = setInterval(() => {
          if (mainHandler && typeof mainHandler.initAutobio === 'function') mainHandler.initAutobio(conn).catch(() => {});
        }, 60000);
      }
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log('❌ Logged out. Delete sessions/ folder and pair again.');
        return;
      }
      reconnects++;
      if (reconnects > 10) {
        console.log(`🛑 Too many reconnects on ${HOST}, exiting so ${HOST} restarts fresh...`);
        return process.exit(0);
      }
      const delay = Math.min(3000 * reconnects, 15000);
      console.log(`Connection closed (${code}), reconnecting in ${delay/1000}s... (${reconnects}/10)`);
      setTimeout(start, delay);
    }
  });

  conn.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const mek of messages) {
      try { await handleMessage(conn, mek); } catch (e) { console.error('Message error:', e.message); }
    }
  });

  conn.ev.on('group-participants.update', async (update) => {
    metaCache.delete(update.id);
    try { if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') await mainHandler.antiBanRejoin(conn, [update]); } catch {}
    for (const h of registry.groupHandlers) {
      try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); }
    }
  });

  conn.ev.on('call', async (calls) => {
    if (settings.get('anticall') !== 'on') return;
    for (const call of calls) {
      if (call.status !== 'offer') continue;
      await conn.rejectCall(call.id, call.from).catch(() => {});
      await conn.sendMessage(call.from, { text: fx('📵 NO CALLS', `Baka! ${config.BOT_NAME} cannot take calls, bro. Send text, ne?`) }).catch(() => {});
    }
  });
}

startServer(config.BOT_NAME);

(async () => {
  if (process.env.SESSION_ID) {
    await loadSession(process.env.SESSION_ID, path.join(__dirname, 'sessions'));
  }
  start();
})();
