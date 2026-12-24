/**
 * POUNDZ-XD - WhatsApp bot (Baileys)
 * FIXED: VV called + autobio single timer + autostatus + bot off + HOST auto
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
const { onConnected } = require('./lib/connection');

// ✅ HOST AUTO-DETECT - was hardcoded 'Panel'
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();
const BOT_QUOTE = '🦋 POUNDZ-MD | Fastest in Zim, No Debate ⚡ | 👑 Dev Poundz';

function runtime(s) {
  s = Math.floor(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${h}h ${m}m ${sec}s`;
}

process.on('uncaughtException', (e) => console.error('Uncaught exception:', e.message));
process.on('unhandledRejection', (e) => console.error('Unhandled rejection:', e.message));

// ---- load plugins RECURSIVELY ----
const pluginDir = path.join(__dirname, 'plugins');
function loadPlugins(dir) {
  for (const file of fs.readdirSync(dir)) {
    const full = path.join(dir, file);
    if (fs.statSync(full).isDirectory()) {
      loadPlugins(full);
      continue;
    }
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
  const n = num(jid);
  return [p.id, p.lid, p.phoneNumber].some((x) => x && num(x) === n);
}
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;

async function handleMessage(conn, mek) {
  if (!mek.message) return;
  const from = mek.key.remoteJid;
  if (!from) return;

  // ✅ FIXED: autostatus - was checking 'autoreadstatus' which settings.js never sets
  if (from === 'status@broadcast') {
    if (isOn(settings.get('autostatus')) || settings.get('autoreadstatus') === 'on') {
      await conn.readMessages([mek.key]).catch(() => {});
    }
    return;
  }

  // ✅ FIXED: VV auto-reveal - was NEVER called before!
  try {
    if (mainHandler?.handleAntiVV) {
      const revealed = await mainHandler.handleAntiVV(conn, mek);
      if (revealed) return; // VV already handled, don't run as command
    }
  } catch {}

  // ✅ FIXED: hidden / chatbot hooks from main.js
  try {
    if (mainHandler?.handleHidden && await mainHandler.handleHidden(conn, mek)) return;
  } catch {}
  try {
    if (mainHandler?.handleChatbot && await mainHandler.handleChatbot(conn, mek)) return;
  } catch {}

  const message = unwrap(mek.message);
  const body = getBody(message) || '';
  const isGroup = from.endsWith('@g.us');
  const senderJid = mek.key.fromMe
    ? conn.user.id
    : (isGroup ? (mek.key.participant || mek.key.participantAlt) : (mek.key.remoteJidAlt || from));
  const senderNum = num(senderJid);
  const isOwner = mek.key.fromMe || (config.OWNER_NUMBERS || []).includes(senderNum);

  const reply = (text, extra = {}) =>
    conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});

  let participants = [];
  let isAdmin = false;
  let isBotAdmin = false;
  if (isGroup) {
    const meta = await getGroupMeta(conn, from);
    participants = meta?.participants || [];
    const admins = participants.filter((p) => p.admin);
    isAdmin = admins.some((p) => sameUser(p, senderJid));
    isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid));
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

  // ✅ FIXED: .bot off - was ignored, bot stayed awake
  if (isOn(settings.get('botOff')) && !isOwner) return;
  if (isOn(settings.get('botOff')) && isOwner && name !== 'bot') {
    // Owner can still wake it with .bot on, other cmds stay asleep
    if (name !== 'bot') return;
  }

  if (settings.get('mode') === 'private' && !isOwner) return;

  const command = registry.find(name);
  if (!command) return;

  if (command.owner && !isOwner) return reply('⛔ Owner only command.');
  if (command.group && !isGroup) return reply('⛔ This command only works in groups.');
  if (command.admin && !(isAdmin || isOwner)) return reply('⛔ Group admins only.');
  if (command.botAdmin && !isBotAdmin) return reply('⚠️ Make me a group admin first.');

  try {
    await command.run(ctx);
  } catch (e) {
    console.error(`Command ${name} failed:`, e.message);
    reply('❌ Something went wrong running that command.').catch(() => {});
  }
}

let reconnects = 0;

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, 'sessions'));
  const { version } = await fetchLatestBaileysVersion();
  const logger = P({ level: 'silent' });

  const conn = makeWASocket({
    version,
    logger,
    browser: Browsers.ubuntu('Chrome'),
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, logger),
    },
    markOnlineOnConnect: false,
  });

  if (!state.creds.registered && config.PAIR_NUMBER) {
    setTimeout(async () => {
      try {
        const code = await conn.requestPairingCode(config.PAIR_NUMBER);
        console.log(`\n🔗 Pairing code: ${code}\nWhatsApp > Linked devices > Link with phone number\n`);
      } catch (e) {
        console.error('Could not request pairing code:', e.message);
      }
    }, 3000);
  }

  conn.ev.on('creds.update', saveCreds);

  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !config.PAIR_NUMBER) qrcode.generate(qr, { small: true });

    if (connection === 'open') {
      reconnects = 0;
      console.log(`✅ ${config.BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      console.log(`💬 QUOTE: ${BOT_QUOTE}`);

      setTimeout(async () => {
        try {
          await onConnected(conn, settings, runtime);
        } catch (e) { console.log('[POUNDZ] onConnected failed:', e.message); }

        // ✅ FIXED: autobio ONLY here - main.js owns the timer, index does NOT set BOT_QUOTE after it
        // If autobio is OFF, use static quote. If ON, initAutobio() will update every 60s itself.
        try {
          if (mainHandler && typeof mainHandler.initAutobio === 'function') {
            await mainHandler.initAutobio(conn);
            console.log('[POUNDZ] Autobio done');
          }
          if (!isOn(settings.get('autobio'))) {
            await conn.updateProfileStatus(BOT_QUOTE).catch(() => {});
          }
        } catch (e) { console.log('[POUNDZ] Autobio failed:', e.message); }
      }, 5000);

      if (settings.get('alwaysOnline') === 'on' || isOn(settings.get('alwaysOnline'))) {
        conn.sendPresenceUpdate('available').catch(()=>{});
      }
      // ✅ REMOVED: old 60s interval that called initAutobio() again - main.js already has its own timer
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log('❌ Logged out. Delete the sessions/ folder and pair again.');
        return;
      }
      reconnects++;
      if (reconnects > 10) {
        console.log('🛑 Too many reconnects, exiting so Panel restarts fresh...');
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
    try {
      if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') {
        await mainHandler.antiBanRejoin(conn, [update]);
      }
    } catch {}
    for (const h of registry.groupHandlers) {
      try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); }
    }
  });

  conn.ev.on('call', async (calls) => {
    if (settings.get('anticall') !== 'on' && !isOn(settings.get('anticall'))) return;
    for (const call of calls) {
      if (call.status !== 'offer') continue;
      await conn.rejectCall(call.id, call.from).catch(() => {});
      await conn.sendMessage(call.from, { text: `📵 ${config.BOT_NAME} can't take calls. Please send a text.` }).catch(() => {});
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
