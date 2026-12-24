/**
 * POUNDZ-XD - WhatsApp bot (Baileys)
 * FINAL: EVERY CMD REACTS + AUTOREACT + BANNED + AUTOREAD + ANTICALL BLOCK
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
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
const getBotNum = (conn) => num(conn?.user?.id || '');
function runtime(s) { s = Math.floor(s); const h = Math.floor(s / 3600); const m = Math.floor((s % 3600) / 60); const sec = s % 60; return `${h}h ${m}m ${sec}s`; }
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
try { mainHandler = require('./plugins/main'); } catch (e) { console.log('[POUNDZ] main.js handler not loaded:', e.message); }
const metaCache = new Map();
async function getGroupMeta(conn, jid) { const hit = metaCache.get(jid); if (hit && Date.now() - hit.t < 60_000) return hit.data; const data = await conn.groupMetadata(jid).catch(() => null); if (data) metaCache.set(jid, { t: Date.now(), data }); return data; }
function sameUser(p, jid) { const n = num(jid); return [p.id, p.lid, p.phoneNumber].some((x) => x && num(x) === n); }
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const gget = (from, k) => settings.get(`${k}_${from}`);
const msgCache = new Map();
const REACTS = ['🔥','❤️','😂','😮','😍','👍','🦋','⚡'];
const seenIds = new Set();
// ✅ FIXED: removed open:'👁️' - .open is group open, not view-once
const CMD_REACTS = {
  ping: '🏓', speed: '🏓', p: '🏓', speedtest: '⚡', menu: '🦋', help: '🦋', cmds: '🦋', list: '🦋',
  alive: '✅', uptime: '⏱️', owner: '👑', poundz: '👑', dev: '👑', creator: '👑',
  play: '🎵', song: '🎵', mp3: '🎵', ytmp3: '🎵', video: '🎬', mp4: '🎬', ytv: '🎬', ytmp4: '🎬',
  apk: '📦', app: '📦', playstore: '📦', application: '📦', apkdl: '📦',
  vv: '👁️', viewonce: '👁️', view: '👁️', reveal: '👁️',
  dl: '📥', download: '📥', dlall: '📥', tiktok: '🎵', tt: '🎵', ttmp3: '🎵', ttaudio: '🎵',
  fb: '📘', facebook: '📘', ig: '📸', insta: '📸', tts: '🔊', gitclone: '📦',
  sticker: '🎨', s: '🎨', kick: '🚫', tagall: '📢', promote: '⬆️', demote: '⬇️',
  group: '👥', link: '🔗', autoreact: '❤️', react: '❤️', botnumber: '📱', botnum: '📱',
  channel: '📢', follow: '📢', grouplink: '👥', repo: '📦', version: '📦', ver: '📦',
  hack: '💀', roast: '🔥', joke: '😂', ai: '🤖', ask: '🤖', yts: '🔍', x: '🐦', twitter: '🐦',
};
function normalizeQuoted(mek, message) { const q = getQuoted(mek, message); if (!q) return null; if (q.message) return q; return { message: q }; }
async function handleMessage(conn, mek) {
  if (!mek.message) return;
  const from = mek.key.remoteJid;
  if (!from) return;
  const _earlyBody = getBody(unwrap(mek.message)) || '';
  if (mek.key.fromMe && _earlyBody.includes('Powered by') && _earlyBody.includes('POUNDZ-MD')) return;
  if (from === 'status@broadcast') {
    if (isOn(settings.get('autostatus')) || settings.get('autoreadstatus') === 'on') { await conn.readMessages([mek.key]).catch(() => {}); }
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
  const isOwner = mek.key.fromMe || senderNum === botNum || (config.OWNER_NUMBERS || []).includes(senderNum) || (config.SUDO || []).includes(senderJid);
  // ✅ FIXED: BANNED check - .ban in owner.js now actually works
  if (!isOwner && !mek.key.fromMe) {
    const banned = settings.get('banned') || [];
    if (banned.includes(senderJid) || banned.includes(senderNum + '@s.whatsapp.net') || banned.includes(senderNum)) return;
  }
  // ✅ FIXED: AUTOREAD - .autoread on now actually marks read
  if (isOn(settings.get('autoread')) && !mek.key.fromMe) { await conn.readMessages([mek.key]).catch(() => {}); }
  const reply = (text, extra = {}) => conn.sendMessage(from, { text, ...extra }, { quoted: mek }).catch(() => {});
  let participants = []; let isAdmin = false; let isBotAdmin = false;
  if (isGroup) {
    const meta = await getGroupMeta(conn, from);
    participants = meta?.participants || [];
    const admins = participants.filter((p) => p.admin);
    isAdmin = admins.some((p) => sameUser(p, senderJid));
    isBotAdmin = admins.some((p) => sameUser(p, conn.user.id) || sameUser(p, conn.user.lid));
  }
  if (isGroup && !isAdmin && !isOwner && !mek.key.fromMe) {
    const mode = gget(from, 'antilink') || settings.get('antilink');
    const hasLink = /https?:\/\/|chat\.whatsapp\.com\/|wa\.me\/|t\.me\/|discord\.gg/i.test(body);
    if (mode && mode !== 'off' && hasLink) {
      try { await conn.sendMessage(from, { delete: mek.key }).catch(() => {}); } catch {}
      if (mode === 'kick' && isBotAdmin) { await conn.groupParticipantsUpdate(from, [senderJid], 'remove').catch(() => {}); await conn.sendMessage(from, { text: `🚫 @${senderNum} removed for sending link${FOOTER}`, mentions: [senderJid] }).catch(() => {}); }
      else if (mode === 'warn') { await conn.sendMessage(from, { text: `⚠️ @${senderNum} no links allowed here!${FOOTER}`, mentions: [senderJid] }).catch(() => {}); }
      else if (mode === 'delete' || mode === 'on') { await conn.sendMessage(from, { text: `🚫 @${senderNum} link deleted - antilink is ON${FOOTER}`, mentions: [senderJid] }).catch(() => {}); }
      return;
    }
    // ✅ ANTIBADWORD - per-group, real delete (group.js hook also does this, this is backup)
    const bw = gget(from, 'antibadword');
    const BAD = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'dick', 'pussy'];
    if (bw && bw !== 'off' && BAD.some(w => body.toLowerCase().includes(w))) {
      await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
      if (bw === 'kick' && isBotAdmin) await conn.groupParticipantsUpdate(from, [senderJid], 'remove').catch(() => {});
      else await conn.sendMessage(from, { text: `🚫 @${senderNum} bad word deleted!${FOOTER}`, mentions: [senderJid] }).catch(() => {});
      return;
    }
  }
  const _prefixEarly = settings.get('prefix') || '.';
  const _isCmdEarly = body.startsWith(_prefixEarly);
  try {
    if (_isCmdEarly) {
      const _cmdName = body.slice(_prefixEarly.length).trim().split(/\s+/)[0]?.toLowerCase() || '';
      const emoji = CMD_REACTS[_cmdName] || '🔥';
      await conn.sendMessage(from, { react: { text: emoji, key: mek.key } }).catch(() => {});
    } else if (isOn(settings.get('autoreact'))) {
      await conn.sendMessage(from, { react: { text: REACTS[Math.floor(Math.random() * REACTS.length)], key: mek.key } }).catch(() => {});
    }
    if (!mek.key.fromMe) {
      if (isOn(settings.get('autotyping'))) await conn.sendPresenceUpdate('composing', from).catch(() => {});
      else if (isOn(settings.get('autorecord'))) await conn.sendPresenceUpdate('recording', from).catch(() => {});
    }
  } catch {}
  const prefix = settings.get('prefix') || '.';
  const isCmd = body.startsWith(prefix);
  const [rawName, ...args] = isCmd ? body.slice(prefix.length).trim().split(/\s+/) : [''];
  const name = (rawName || '').toLowerCase();
  const text = args.join(' ');
  const ctx = { conn, mek, message, from, body, args, text, name, prefix, isGroup, isOwner, isAdmin, isBotAdmin, participants, sender: senderJid, senderNum, pushName: mek.pushName || 'User', reply, quoted: normalizeQuoted(mek, message), getGroupMeta: () => getGroupMeta(conn, from) };
  for (const hook of registry.messageHooks) { try { await hook(ctx); } catch (e) { console.error('Hook error:', e.message); } }
  if (!isCmd || !name) {
    if (isOn(settings.get('chatbot')) && body && !isGroup) {
      try { const res = await fetch(`https://api.vreden.my.id/api/chatbot?query=${encodeURIComponent(body)}`).then(r => r.json()).catch(() => null); const ans = res?.result?.answer || res?.result || res?.answer; if (ans) await reply(String(ans) + FOOTER); } catch {}
    }
    return;
  }
  if (isOn(settings.get('botOff'))) { if (!isOwner) return; if (name !== 'bot') return; }
  if (settings.get('mode') === 'private' && !isOwner) return;
  const command = registry.find(name);
  if (!command) return;
  if (command.owner && !isOwner) return reply('⛔ Owner only command.');
  if (command.group && !isGroup) return reply('⛔ This command only works in groups.');
  if (command.admin && !(isAdmin || isOwner)) return reply('⛔ Group admins only.');
  if (command.botAdmin && !isBotAdmin) return reply('⚠️ Make me a group admin first.');
  try { await command.run(ctx); } catch (e) { console.error(`Command ${name} failed:`, e.message); reply('❌ Something went wrong running that command.').catch(() => {}); }
}
let reconnects = 0;
async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(path.join(__dirname, 'sessions'));
  const { version } = await fetchLatestBaileysVersion();
  const logger = P({ level: 'silent' });
  const conn = makeWASocket({ version, logger, browser: Browsers.ubuntu('Chrome'), auth: { creds: state.creds, keys: makeCacheableSignalKeyStore(state.keys, logger) }, markOnlineOnConnect: true });
  if (!state.creds.registered && config.PAIR_NUMBER) {
    setTimeout(async () => { try { const code = await conn.requestPairingCode(config.PAIR_NUMBER); console.log(`\n🔗 Pairing code: ${code}\nWhatsApp > Linked devices > Link with phone number\n`); } catch (e) { console.error('Could not request pairing code:', e.message); } }, 3000);
  }
  conn.ev.on('creds.update', saveCreds);
  conn.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && !config.PAIR_NUMBER) qrcode.generate(qr, { small: true });
    if (connection === 'open') {
      reconnects = 0;
      console.log(`✅ ${config.BOT_NAME} connected as ${num(conn.user.id)} on ${HOST}`);
      console.log(`💬 QUOTE: ${BOT_QUOTE}`);
      setTimeout(async () => {
        try { await onConnected(conn, settings, runtime); } catch (e) { console.log('[POUNDZ] onConnected failed:', e.message); }
        try { if (mainHandler && typeof mainHandler.initAutobio === 'function') { await mainHandler.initAutobio(conn); console.log('[POUNDZ] Autobio done'); } if (!isOn(settings.get('autobio'))) { await conn.updateProfileStatus(BOT_QUOTE).catch(() => {}); } } catch (e) { console.log('[POUNDZ] Autobio failed:', e.message); }
      }, 5000);
      if (isOn(settings.get('alwaysOnline'))) { conn.sendPresenceUpdate('available').catch(() => {}); }
    }
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) { console.log('❌ Logged out. Delete the sessions/ folder and pair again.'); return; }
      reconnects++;
      if (reconnects > 10) { console.log('🛑 Too many reconnects, exiting so Panel restarts fresh...'); return process.exit(0); }
      const delay = Math.min(3000 * reconnects, 15000);
      console.log(`Connection closed (${code}), reconnecting in ${delay / 1000}s... (${reconnects}/10)`);
      setTimeout(start, delay);
    }
  });
  conn.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify' && type !== 'append') return;
    for (const mek of messages) {
      if (seenIds.has(mek.key.id)) continue;
      seenIds.add(mek.key.id);
      if (seenIds.size > 1000) seenIds.clear();
      try { await handleMessage(conn, mek); } catch (e) { console.error('Message error:', e.message); }
    }
  });
  conn.ev.on('messages.update', async (updates) => {
    try {
      if (!isOn(settings.get('antidelete')) && settings.get('antidelete') !== 'chat' && settings.get('antidelete') !== 'dm') return;
      for (const u of updates) {
        if (u.update?.message === null) {
          const saved = msgCache.get(u.key.id); if (!saved) continue;
          const botNum = getBotNum(conn); const target = settings.get('antidelete') === 'dm' ? `${botNum}@s.whatsapp.net` : saved.from;
          const sender = saved.mek.key.participant || saved.mek.key.remoteJid;
          await conn.sendMessage(target, { text: `👁️ *ANTIDELETE CAUGHT!*\n@${num(sender)} deleted a message in ${saved.from === target ? 'DM' : saved.from}${FOOTER}`, mentions: [sender] }).catch(() => {});
          await conn.forwardMessage(target, saved.mek, false).catch(() => {});
        }
      }
    } catch {}
  });
  conn.ev.on('group-participants.update', async (update) => {
    metaCache.delete(update.id);
    try { if (mainHandler && typeof mainHandler.antiBanRejoin === 'function') { await mainHandler.antiBanRejoin(conn, [update]); } } catch {}
    for (const h of registry.groupHandlers) { try { await h(conn, update); } catch (e) { console.error('Group handler error:', e.message); } }
  });
  // ✅ FIXED anticall + autoblock
  conn.ev.on('call', async (calls) => {
    if (!isOn(settings.get('anticall'))) return;
    for (const call of calls) {
      if (call.status !== 'offer') continue;
      await conn.rejectCall(call.id, call.from).catch(() => {});
      await conn.sendMessage(call.from, { text: `📵 ${config.BOT_NAME} can't take calls. Please send a text.` }).catch(() => {});
      if (isOn(settings.get('autoblock'))) { await conn.updateBlockStatus(call.from, 'block').catch(() => {}); console.log(`[POUNDZ] Autoblocked caller ${call.from}`); }
    }
  });
}
startServer(config.BOT_NAME);
(async () => { if (process.env.SESSION_ID) { await loadSession(process.env.SESSION_ID, path.join(__dirname, 'sessions')); } start(); })();
