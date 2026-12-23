/**
 * POUNDZ-XD - WhatsApp bot (Baileys)
 * FIXED: connection messages + SessionError + autobio + reconnect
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

const HOST = 'Panel';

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

// ---- main.js handler - THIS IS WHERE initAutobio LIVES, NOT plugins/owner ----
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

async function handleMessage(conn, mek) {
  if (!mek.message) return;
  const from = mek.key.remoteJid;
  if (!from) return;

  if (from === 'status@broadcast') {
    if (settings.get('autoreadstatus') === 'on') {
      await conn.readMessages([mek.key]).catch(() => {});
    }
    return;
  }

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
      console.log(`✅ ${config.BOT_NAME} connected as ${num(conn.user.id)}`);

      // FIX: WAIT 5s before sending anything
      // Sending instantly = SessionError: No sessions = Closing session
      setTimeout(async () => {
        // 1. Connection message to owner - from main.js
        try {
          if (mainHandler && typeof mainHandler.onConnected === 'function') {
            await mainHandler.onConnected(conn);
          } else {
            // Fallback if main.js has no onConnected - send simple one, with retry
            const ownerJid = '263776196948@s.whatsapp.net';
            for (let i = 1; i <= 3; i++) {
              try {
                await conn.sendMessage(ownerJid, { text: `✅ *${config.BOT_NAME}* is online\nPrefix: ${settings.get('prefix')}\nMode: ${settings.get('mode')}\nHost: ${HOST}\nType ${settings.get('prefix')}menu to begin.` });
                break;
              } catch (e) {
                console.log(`[POUNDZ] Connection msg try ${i} failed:`, e.message);
                await new Promise(r => setTimeout(r, 3000));
              }
            }
          }
        } catch (e) { console.log('[POUNDZ] onConnected failed:', e.message); }

        // 2. Autobio - from main.js, NOT plugins/owner
        try {
          if (mainHandler && typeof mainHandler.initAutobio === 'function') {
            await mainHandler.initAutobio(conn);
            console.log('[POUNDZ] Autobio done');
          } else {
            console.log('[POUNDZ] Autobio init skipped: initAutobio is not a function');
          }
        } catch (e) { console.log('[POUNDZ] Autobio failed:', e.message); }
      }, 5000);

      if (settings.get('alwaysOnline') === 'on') {
        conn.sendPresenceUpdate('available').catch(()=>{});
      }

      // Autobio every 60s
      setInterval(() => {
        if (mainHandler && typeof mainHandler.initAutobio === 'function') {
          mainHandler.initAutobio(conn).catch(() => {});
        }
      }, 60000);
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      // 515 = restart needed, don't treat as logout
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
    // Anti-ban rejoin from main.js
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
    if (settings.get('anticall') !== 'on') return;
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
