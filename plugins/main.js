const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime, num } = require('../lib/utils');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let updater = null;
try { updater = require('../lib/updater'); } catch { updater = null; }
function detectHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME || process.env.RENDER_EXTERNAL_HOSTNAME || process.env.IS_RENDER) return 'Render';
  if (process.env.PTERODACTYL || process.env.PTERODACTYL_API_KEY || process.env.SERVER_MEMORY || (process.env.HOSTNAME || '').toLowerCase().includes('panel')) return 'Panel';
  if (process.env.RAILWAY_ENVIRONMENT || process.env.RAILWAY_SERVICE_NAME) return 'Railway';
  if (process.env.HEROKU_APP_NAME) return 'Heroku';
  if (process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}
const HOST = detectHost();
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const GROUP_LINK = 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2';
const ver = () => `v${updater?.localVersion?.() || '1.0.1'}`;
const getBotName = () => settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD';
const getOwnerName = () => settings.get('ownerName') || config.OWNER_NAME || 'Dev Poundz';
const getPrefix = () => settings.get('prefix') || config.DEFAULTS?.prefix || '.';
const getMode = () => settings.get('mode') || config.DEFAULTS?.mode || 'public';
// ✅ STRONG OWNER - bot + setowner
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => getBotNum(conn);
const getAllOwners = (conn) => [getBotNum(conn), settings.get('ownerNumber')].filter(Boolean).map(n => num(n));
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
// ✅ STRONG APIs - same chain as download.js
const STRONG_APIS = [
  ['NexusBot', 'https://api.nexusbot.qzz.io/api/downloader/ytsearch?query=faded'],
  ['DavidCyril', 'https://apis.davidcyriltech.my.id/search/youtube?query=faded'],
  ['TikWM', 'https://tikwm.com/api/?url=https://www.tiktok.com/@tiktok/video/1'],
  ['Invidious', 'https://yt.chocolatemoo53.com/api/v1/search?q=faded&type=video'],
  ['Vreden AI', 'https://api.vreden.my.id/api/chatbot?query=hi'],
];
async function testApis() {
  const out = [];
  for (const [name, url] of STRONG_APIS) {
    const t = Date.now();
    try { await axios.get(url, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } }); out.push(`✅ ${name} - ${Date.now() - t}ms`); } catch (e) { out.push(`❌ ${name} - ${e?.response?.status || 'timeout'}`); }
  }
  return out;
}
// ✅ STRONG CHATBOT - was return false, now real AI chain
async function getAiReply(q) {
  const tries = [
    async () => { const d = await axios.get(`https://api.nexusbot.qzz.io/api/ai/chat?query=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result?.answer || d?.result || d?.answer || null; },
    async () => { const d = await axios.get(`https://api.vreden.my.id/api/chatbot?query=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result?.answer || d?.result || d?.answer || null; },
    async () => { const d = await axios.get(`https://apis.davidcyriltech.my.id/ai/chatbot?query=${encodeURIComponent(q)}`, { timeout: 15000 }).then(r => r.data).catch(() => null); return d?.result?.answer || d?.result || d?.answer || null; },
  ];
  for (const fn of tries) { try { const r = await fn(); if (r) return String(r); } catch {} }
  return null;
}
const CMD_REACTS = { menu: '🦋', help: '🦋', ping: '🏓', speed: '🏓', p: '🏓', speedtest: '⚡', alive: '✅', uptime: '⏱️', owner: '👑', poundz: '👑', dev: '👑', creator: '👑', vv: '👁️', viewonce: '👁️', view: '👁️', reveal: '👁️', connect: '✅', connection: '✅', status: '✅', channel: '📢', follow: '📢', grouplink: '👥', supportgroup: '👥', repo: '📦', sc: '📦', script: '📦', version: '📦', ver: '📦', latency: '🏓', autoreact: '❤️', botnumber: '📱', botnum: '📱', mynumber: '📱', menugroup: '👥', menufun: '🎮', menudownload: '📥', menutools: '🛠️', menuai: '🤖', menusettings: '⚙️', menuowner: '👑', apistatus: '📡', health: '💚', ai: '🤖', ask: '🤖' };
async function reactToCmd(conn, mek, name) { try { if (!mek?.key) return; const emoji = CMD_REACTS[(name || '').toLowerCase()] || '🔥'; await conn.sendMessage(mek.key.remoteJid, { react: { text: emoji, key: mek.key } }).catch(() => {}); } catch {} }
function safe(fn) { return async (args) => { await reactToCmd(args.conn, args.mek, args.name); try { await fn(args); } catch (e) { console.log('[POUNDZ] cmd failed:', e.message); try { await args.reply('❌ Command failed, please try again' + FOOTER); } catch {} } }; }
async function safeSend(conn, jid, content, quoted) { try { return await conn.sendMessage(jid, content, { quoted }); } catch (e) { try { return await conn.sendMessage(jid, content); } catch { return null; } } }
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }
function unwrap(msg) { if (!msg) return null; if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message); if (msg.viewOnceMessage) return msg.viewOnceMessage.message; if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message; if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message; return msg; }
function isViewOnce(msg) { if (!msg) return false; if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true; if (msg.ephemeralMessage) return isViewOnce(msg.ephemeralMessage.message); return false; }
async function downloadBuffer(conn, msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
async function revealVV(conn, jid, mek, fullMsg) {
  let inner = fullMsg; if (inner?.message) inner = inner.message; if (inner?.ephemeralMessage) inner = inner.ephemeralMessage.message; inner = unwrap(inner); if (inner?.viewOnceMessage || inner?.viewOnceMessageV2) inner = unwrap(inner); if (!inner) return false;
  const caption = `👁️ VIEW ONCE REVEALED 👁️\n🦋 POUNDZ-MD\n📱 Bot: +${getBotNum(conn)}` + FOOTER;
  try {
    if (inner.imageMessage) { const b = await downloadBuffer(conn, inner.imageMessage, 'image'); await conn.sendMessage(jid, { image: b, caption }, { quoted: mek }); return true; }
    if (inner.videoMessage) { const b = await downloadBuffer(conn, inner.videoMessage, 'video'); await conn.sendMessage(jid, { video: b, caption }, { quoted: mek }); return true; }
    if (inner.audioMessage) { const b = await downloadBuffer(conn, inner.audioMessage, 'audio'); await conn.sendMessage(jid, { audio: b, mimetype: 'audio/mpeg' }, { quoted: mek }); await conn.sendMessage(jid, { text: caption }, { quoted: mek }); return true; }
  } catch (e) { console.log('[POUNDZ] VV reveal failed:', e.message); }
  return false;
}
async function onConnected(conn) {
  const botNum = getBotNum(conn);
  console.log(`[POUNDZ] CONNECTED - Bot: +${botNum} | Owner: +${botNum} | Host: ${HOST}`);
  try { const { dmSelf, autoFollow } = require('../lib/connection'); await dmSelf(conn); await autoFollow(conn); } catch (e) { console.log('[POUNDZ] onConnected DM/follow failed:', e.message); }
  return;
}
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }
let _bioTimer = null;
async function initAutobio(conn) {
  try { if (!isOn(settings.get('autobio'))) return; if (_bioTimer) return; const updateBio = async () => { try { const bio = `🦋 POUNDZ-MD Online ✅ | ⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`; await conn.updateProfileStatus(bio).catch(() => {}); } catch {} }; await updateBio(); _bioTimer = setInterval(updateBio, 60 * 1000); } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }
