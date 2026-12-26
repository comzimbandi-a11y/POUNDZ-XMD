 // plugins/general/main.js - FIXED - FULL - MULTI-SESSION .connect
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const registry = require('../../lib/registry');
const commands = registry.commands;
function cmd(opts, fn) {
  registry.command({
    name: opts.pattern, aliases: opts.alias || [], desc: opts.desc || '',
    category: opts.category || 'general',
    owner: opts.owner || false, group: opts.group || false, admin: opts.admin || false,
    run: fn
  });
}
const config = require('../../config');
const settings = require('../../lib/settings');
const { runtime, num } = require('../../lib/utils');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let updater = null;
try { updater = require('../../lib/updater'); } catch { updater = null; }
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
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const GROUP_LINK = 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2';
const MENU_IMG_URL = 'https://raw.githubusercontent.com/comzimbandi-a11y/POUNDZ-XMD/main/assets/butterfly.png';
function getMenuImage() {
  try {
    const candidates = [path.join(__dirname, '..', '..', 'assets', 'butterfly.png'), path.join(__dirname, '..', '..', 'assets', 'butterfly.jpg')];
    for (const p of candidates) { if (fs.existsSync(p)) return { file: fs.readFileSync(p) }; }
  } catch {}
  return { url: MENU_IMG_URL };
}
const ver = () => { try { return `v${require('../../package.json').version || '1.0.2'}`; } catch { return 'v1.0.2'; } };
const getBotName = () => settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD';
const getOwnerName = () => settings.get('ownerName') || config.OWNER_NAME || 'Dev Poundz';
const getMode = () => settings.get('mode') || config.DEFAULTS?.mode || 'public';
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : getBotNum(conn);
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const channelButton = () => ({ contextInfo: { forwardingScore: 999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: CHANNEL_ID, serverMessageId: 1, newsletterName: 'POUNDZ-MD TECH SUPPORT', contentType: 1 } } });
async function getAiReply(q) {
  console.log(`[AI] getAiReply: ${String(q).slice(0, 80)}`);
  const tries = [
    async () => { const d = await axios.get(`https://apis-keith.vercel.app/ai/gpt?q=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result || d?.response || d?.reply || d?.answer || null; },
    async () => { const d = await axios.get(`https://apis.davidcyril.tech/ai/chatbot?query=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result?.answer || d?.result || d?.answer || null; },
    async () => { const d = await axios.get(`https://apis.davidcyril.name.ng/ai/chatbot?query=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result?.answer || d?.result || d?.answer || null; },
  ];
  for (const fn of tries) { try { const r = await fn(); if (r) { console.log(`[AI] SUCCESS`); return String(r); } } catch (e) { console.log(`[AI] Try failed:`, e.message); } }
  return null;
}
const CMD_REACTS = { menu: '🦋', help: '🦋', ping: '🏓', speed: '🏓', p: '🏓', speedtest: '⚡', alive: '✅', uptime: '⏱️', vv: '👁️', viewonce: '👁️', view: '👁️', reveal: '👁️', connect: '🔗', connection: '✅', status: '✅', channel: '📢', follow: '📢', grouplink: '👥', supportgroup: '👥', repo: '📦', sc: '📦', script: '📦', version: '📦', ver: '📦', latency: '🏓', autoreact: '❤️', autobio: '📝', apistatus: '📡', health: '💚', ai: '🤖', ask: '🤖' };
async function reactToCmd(conn, mek, name) { try { if (!mek?.key) return; const emoji = CMD_REACTS[(name || '').toLowerCase()] || '🔥'; await conn.sendMessage(mek.key.remoteJid, { react: { text: emoji, key: mek.key } }).catch(() => {}); } catch {} }
function safe(fn) { return async (args) => { await reactToCmd(args.conn, args.mek, args.name); try { await fn(args); } catch (e) { console.log('[POUNDZ] cmd failed:', e.message); try { await args.reply(detailsBox('❌ FAILED', [`❌ Command failed, try again`, `❌ Error: ${e.message}`])); } catch {} } }; }
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }
function unwrap(msg) { if (!msg) return null; if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message); if (msg.viewOnceMessage) return msg.viewOnceMessage.message; if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message; if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message; return msg; }
function isViewOnce(msg) { if (!msg) return false; if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true; if (msg.ephemeralMessage) return isViewOnce(msg.ephemeralMessage.message); return false; }
async function downloadBuffer(conn, msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
async function revealVV(conn, jid, mek, fullMsg) {
  try {
    let inner = fullMsg;
    if (inner?.message) inner = inner.message;
    if (inner?.ephemeralMessage) inner = inner.ephemeralMessage.message;
    inner = unwrap(inner);
    if (!inner) return false;
    const caption = detailsBox('👁️ VIEW ONCE REVEALED', [`🦋 POUNDZ-MD`, `📱 Bot: +${getBotNum(conn)}`]);
    if (inner.imageMessage) { const b = await downloadBuffer(conn, inner.imageMessage, 'image'); await conn.sendMessage(jid, { image: b, caption }, { quoted: mek }); return true; }
    if (inner.videoMessage) { const b = await downloadBuffer(conn, inner.videoMessage, 'video'); await conn.sendMessage(jid, { video: b, caption }, { quoted: mek }); return true; }
    if (inner.audioMessage) { const b = await downloadBuffer(conn, inner.audioMessage, 'audio'); await conn.sendMessage(jid, { audio: b, mimetype: 'audio/mpeg' }, { quoted: mek }); await conn.sendMessage(jid, { text: caption }, { quoted: mek }); return true; }
  } catch (e) { console.log('[POUNDZ] VV reveal failed:', e.message); }
  return false;
}
async function onConnected(conn) { console.log(`[POUNDZ] CONNECTED - Bot: +${getBotNum(conn)} | Owner: +${getOwnerNum(conn)} | Host: ${HOST}`); return; }
async function handleAntiVV(conn, mek) {
  try {
    if (!isOn(settings.get('antivv'))) return false;
    if (!mek?.message) return false;
    if (!isViewOnce(mek.message)) return false;
    const from = mek.key.remoteJid;
    if (!from || from === 'status@broadcast') return false;
    const ok = await revealVV(conn, from, mek, mek);
    return !!ok;
  } catch { return false; }
}
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }
let _bioTimer = null;
let _bioConn = null;
async function initAutobio(conn) {
  try {
    if (!isOn(settings.get('autobio'))) return;
    _bioConn = conn;
    if (_bioTimer) clearInterval(_bioTimer);
    const updateBio = async () => {
      try { const bio = `🦋 POUNDZ-MD Online ✅ | ⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`; await conn.updateProfileStatus(bio); console.log('[AUTOBIO] Updated:', bio); } catch (e) { console.log('[AUTOBIO] Failed:', e.message); }
    };
    await updateBio();
    _bioTimer = setInterval(updateBio, 60 * 1000);
  } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }
async function handleChatbot(conn, mek) { return false; }
function buildMenu(catFilter) {
  const byCat = {};
  for (const c of commands) { const cat = (c.category || 'general').toLowerCase(); if (catFilter && cat !== catFilter) continue; if (!byCat[cat]) byCat[cat] = []; byCat[cat].push(c.name || c.pattern); }
  return byCat;
}
function getSpeedLabel(total) {
  if (total < 300) return 'Ultra fast 🚀';
  if (total < 800) return 'Fast ⚡';
  if (total < 1500) return 'Normal 🙂';
  if (total < 3000) return 'Slow 🐌';
  return 'Too slow 🐢';
}
cmd({ pattern: 'menu', alias: ['help', 'cmds', 'list', 'commands'], desc: 'Show menu', category: 'general' }, safe(async ({ conn, from, mek, reply }) => {
  try {
    const botNum = getBotNum(conn);
    const byCat = buildMenu(null);
    const emojis = { general: '🏠', main: '👑', download: '📥', owner: '🔐', group: '👥', fun: '🎮', tools: '🛠️', ai: '🤖', sticker: '🎨', search: '🔍', settings: '⚙️', anime: '🎌', game: '🎯', music: '🎵' };
    const getEmoji = (cat) => emojis[cat] || '✨';
    let text = `╭━━━〔 🦋 *POUNDZ-MD* 🦋 〕━━━┈⊷\n`;
    text += `┃ 🤖 *BOT:* ${getBotName()} ${ver()}\n┃ 📱 *BOT:* +${botNum}\n┃ 👑 *OWNER:* ${getOwnerName()} +${getOwnerNum(conn)}\n┃ ⚙️ *MODE:* ${getMode().toUpperCase()}\n┃ 🖥️ *HOST:* ${HOST}\n┃ ⏱ *UPTIME:* ${runtime(process.uptime())}\n┃ 🕑 *TIME:* ${getHarareTime()} | 📅 ${getHarareDate()}\n┃ 📜 *COMMANDS:* ${commands.length}\n┃ 📡 *API:* KHAN (Keith/GTech) + David Backup ✅\n╰━━━━━━━━━━━━━━━━━━┈⊷\n\n`;
    const order = ['general', 'main', 'download', 'group', 'fun', 'tools', 'ai', 'sticker', 'search', 'settings', 'anime', 'game', 'music', 'owner'];
    const sortedCats = Object.keys(byCat).sort((a, b) => { const ia = order.indexOf(a), ib = order.indexOf(b); if (ia === -1 && ib === -1) return a.localeCompare(b); if (ia === -1) return 1; if (ib === -1) return -1; return ia - ib; });
    for (const cat of sortedCats) { text += `╭━━━〔 ${getEmoji(cat)} *${cat.toUpperCase()}* 〕━━━┈⊷\n`; for (const p of byCat[cat]) text += `┃ ➤ .${p}\n`; text += `╰━━━━━━━━━━━━━━━┈⊷\n\n`; }
    text += `╭━━━〔 💡 *HOW TO USE* 〕━━━┈⊷\n┃ ➤ Type .<command>\n┃ ➤ Example: *.ping*  *.play faded*\n╰━━━━━━━━━━━━━━━┈⊷` + FOOT;
    const img = getMenuImage();
    if (img?.file) { try { await conn.sendMessage(from, { image: img.file, caption: text, ...channelButton() }, { quoted: mek }); return; } catch {} }
    if (img?.url) { try { await conn.sendMessage(from, { image: { url: img.url }, caption: text, ...channelButton() }, { quoted: mek }); return; } catch {} }
    await conn.sendMessage(from, { text, ...channelButton() }, { quoted: mek });
  } catch (e) { console.log('[POUNDZ] MENU ERROR:', e.message); await reply(detailsBox('🦋 POUNDZ-MD MENU', [`.ping - speed`, `.alive - alive`, `.play <song>`, `.video <name>`, `.apk <app>`, `.vv - view once`, `.menu - this menu`])); }
}));
for (const [pat, cat] of [['menugroup', 'group'], ['menufun', 'fun'], ['menudownload', 'download'], ['menutools', 'tools'], ['menuai', 'ai'], ['menusettings', 'settings'], ['menuowner', 'owner']]) {
  cmd({ pattern: pat, desc: `Menu ${cat} only`, category: 'general' }, safe(async ({ reply }) => { const byCat = buildMenu(cat); const list = byCat[cat] || []; reply(detailsBox(`🦋 POUNDZ-MD - ${cat.toUpperCase()} MENU`, [...list.map(p => `➤ .${p}`), ``, `📊 Total: ${list.length}`])); }));
}
cmd({ pattern: 'vv', alias: ['viewonce', 'view', 'reveal'], desc: 'Retrieve view-once media', category: 'owner' }, safe(async ({ conn, from, mek, reply, quoted, isOwner }) => {
  if (!isOwner && !mek?.key?.fromMe) return reply(detailsBox('👁️ VV - OWNER ONLY', [`😎 THIS COMMAND IS ONLY FOR BOT OWNER`]));
  const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
  const quotedMsg = quoted?.message || quoted || ctxInfo?.quotedMessage || null;
  if (!quotedMsg || typeof quotedMsg !== 'object') return reply(detailsBox('👁️ VIEW ONCE', [`🥺 REPLY TO A VIEW ONCE PHOTO / VIDEO / AUDIO`, `⌨️ Then type: .vv`]));
  await reply(detailsBox('👁️ REVEALING...', [`⏳ Chotto matte...`]));
  const ok = await revealVV(conn, from, mek, quotedMsg);
  if (ok) return reply(detailsBox('✅ REVEALED', [`✅ Revealed successfully`]));
  return reply(detailsBox('❌ VV FAILED', [`❌ ERROR OPENING VIEW ONCE 🥺`]));
}));
cmd({ pattern: 'ping', alias: ['speed', 'p'], desc: 'Check bot speed', category: 'general' }, safe(async ({ conn, from, mek }) => {
  const t1 = Date.now();
  await conn.sendMessage(from, { text: `*🏓 PINGING...*` }, { quoted: mek }).catch(() => {});
  const sendMs = Date.now() - t1;
  const t2 = Date.now();
  await fetch('https://api.github.com').catch(() => {});
  const apiMs = Date.now() - t2;
  const total = sendMs + apiMs;
  const text = detailsBox('🏓 PONG!', [`⚡ Send Speed: ${sendMs}ms`, `📡 API Speed: ${apiMs}ms`, `🚀 Total: ${total}ms`, `📊 Status: ${getSpeedLabel(total)}`, `⏱ Uptime: ${runtime(process.uptime())}`, `🕑 Time: ${getHarareTime()}`, `📅 Date: ${getHarareDate()}`]);
  await conn.sendMessage(from, { text, ...channelButton() }, { quoted: mek });
}));
cmd({ pattern: 'speedtest', desc: 'Full speed test', category: 'general' }, safe(async ({ conn, from, mek }) => {
  const t1 = Date.now();
  await conn.sendMessage(from, { text: `*⚡ TESTING SPEED...*` }, { quoted: mek }).catch(() => {});
  const sendMs = Date.now() - t1;
  const t2 = Date.now();
  await fetch('https://api.github.com').catch(() => {});
  const apiMs = Date.now() - t2;
  const text = detailsBox('⚡ SPEED TEST', [`🏓 Send: ${sendMs}ms`, `📡 API: ${apiMs}ms`, `🚀 Total: ${sendMs + apiMs}ms`, `⏱ Uptime: ${runtime(process.uptime())}`]);
  await conn.sendMessage(from, { text, ...channelButton() }, { quoted: mek });
}));
cmd({ pattern: 'latency', alias: ['lat'], desc: 'Latency check', category: 'general' }, safe(async ({ conn, from, mek }) => {
  const t1 = Date.now();
  await conn.sendMessage(from, { text: `*🏓 Checking latency...*` }, { quoted: mek }).catch(() => {});
  const ms = Date.now() - t1;
  await conn.sendMessage(from, { text: detailsBox('🏓 LATENCY', [`⚡ Latency: ${ms}ms`, `📊 Status: ${getSpeedLabel(ms)}`, `⏱ Uptime: ${runtime(process.uptime())}`]) }, { quoted: mek });
}));
cmd({ pattern: 'alive', desc: 'Check bot is online', category: 'general' }, safe(async ({ conn, reply }) => reply(detailsBox(`✅ ${getBotName()} ${ver()} IS ALIVE`, [`📱 Bot: +${getBotNum(conn)}`, `👑 Owner: +${getOwnerNum(conn)}`, `⏱ Uptime: ${runtime(process.uptime())}`, `🕑 Time: ${getHarareTime()}`, `📅 Date: ${getHarareDate()}`]))));
cmd({ pattern: 'uptime', desc: 'Uptime', category: 'general' }, safe(async ({ conn, reply }) => reply(detailsBox('🦋 POUNDZ-MD IS ONLINE ✅', [`📱 Bot: +${getBotNum(conn)}`, `⏱ Uptime: ${runtime(process.uptime())}`, `🕑 Time: ${getHarareTime()}`, `📅 Date: ${getHarareDate()}`]))));
cmd({ pattern: 'connection', alias: ['status'], desc: 'Connection status', category: 'general' }, safe(async ({ conn, reply }) => reply(detailsBox('✅ CONNECTION STATUS', [`🤖 Bot: ${getBotName()}`, `📱 Bot: +${getBotNum(conn)}`, `👑 Owner: +${getOwnerNum(conn)}`, `🖥️ Host: ${HOST}`, `⚙️ Mode: ${getMode()}`, `⏱ Uptime: ${runtime(process.uptime())}`, `📜 Commands: ${commands.length}`, `🤖 Sessions: ${(global.sessionsMap?.size || 1)}`, `✅ Status: Online ✅`]))));
cmd({ pattern: 'connect', alias: ['pair', 'link', 'addbot'], desc: 'Add another bot number - multi-session', category: 'general' }, safe(async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Only owner can add a session`]));
  const numRaw = (text || '').replace(/[^0-9]/g, '');
  if (!numRaw || numRaw.length < 10) return reply(detailsBox('🔗 CONNECT - MULTI SESSION', [
    `📌 Usage: .connect 263771234567`,
    ``,
    `✅ This ADDS a new number`,
    `✅ Main bot stays online`,
    `✅ Both numbers will reply to commands`,
    ``,
    `📋 .listsessions - see all connected numbers`,
    `📋 .paircode <number> - get pairing code`,
  ]));
  try {
    const f = path.join(__dirname, '..', '..', 'data', 'sessions.json');
    let list = []; try { list = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
    if (!list.includes(numRaw)) { list.push(numRaw); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(list)); }
  } catch {}
  await reply(detailsBox('🔗 CONNECT - STARTING NEW SESSION', [`📱 New number: +${numRaw}`, `⏳ Generating pairing code...`, `⏳ Wait 5s then send .paircode ${numRaw}`]));
  try { if (global.startSession) await global.startSession(String(numRaw), String(numRaw)); else return reply(detailsBox('❌ CONNECT FAILED', [`❌ Multi-session not enabled in index.js yet`, `📌 Paste the multi-session index.js I gave you, then Restart, then .connect again`])); } catch (e) { return reply(detailsBox('❌ CONNECT FAILED', [`❌ ${e.message}`])); }
}));
cmd({ pattern: 'paircode', alias: ['getcode', 'code'], desc: 'Get pairing code for a session', category: 'general' }, safe(async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only`]));
  const numRaw = (text || '').replace(/[^0-9]/g, '');
  const code = global.pairCodes?.get(numRaw) || global.pairCodes?.get('main');
  if (!code) return reply(detailsBox('🔗 PAIR CODE', [`❌ No code yet. Wait 5s and try again.`, `📌 Usage: .paircode 263771234567`]));
  return reply(detailsBox('🔗 PAIRING CODE', [`📱 Number: +${numRaw || 'main'}`, `🔗 Code: ${code}`, `📱 WhatsApp > Linked devices > Link with phone number`, `⌨️ Enter this code on that phone`]));
}));
cmd({ pattern: 'listsessions', alias: ['sessions', 'bots'], desc: 'List all connected bots', category: 'general' }, safe(async ({ reply, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only`]));
  const list = [...(global.sessionsMap?.keys() || ['main'])];
  reply(detailsBox('🤖 CONNECTED SESSIONS', [...list.map((s, i) => `${i + 1}. ${s}`), ``, `📊 Total: ${list.length}`]));
}));
cmd({ pattern: 'disconnect', alias: ['removesession', 'logout'], desc: 'Remove a session', category: 'general' }, safe(async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only`]));
  const numRaw = (text || '').replace(/[^0-9]/g, '');
  if (!numRaw) return reply(detailsBox('🔗 DISCONNECT', [`📌 Usage: .disconnect 263771234567`, `⚠️ This logs out that number only`]));
  try {
    const f = path.join(__dirname, '..', '..', 'data', 'sessions.json');
    let list = []; try { list = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {}
    list = list.filter(n => String(n) !== numRaw); fs.writeFileSync(f, JSON.stringify(list));
    const c = global.sessionsMap?.get(numRaw); if (c) { try { await c.logout(); } catch {} try { c.ws?.close(); } catch {} global.sessionsMap.delete(numRaw); }
    fs.rmSync(path.join(__dirname, '..', '..', `sessions-${numRaw}`), { recursive: true, force: true });
  } catch {}
  reply(detailsBox('✅ DISCONNECTED', [`📱 Removed: +${numRaw}`, `✅ Main bot still online`]));
}));
cmd({ pattern: 'grouplink', alias: ['supportgroup'], desc: 'Support group', category: 'general' }, safe(async ({ reply }) => reply(detailsBox('👥 SUPPORT GROUP', [`🔗 ${GROUP_LINK}`]))));
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' }, safe(async ({ reply }) => reply(detailsBox('📦 REPO', [`🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork`, `⭐ Fork it!`]))));
cmd({ pattern: 'ai', alias: ['ask'], desc: 'Ask AI', category: 'ai' }, safe(async ({ reply, text }) => {
  if (!text) return reply(detailsBox('🤖 POUNDZ AI', [`⌨️ Usage: .ai What is the capital of Zim?`]));
  const ans = await getAiReply(text);
  if (!ans) return reply(detailsBox('🤖 POUNDZ AI 😭', [`😭 All AI APIs down, try again in 1 min`]));
  return reply(detailsBox('🤖 POUNDZ AI', [`${ans}`]));
}));
cmd({ pattern: 'autobio', desc: 'Autobio on/off', category: 'settings' }, safe(async ({ conn, reply, text, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only`]));
  const v = (text || '').toLowerCase().trim();
  if (v === 'on') { settings.set('autobio', 'on'); if (_bioConn) await initAutobio(_bioConn); else if (conn) await initAutobio(conn); return reply(detailsBox('📝 AUTOBIO ON', [`📝 Bio will update every 60s`])); }
  if (v === 'off') { settings.set('autobio', 'off'); if (_bioTimer) { clearInterval(_bioTimer); _bioTimer = null; } return reply(detailsBox('📝 AUTOBIO OFF', [`📝 Bio will NOT update anymore`])); }
  return reply(detailsBox(`📝 AUTOBIO: ${isOn(settings.get('autobio')) ? 'ON ✅' : 'OFF ❌'}`, [`⌨️ Usage: .autobio on`, `⌨️ Usage: .autobio off`]));
}));
cmd({ pattern: 'autoreact', alias: ['autoreacts', 'react'], desc: 'Autoreact on/off', category: 'settings' }, safe(async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(detailsBox('⛔ OWNER ONLY', [`⛔ Owner only`]));
  const v = (text || '').toLowerCase().trim();
  if (v === 'on' || v === 'off') { settings.set('autoreact', v); return reply(detailsBox(`❤️ AUTOREACT ${v.toUpperCase()}`, [`❤️ Normal messages will ${v === 'on' ? 'get reactions ✅' : 'NOT get reactions ❌'}`])); }
  return reply(detailsBox(`❤️ AUTOREACT: ${isOn(settings.get('autoreact')) ? 'ON ✅' : 'OFF ❌'}`, [`⌨️ Usage: .autoreact on`, `⌨️ Usage: .autoreact off`]));
}));
cmd({ pattern: 'version', alias: ['ver'], desc: 'Bot version', category: 'general' }, safe(async ({ reply }) => { const sha = updater?.currentSha?.(); reply(detailsBox(`📦 ${getBotName()} ${ver()}`, [`📦 Version: ${ver()}`, sha ? `🔖 SHA: ${sha.slice(0, 7)}` : `🔖 SHA: N/A`, `🦋 POUNDZ-MD`])); }));
cmd({ pattern: 'apistatus', alias: ['health'], desc: 'Test APIs', category: 'general' }, safe(async ({ reply }) => {
  const tests = [];
  try { const d = await axios.get('https://apis-keith.vercel.app/ai/gpt?q=hi', { timeout: 10000 }).then(r => r.data); tests.push(`Keith AI: ${d?.result ? '✅ ONLINE' : '❌ DOWN'}`); } catch { tests.push(`Keith AI: ❌ DOWN`); }
  try { await axios.get('https://apis.davidcyril.name.ng/', { timeout: 10000 }); tests.push(`David API: ✅ ONLINE`); } catch { tests.push(`David API: ❌ DOWN`); }
  reply(detailsBox('📡 API STATUS', [...tests, ``, `📡 Primary: KHAN (Keith)`, `📡 Backup: David`]));
}));
module.exports = { handleAntiVV, getAiReply, initAutobio, antiBanRejoin, handleHidden, handleChatbot, onConnected, onDisconnected, onReconnecting, revealVV, buildMenu, getBotNum, getOwnerNum };
