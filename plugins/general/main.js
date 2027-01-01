// plugins/general/main.js - POUNDZ-MD - FIXED - MENU.JPG ONLY - 20 COMMANDS
const fs = require('fs');
const path = require('path');
const { cmd, commands } = require('../../lib/registry');
const config = require('../../config');
const settings = require('../../lib/settings');
const { runtime, num } = require('../../lib/utils');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const axios = require('axios');
function detectHost() { if (process.env.RENDER || process.env.RENDER_SERVICE_NAME) return 'Render'; if (process.env.PTERODACTYL || process.env.SERVER_MEMORY) return 'Panel'; if (process.env.RAILWAY_ENVIRONMENT) return 'Railway'; if (process.env.HEROKU_APP_NAME) return 'Heroku'; if (process.env.KOYEB) return 'Koyeb'; if (process.env.KATABUMP) return 'Katabump'; return 'VPS'; }
const HOST = detectHost();
const FOOT = `\n\n| 🦋 POUNDZ-MD TECH SUPPORT 🦋\n| 📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t`;
const box = (title, lines) => `┌───〔 ${title} 〕───...◦\n${lines.map(l => `| ✦ ${String(l).replace(/^([|┃›✦•\-]\s*)/,'').trim()}`).join('\n')}\n└───...◦${FOOT}`;
const CHANNEL_ID = '0029VbEMhNYDOQITJQow2r2t@newsletter';
const CHANNEL_LINK = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const GROUP_LINK = 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2';
function getMenuImage() {
  try {
    const p = path.join(__dirname, '..', '..', 'assets', 'menu.jpg');
    if (fs.existsSync(p)) return { file: fs.readFileSync(p) };
    console.log('[POUNDZ-MD] ❌ assets/menu.jpg NOT FOUND - Put menu.jpg in assets folder');
  } catch (e) { console.log('[POUNDZ-MD] menu.jpg error:', e.message); }
  return null;
}
const ver = () => { try { return `v${require('../../package.json').version || '1.0.2'}`; } catch { return 'v1.0.2'; } };
const getBotName = () => settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD';
const getOwnerName = () => settings.get('ownerName') || config.OWNER_NAME || 'Dev Poundz';
const getMode = () => settings.get('mode') || config.DEFAULTS?.mode || 'public';
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : getBotNum(conn);
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const channelButton = () => ({ contextInfo: { forwardingScore: 999, isForwarded: true, forwardedNewsletterMessageInfo: { newsletterJid: CHANNEL_ID, serverMessageId: 1, newsletterName: 'POUNDZ-MD TECH SUPPORT', contentType: 1 } } });
const CMD_REACTS = { menu: '🦋', help: '🦋', alive: '✅', vv: '👁️', connect: '🔗', channel: '📢', repo: '📦', version: '📦', latency: '🏓', health: '💚', ai: '🤖', ask: '🤖' };
async function reactToCmd(conn, m, name) { try { if (!m?.key) return; const emoji = CMD_REACTS[(name || '').toLowerCase()] || '🔥'; await conn.sendMessage(m.key.remoteJid, { react: { text: emoji, key: m.key } }).catch(() => {}); } catch {} }
function safe(fn) { return async (ctx) => { await reactToCmd(ctx.conn, ctx.m, ctx.pattern); try { await fn(ctx); } catch (e) { console.log('[POUNDZ-MD] cmd failed:', e.message); try { await ctx.reply(box('❌ FAILED', [`❌ ${e.message}`])); } catch {} } }; }
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }
function unwrap(msg) { if (!msg) return null; if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message); if (msg.viewOnceMessage) return msg.viewOnceMessage.message; if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message; if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message; return msg; }
function isViewOnce(msg) { if (!msg) return false; if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true; if (msg.ephemeralMessage) return isViewOnce(msg.ephemeralMessage.message); return false; }
async function downloadBuffer(conn, msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
async function revealVV(conn, jid, m, fullMsg) { try { let inner = fullMsg; if (inner?.message) inner = inner.message; if (inner?.ephemeralMessage) inner = inner.ephemeralMessage.message; inner = unwrap(inner); if (!inner) return false; const caption = box('👁️ VIEW ONCE REVEALED', [`🦋 POUNDZ-MD revealed view once`, `📱 Bot: +${getBotNum(conn)}`]); if (inner.imageMessage) { const b = await downloadBuffer(conn, inner.imageMessage, 'image'); await conn.sendMessage(jid, { image: b, caption }, { quoted: m }); return true; } if (inner.videoMessage) { const b = await downloadBuffer(conn, inner.videoMessage, 'video'); await conn.sendMessage(jid, { video: b, caption }, { quoted: m }); return true; } if (inner.audioMessage) { const b = await downloadBuffer(conn, inner.audioMessage, 'audio'); await conn.sendMessage(jid, { audio: b, mimetype: 'audio/mpeg' }, { quoted: m }); await conn.sendMessage(jid, { text: caption }, { quoted: m }); return true; } } catch (e) { console.log('[POUNDZ-MD] VV reveal failed:', e.message); } return false; }
async function onConnected(conn) { console.log(`[POUNDZ-MD] CONNECTED - Bot: +${getBotNum(conn)} | Owner: +${getOwnerNum(conn)} | Host: ${HOST}`); initAutobio(conn); return; }
async function handleAntiVV(conn, m) { try { if (!isOn(settings.get('antivv'))) return false; if (!m?.message) return false; if (!isViewOnce(m.message)) return false; const from = m.key.remoteJid; if (!from || from === 'status@broadcast') return false; return !!(await revealVV(conn, from, m, m)); } catch { return false; } }
let _bioTimer = null;
async function initAutobio(conn) { try { if (!isOn(settings.get('autobio'))) return; if (_bioTimer) clearInterval(_bioTimer); const updateBio = async () => { try { const bio = `🦋 POUNDZ-MD Online ✅ | ⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`; await conn.updateProfileStatus(bio); } catch {} }; await updateBio(); _bioTimer = setInterval(updateBio, 60 * 1000); } catch {} }
function buildMenu(catFilter) { const byCat = {}; const list = Array.isArray(commands) ? commands : (typeof commands === 'function' ? commands() : []); for (const c of list) { const cat = (c.category || 'general').toLowerCase(); if (catFilter && cat !== catFilter) continue; if (!byCat[cat]) byCat[cat] = []; byCat[cat].push(c.pattern || c.name); } return byCat; }
function getSpeedLabel(total) { if (total < 300) return 'Ultra fast 🚀'; if (total < 800) return 'Fast ⚡'; if (total < 1500) return 'Normal 🙂'; if (total < 3000) return 'Slow 🐌'; return 'Too slow 🐢'; }
async function getAiReal(q) {
  try { const { data } = await axios.get(`https://api.siputzx.my.id/api/ai/gpt3?prompt=${encodeURIComponent(q)}`, { timeout: 20000 }); if (data?.data) return data.data; } catch {}
  try { const { data } = await axios.get(`https://apis-keith.vercel.app/ai/gpt?q=${encodeURIComponent(q)}`, { timeout: 20000 }); if (data?.result) return data.result; } catch {}
  return null;
}
async function antiBanRejoin(conn, updates) { try { for (const u of updates || []) { if (u.action === 'remove' && u.participants?.includes(conn.user.id)) { console.log('[POUNDZ-MD] Bot removed from group, not rejoining automatically'); } } } catch {} }

cmd({ pattern: 'menu', alias: ['help', 'cmds', 'list', 'commands'], desc: 'Show menu', category: 'general' }, safe(async (ctx) => {
  const botNum = getBotNum(ctx.conn); const byCat = buildMenu(null); const total = Array.isArray(commands) ? commands.length : 0;
  const cats = Object.keys(byCat).length;
  const emojis = { general: '🏠', main: '👑', download: '📥', owner: '🔐', group: '👥', fun: '🎮', tools: '🛠️', ai: '🤖', sticker: '🎨', search: '🔍', settings: '⚙️', anime: '🎌', game: '🎯', music: '🎵' }; const getEmoji = (cat) => emojis[cat] || '✨';
  let text = `┌───〔 POUNDZ-MD 〕───...◦\n| ✦ Ohayo: @${num(ctx.sender)}\n| ✦ Owner: ${getOwnerName()} 👑\n| ✦ Prefix: ${settings.get('prefix') || '.'}\n| ✦ Host: ${HOST}\n| ✦ Version: ${ver()}\n| ✦ Mode: ${getMode()}\n| ✦ Categories: ${cats}\n| ✦ Commands: ${total}\n| ✦ Uptime: ${runtime(process.uptime())}\n| ✦ Time: ${getHarareTime()}\n| ✦ Date: ${getHarareDate()}\n| ✦ Vibe: Sugoi! Fastest in Zim, dattebayo 😤\n└───...◦\n\n`;
  const order = ['general', 'main', 'download', 'group', 'fun', 'tools', 'ai', 'sticker', 'search', 'settings', 'anime', 'game', 'music', 'owner']; const sortedCats = Object.keys(byCat).sort((a, b) => { const ia = order.indexOf(a), ib = order.indexOf(b); if (ia === -1 && ib === -1) return a.localeCompare(b); if (ia === -1) return 1; if (ib === -1) return -1; return ia - ib; });
  for (const cat of sortedCats) { text += `┌───〔 ${getEmoji(cat)} ${cat.toUpperCase()} 〕───...◦\n`; for (const p of byCat[cat]) text += `| ✦ .${p}\n`; text += `└───...◦\n\n`; }
  text += `┌───〔 💡 HOW TO USE 〕───...◦\n| ✦ Type .<command> to use any command\n| ✦ Example: .ping .play faded\n└───...◦` + FOOT;
  const img = getMenuImage();
  if (img?.file) { try { await ctx.conn.sendMessage(ctx.from, { image: img.file, caption: text, mentions: [ctx.sender], ...channelButton() }, { quoted: ctx.m }); return; } catch (e) { console.log('[POUNDZ-MD] menu.jpg send failed:', e.message); } }
  await ctx.conn.sendMessage(ctx.from, { text, mentions: [ctx.sender], ...channelButton() }, { quoted: ctx.m });
}));
for (const [pat, cat] of [['menugroup', 'group'], ['menufun', 'fun'], ['menudownload', 'download'], ['menutools', 'tools'], ['menuai', 'ai'], ['menusettings', 'settings'], ['menuowner', 'owner']]) {
  cmd({ pattern: pat, desc: `Menu ${cat} only`, category: 'general' }, safe(async (ctx) => { const byCat = buildMenu(cat); const list = byCat[cat] || []; ctx.reply(box(`🦋 POUNDZ-MD - ${cat.toUpperCase()} MENU`, [...list.map(p => `.${p}`), ``, `📊 Total in ${cat}: ${list.length}`])); }));
}
cmd({ pattern: 'vv', alias: ['viewonce', 'view', 'reveal'], desc: 'Retrieve view-once media', category: 'owner' }, safe(async (ctx) => {
  if (!ctx.isOwner && !ctx.m?.key?.fromMe) return ctx.reply(box('👁️ VV - OWNER ONLY', [`😎 Owner only - contact owner for help`]));
  const quotedMsg = ctx.m?.message?.extendedTextMessage?.contextInfo?.quotedMessage || null;
  if (!quotedMsg || typeof quotedMsg !== 'object') return ctx.reply(box('👁️ VIEW ONCE FAILED', [`🥺 Reply to a view once photo/video/audio + .vv`]));
  await ctx.reply(box('👁️ REVEALING...', [`⏳ Please wait - revealing view once...`])); const ok = await revealVV(ctx.conn, ctx.from, ctx.m, quotedMsg);
  if (ok) return ctx.reply(box('✅ REVEALED', [`✅ View once revealed - check media above`])); return ctx.reply(box('❌ VV FAILED', [`❌ Could not open it - may be expired`])); 
}));
cmd({ pattern: 'latency', alias: ['lat'], desc: 'Latency check', category: 'general' }, safe(async (ctx) => { const t1 = Date.now(); await ctx.conn.sendMessage(ctx.from, { text: `*🏓 Checking latency...*` }, { quoted: ctx.m }).catch(() => {}); const ms = Date.now() - t1; await ctx.conn.sendMessage(ctx.from, { text: box('🏓 LATENCY', [`⚡ Latency: ${ms}ms`, `📊 Status: ${getSpeedLabel(ms)}`, `⏱ Uptime: ${runtime(process.uptime())}`]) }, { quoted: ctx.m }); }));
cmd({ pattern: 'alive', desc: 'Check bot is online', category: 'general' }, safe(async (ctx) => ctx.reply(box(`✅ ${getBotName()} ${ver()} IS ALIVE`, [`📱 Bot: +${getBotNum(ctx.conn)}`, `👑 Owner: +${getOwnerNum(ctx.conn)}`, `⏱ Uptime: ${runtime(process.uptime())}`, `🕑 Time: ${getHarareTime()}`, `📅 Date: ${getHarareDate()}`]))));
cmd({ pattern: 'connection', alias: ['status'], desc: 'Connection status', category: 'general' }, safe(async (ctx) => ctx.reply(box('✅ CONNECTION STATUS', [`🤖 Bot: ${getBotName()}`, `📱 Bot: +${getBotNum(ctx.conn)}`, `👑 Owner: +${getOwnerNum(ctx.conn)}`, `🖥️ Host: ${HOST}`, `⚙️ Mode: ${getMode()}`, `⏱ Uptime: ${runtime(process.uptime())}`, `📜 Commands: ${Array.isArray(commands) ? commands.length : 0}`, `🤖 Sessions: ${(global.sessionsMap?.size || 1)}`, `✅ Status: Online ✅`]))));
cmd({ pattern: 'connect', alias: ['pair', 'link', 'addbot'], desc: 'Add another bot number', category: 'general' }, safe(async (ctx) => {
  if (!ctx.isOwner) return ctx.reply(box('⛔ OWNER ONLY', [`⛔ Only owner can add a session`]));
  const numRaw = ctx.args.join(' ').replace(/[^0-9]/g, ''); if (!numRaw || numRaw.length < 10) return ctx.reply(box('🔗 CONNECT', [`📌 Usage: .connect 263771234567`, `✅ This ADDS a new number - Main stays online`, `📋 .listsessions - See sessions`, `📋 .paircode <number> - Get code`]));
  try { const f = path.join(__dirname, '..', '..', 'data', 'sessions.json'); let list = []; try { list = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} if (!list.includes(numRaw)) { list.push(numRaw); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(list)); } } catch {}
  await ctx.reply(box('🔗 CONNECT - STARTING', [`📱 New number: +${numRaw}`, `⏳ Generating pairing code... wait 5s then .paircode ${numRaw}`]));
  try { if (global.startSession) await global.startSession(String(numRaw), String(numRaw)); else return ctx.reply(box('❌ CONNECT FAILED', [`❌ Multi-session not enabled in index.js`])); } catch (e) { return ctx.reply(box('❌ CONNECT FAILED', [`❌ ${e.message}`])); }
}));
cmd({ pattern: 'paircode', alias: ['getcode', 'code'], desc: 'Get pairing code', category: 'general' }, safe(async (ctx) => {
  if (!ctx.isOwner) return ctx.reply(box('⛔ OWNER ONLY', [`⛔ Owner only`])); 
  const numRaw = ctx.args.join(' ').replace(/[^0-9]/g, ''); const code = global.pairCodes?.get(numRaw) || global.pairCodes?.get('main'); if (!code) return ctx.reply(box('🔗 PAIR CODE NOT READY', [`❌ No code yet, wait 5s`, `📌 Usage: .paircode 263771234567`])); 
  return ctx.reply(box('🔗 PAIRING CODE', [`📱 Number: +${numRaw || 'main'}`, `🔗 Code: ${code}`, `📱 WhatsApp > Linked devices > Link with phone number`])); 
}));
cmd({ pattern: 'listsessions', alias: ['sessions', 'bots'], desc: 'List all connected bots', category: 'general' }, safe(async (ctx) => { if (!ctx.isOwner) return ctx.reply(box('⛔ OWNER ONLY', [`⛔ Owner only`])); const list = [...(global.sessionsMap?.keys() || ['main'])]; ctx.reply(box('🤖 CONNECTED SESSIONS', [...list.map((s, i) => `${i + 1}. ${s}`), ``, `📊 Total: ${list.length}`])); }));
cmd({ pattern: 'disconnect', alias: ['removesession', 'logout'], desc: 'Remove a session', category: 'general' }, safe(async (ctx) => {
  if (!ctx.isOwner) return ctx.reply(box('⛔ OWNER ONLY', [`⛔ Owner only`])); const numRaw = ctx.args.join(' ').replace(/[^0-9]/g, ''); if (!numRaw) return ctx.reply(box('🔗 DISCONNECT FAILED', [`📌 Usage: .disconnect 263771234567`])); 
  try { const f = path.join(__dirname, '..', '..', 'data', 'sessions.json'); let list = []; try { list = JSON.parse(fs.readFileSync(f, 'utf8')); } catch {} list = list.filter(n => String(n) !== numRaw); fs.writeFileSync(f, JSON.stringify(list)); const c = global.sessionsMap?.get(numRaw); if (c) { try { await c.logout(); } catch {} try { c.ws?.close(); } catch {} global.sessionsMap.delete(numRaw); } fs.rmSync(path.join(__dirname, '..', '..', `sessions-${numRaw}`), { recursive: true, force: true }); } catch {}
  ctx.reply(box('✅ DISCONNECTED', [`📱 Removed: +${numRaw}`, `✅ Main bot still online`])); 
}));
cmd({ pattern: 'grouplink', alias: ['supportgroup'], desc: 'Support group', category: 'general' }, safe(async (ctx) => ctx.reply(box('👥 SUPPORT GROUP', [`🔗 ${GROUP_LINK}`, `👥 Join for help`] ))));
cmd({ pattern: 'channel', alias: ['follow'], desc: 'Channel link', category: 'general' }, safe(async (ctx) => ctx.reply(box('📢 CHANNEL', [`🔗 ${CHANNEL_LINK}`, `📢 Follow for updates`] ))));
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' }, safe(async (ctx) => ctx.reply(box('📦 REPO', [`🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD`, `👑 Owner: Dev Poundz`] ))));
cmd({ pattern: 'version', alias: ['ver'], desc: 'Bot version', category: 'general' }, safe(async (ctx) => ctx.reply(box('📦 VERSION', [`🤖 ${getBotName()} ${ver()}`, `🖥️ Host: ${HOST}`, `⏱ Uptime: ${runtime(process.uptime())}`] ))));
cmd({ pattern: 'ai', alias: ['ask'], desc: 'Ask POUNDZ AI - REAL', category: 'general' }, safe(async (ctx) => { const q = ctx.args.join(' '); if (!q) return ctx.reply(box('🤖 POUNDZ AI', [`❌ .ai What is love?`])); const ans = await getAiReal(q); if (!ans) return ctx.reply(box('🤖 POUNDZ AI', [`❌ AI server busy - try again in 30 sec`])); await ctx.reply(box('🤖 POUNDZ AI', [ans])); }));
cmd({ pattern: 'health', alias: ['apistatus'], desc: 'Bot health', category: 'general' }, safe(async (ctx) => ctx.reply(box('💚 HEALTH', [`✅ Status: Online`, `⏱ Uptime: ${runtime(process.uptime())}`, `📜 Commands: ${Array.isArray(commands) ? commands.length : 0}`, `🖥️ Host: ${HOST}`, `💾 Memory: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`] ))));

console.log('✅ main.js loaded - 20 commands - MENU.JPG ONLY');
module.exports = { handleAntiVV, initAutobio, onConnected, antiBanRejoin };