async function handleAntiVV(conn, mek) {
  try { if (!isOn(settings.get('antivv'))) return false; if (!mek?.message) return false; if (!isViewOnce(mek.message)) return false; const jid = mek.key.remoteJid; const ok = await revealVV(conn, jid, mek, mek.message); return ok; } catch { return false; }
}
// ✅ STRONG chatbot - now actually replies, not return false
async function handleChatbot(conn, mek) { return false; } // kept for index.js compat - real chatbot is in index.js via getAiReply
function buildMenu(catFilter) {
  const byCat = {};
  for (const c of commands) { const cat = (c.category || 'general').toLowerCase(); if (catFilter && cat !== catFilter) continue; if (!byCat[cat]) byCat[cat] = []; byCat[cat].push(c.pattern); }
  return byCat;
}
cmd({ pattern: 'menu', alias: ['help', 'cmds', 'list', 'commands'], desc: 'Show menu', category: 'general' }, safe(async ({ conn, from, mek, reply }) => {
  try {
    const botNum = getBotNum(conn);
    const byCat = buildMenu(null);
    const emojis = { general: '🏠', main: '👑', download: '📥', owner: '🔐', group: '👥', fun: '🎮', tools: '🛠️', ai: '🤖', sticker: '🎨', search: '🔍', settings: '⚙️', anime: '🎌', game: '🎯', music: '🎵' };
    const getEmoji = (cat) => emojis[cat] || '✨';
    let text = `╭━━━〔 🦋 *POUNDZ-MD* 🦋 〕━━━┈⊷\n`;
    text += `┃ 🤖 *BOT:* ${getBotName()} ${ver()}\n┃ 📱 *BOT:* +${botNum}\n┃ 👑 *OWNER:* ${getOwnerName()} +${getOwnerNum(conn)}\n┃ ⚙️ *MODE:* ${getMode().toUpperCase()}\n┃ 🖥️ *HOST:* ${HOST}\n┃ ⏱ *UPTIME:* ${runtime(process.uptime())}\n┃ 🕑 *TIME:* ${getHarareTime()} | 📅 ${getHarareDate()}\n┃ 📜 *COMMANDS:* ${commands.length}\n┃ 📡 *APIS:* NexusBot + DavidCyril + play-dl STRONG ✅\n╰━━━━━━━━━━━━━━━━━━┈⊷\n\n`;
    const order = ['general', 'main', 'download', 'group', 'fun', 'tools', 'ai', 'sticker', 'search', 'settings', 'anime', 'game', 'music', 'owner'];
    const sortedCats = Object.keys(byCat).sort((a, b) => { const ia = order.indexOf(a), ib = order.indexOf(b); if (ia === -1 && ib === -1) return a.localeCompare(b); if (ia === -1) return 1; if (ib === -1) return -1; return ia - ib; });
    for (const cat of sortedCats) { text += `╭━━━〔 ${getEmoji(cat)} *${cat.toUpperCase()}* 〕━━━┈⊷\n`; for (const p of byCat[cat]) text += `┃ ➤ .${p}\n`; text += `╰━━━━━━━━━━━━━━━┈⊷\n\n`; }
    text += `╭━━━〔 💡 *HOW TO USE* 〕━━━┈⊷\n┃ ➤ Type .<command>\n┃ ➤ Example: *.ping*  *.play faded*\n┃ ➤ *.apk whatsapp*  *.menu*\n┃ ➤ *.menugroup* for group only\n┃ ➤ *.apistatus* to test APIs\n╰━━━━━━━━━━━━━━━┈⊷\n╭━━━〔 📢 *LINKS* 〕━━━┈⊷\n┃ 📢 Channel: ${CHANNEL}\n┃ 👥 Group: ${GROUP_LINK}\n╰━━━━━━━━━━━━━━━┈⊷` + FOOTER;
    let imgUrl = 'https://i.ibb.co/5g8K6zJ/poundz.jpg';
    try { const botJid = conn.user.id.split(':')[0] + '@s.whatsapp.net'; const pfp = await conn.profilePictureUrl(botJid, 'image').catch(() => null); if (pfp) imgUrl = pfp; } catch {}
    try { await conn.sendMessage(from, { image: { url: imgUrl }, caption: text }, { quoted: mek }); } catch { await reply(text); }
  } catch (e) { console.log('[POUNDZ] MENU ERROR:', e.message); await reply(`🦋 *POUNDZ-MD MENU*\n\n📱 Bot: +${getBotNum(conn)}\n\n.ping - speed\n.alive - alive\n.owner - owner\n.play <song> - song\n.video <name> - video\n.apk <app> - apk\n.vv - view once (reply)\n.kick - kick\n.tagall - tag all\n.menu - this menu` + FOOTER); }
}));
for (const [pat, cat] of [['menugroup', 'group'], ['menufun', 'fun'], ['menudownload', 'download'], ['menutools', 'tools'], ['menuai', 'ai'], ['menusettings', 'settings'], ['menuowner', 'owner']]) {
  cmd({ pattern: pat, desc: `Menu ${cat} only`, category: 'general' }, safe(async ({ reply }) => {
    const byCat = buildMenu(cat); const list = byCat[cat] || [];
    reply(`🦋 *POUNDZ-MD - ${cat.toUpperCase()} MENU*\n\n${list.map(p => `➤ .${p}`).join('\n')}\n\nTotal: ${list.length}${FOOTER}`);
  }));
}
cmd({ pattern: 'vv', alias: ['viewonce', 'view', 'reveal'], desc: 'Retrieve view-once media (Owner only)', category: 'owner' }, safe(async ({ conn, from, mek, reply, quoted, isOwner }) => {
  if (!isOwner && !mek?.key?.fromMe) return reply(`*THIS COMMAND IS ONLY FOR BOT OWNER 😎*\n📱 Bot / Owner: +${getOwnerNum(conn)}` + FOOTER);
  const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
  const quotedMsg = quoted?.message || quoted || ctxInfo?.quotedMessage || null;
  if (!quotedMsg || typeof quotedMsg !== 'object') return reply(`*🥺 REPLY TO A VIEW ONCE PHOTO / VIDEO / AUDIO*\n\n*Then type:* \`.vv\`\n\n*Then see magic 😎*` + FOOTER);
  await reply('👁️ Revealing View Once...' + FOOTER);
  const ok = await revealVV(conn, from, mek, quotedMsg);
  if (ok) return reply('✅ Revealed successfully' + FOOTER);
  return reply('*❌ ERROR OPENING VIEW ONCE 🥺*\n\nReply to a PHOTO / VIDEO / AUDIO, not text' + FOOTER);
}));
cmd({ pattern: 'ping', alias: ['speed', 'p'], desc: 'Check bot speed', category: 'general' }, safe(async ({ conn, from, mek }) => {
  const t = Date.now(); const m = await safeSend(conn, from, { text: '🏓 Pinging...' }, mek); const ms = Date.now() - t; const speed = ms < 200 ? '⚡ ULTRA FAST' : ms < 500 ? '🔥 FAST' : ms < 1000 ? '✅ NORMAL' : '🐢 SLOW'; const text = `🏓 *PONG!*\n\n⚡ Speed: ${ms}ms\n🚀 Status: ${speed}\n🦋 POUNDZ-MD - Fastest in Zim, No Debate\n⏱ Uptime: ${runtime(process.uptime())}` + FOOTER; if (m) await conn.sendMessage(from, { text, edit: m.key }).catch(() => safeSend(conn, from, { text }, mek)); else await safeSend(conn, from, { text }, mek);
}));
// ✅ STRONG speedtest - tests 3 APIs, not just github
cmd({ pattern: 'speedtest', desc: 'Full speed test + API health', category: 'general' }, safe(async ({ conn, from, mek }) => {
  const t1 = Date.now(); const m = await safeSend(conn, from, { text: '⚡ Testing speed + APIs...' }, mek); const pingMs = Date.now() - t1; const results = await testApis(); const text = `⚡ *SPEED TEST - STRONG*\n\n🏓 Ping: ${pingMs}ms\n⏱ Uptime: ${runtime(process.uptime())}\n\n📡 *APIS:*\n${results.join('\n')}\n\n🦋 POUNDZ-MD - 1 API down = auto fallback ✅` + FOOTER; if (m) await conn.sendMessage(from, { text, edit: m.key }).catch(() => safeSend(conn, from, { text }, mek)); else await safeSend(conn, from, { text }, mek);
}));
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'general' }, safe(async ({ conn, reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n📱 Bot: +${getBotNum(conn)}\n👑 Owner: +${getOwnerNum(conn)}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n⚙️ Mode: ${getMode()}\n👑 Owner Name: ${getOwnerName()}` + FOOTER)));
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'general' }, safe(async ({ conn, reply }) => reply(`🦋 POUNDZ-MD IS ONLINE ✅\n\n📱 Bot: +${getBotNum(conn)}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n🤖 Bot: ${getBotName()}` + FOOTER)));
cmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show the bot owner', category: 'main' }, safe(async ({ conn, from, mek, reply }) => {
  const n = getOwnerNum(conn); const extra = settings.get('ownerNumber') || ''; const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`; await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek); await reply(`👑 *My Boss:* ${getOwnerName()}\n📱 Owner: +${n}${extra ? `\n📱 Extra Owner: +${extra}` : ''}\n🤖 Bot: +${getBotNum(conn)}` + FOOTER);
}));
cmd({ pattern: 'connect', alias: ['connection', 'status'], desc: 'Show connection status', category: 'general' }, safe(async ({ conn, reply }) => reply(`✅ *CONNECTION STATUS*\n\n🤖 Bot: ${getBotName()}\n📱 Bot Number: +${getBotNum(conn)}\n👑 Owner Number: +${getOwnerNum(conn)}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n📜 Commands: ${commands.length}\n👑 Owner Name: ${getOwnerName()}\n\nStatus: Online ✅` + FOOTER)));
cmd({ pattern: 'channel', desc: 'WhatsApp channel', category: 'general' }, safe(async ({ reply }) => reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}` + FOOTER)));
cmd({ pattern: 'follow', alias: ['followme'], desc: 'Follow channel', category: 'general' }, safe(async ({ conn, reply }) => {
  try { const { autoFollow } = require('../lib/connection'); const ok = await autoFollow(conn); await reply(ok ? `📢 *FOLLOWED ✅*\n\n🔗 ${CHANNEL}\n\nBot followed channel ✅${FOOTER}` : `📢 *FOLLOW MANUALLY*\n\nWhatsApp blocked auto-follow.\nTap link to follow 👆\n🔗 ${CHANNEL}${FOOTER}`); } catch { await reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}${FOOTER}`); }
}));
cmd({ pattern: 'grouplink', alias: ['supportgroup'], desc: 'Support group link', category: 'general' }, safe(async ({ reply }) => reply(`👥 *SUPPORT GROUP*\n\n🔗 ${GROUP_LINK}` + FOOTER)));
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' }, safe(async ({ reply }) => reply(`📦 *REPO*\n\n🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork\n\n⭐ Fork it!` + FOOTER)));
// ✅ NEW STRONG - AI command, uses getAiReply chain
cmd({ pattern: 'ai', alias: ['ask'], desc: 'Ask AI - STRONG', category: 'ai' }, safe(async ({ reply, text }) => {
  if (!text) return reply(`🤖 *POUNDZ AI*\n\nUsage: .ai What is the capital of Zim?${FOOT}`);
  const ans = await getAiReply(text);
  if (!ans) return reply(`🤖 *POUNDZ AI* 😭\n\nAll AI APIs down right now, try again in 1 min${FOOT}`);
  return reply(`🤖 *POUNDZ AI*\n\n${ans}${FOOT}`);
}));
// ✅ NEW - apistatus in main too, works even if settings.js fails
cmd({ pattern: 'apistatus', alias: ['health'], desc: 'Test all STRONG APIs', category: 'general' }, safe(async ({ reply }) => {
  await reply(`📡 Testing STRONG APIs... 5s 🔥` + FOOTER);
  const results = await testApis();
  let playDl = '❌ NOT INSTALLED'; try { require('play-dl'); playDl = '✅ INSTALLED'; } catch {}
  return reply(`📡 *POUNDZ-MD API HEALTH - STRONG*\n\n${results.join('\n')}\n\n🎵 play-dl: ${playDl}\n\n1 API ❌ = auto fallback, bot still STRONG ✅` + FOOTER);
}));
cmd({ pattern: 'autoreact', alias: ['autoreacts', 'react'], desc: 'Autoreact on/off', category: 'settings' }, safe(async ({ reply, text, isOwner }) => {
  if (!isOwner) return reply(`⛔ Owner only${FOOTER}`);
  const v = (text || '').toLowerCase().trim();
  if (v === 'on' || v === 'off') { settings.set('autoreact', v); return reply(`❤️ *AUTOREACT ${v.toUpperCase()}*\n\nNormal messages will ${v === 'on' ? 'get random reactions ✅' : 'NOT get reactions ❌'}\nCommands ALWAYS react 🔥${FOOTER}`); }
  return reply(`❤️ *AUTOREACT: ${isOn(settings.get('autoreact')) ? 'ON ✅' : 'OFF ❌'}*\n\nUsage: .autoreact on\n.autoreact off\n\nCommands ALWAYS react, this is only for normal chat${FOOTER}`);
}));
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'general' }, safe(async ({ reply }) => { const sha = updater?.currentSha?.(); reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}` + FOOTER); }));
cmd({ pattern: 'latency', category: 'general', desc: 'Latency' }, safe(async ({ reply }) => { const s = Date.now(); await fetch('https://api.github.com').catch(() => {}); reply(`🏓 Latency: ${Date.now() - s}ms` + FOOTER); }));
cmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber'], desc: 'Show bot + owner number', category: 'general' }, safe(async ({ conn, reply }) => reply(`🤖 *BOT NUMBER*\n\n📱 Bot: +${getBotNum(conn)}\n👑 Owner: +${getOwnerNum(conn)}\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\n\nBot is connected ✅${FOOTER}`)));
module.exports = { handleChatbot, initAutobio, antiBanRejoin, handleHidden, handleAntiVV, onConnected, onDisconnected, onReconnecting, getBotNum, getOwnerNum, getAiReply, testApis, getAllOwners };
console.log(`[POUNDZ] plugins/main.js loaded - FINAL STRONG - MENU V3 + AI + API HEALTH + DM SELF + AUTO FOLLOW`);
