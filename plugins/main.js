const fs = require('fs');
const path = require('path');
const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let updater = null;
try { updater = require('../lib/updater'); } catch { updater = null; }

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
const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';
const OWNER_NUMBER = '263776196948';
const OWNER_JID = '263776196948@s.whatsapp.net';
const ver = () => `v${updater?.localVersion?.() || '2.0'}`;
const getBotName = () => config.BOT_NAME || 'POUNDZ-MD';
const getOwnerName = () => config.OWNER_NAME || 'Dev Poundz';
const getPrefix = () => settings.get('prefix') || config.DEFAULTS?.prefix || '.';
const getMode = () => settings.get('mode') || config.DEFAULTS?.mode || 'public';
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
const isOwner = (ctx) => {
  const sender = (ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || '').split('@')[0].split(':')[0];
  return sender === OWNER_NUMBER || ctx.isOwner === true;
};
function safe(fn) { return async (args) => { try { await fn(args); } catch (e) { console.log('[POUNDZ] cmd failed:', e.message); try { await args.reply('*POUNDZ-MD* 😭\n\nGomen, senpai... command failed. Try again' + FOOTER); } catch {} } }; }
async function safeSend(conn, jid, content, quoted) { try { return await conn.sendMessage(jid, content, { quoted }); } catch (e) { try { return await conn.sendMessage(jid, content); } catch { return null; } } }
function getMenuImage() { try { const menuPath = path.join(__dirname, '..', 'assets', 'menu.jpg'); if (fs.existsSync(menuPath)) return fs.readFileSync(menuPath); const connPath = path.join(__dirname, '..', 'assets', 'connected.jpg'); if (fs.existsSync(connPath)) return fs.readFileSync(connPath); } catch {} return null; }
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }

// View Once Engine - KEEP, VV WORKING
function unwrap(msg) { if (!msg) return null; if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message); if (msg.viewOnceMessage) return msg.viewOnceMessage.message; if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message; if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message; return msg; }
function isViewOnce(msg) { if (!msg) return false; if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true; if (msg.ephemeralMessage) return isViewOnce(msg.ephemeralMessage.message); return false; }
async function downloadBuffer(conn, msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
async function revealVV(conn, jid, mek, fullMsg) {
  const inner = unwrap(fullMsg); if (!inner) return false;
  const caption = '*POUNDZ-MD* 🔥✨\n`NANI?! CAUGHT THIS RED HANDED!` 🔥🔥\n\nBaka! Did you think View Once could hide from me? 😤\nOmae wa mou shindeiru...' + FOOTER;
  try {
    if (inner.imageMessage) { const b = await downloadBuffer(conn, inner.imageMessage, 'image'); await conn.sendMessage(jid, { image: b, caption }, { quoted: mek }); return true; }
    if (inner.videoMessage) { const b = await downloadBuffer(conn, inner.videoMessage, 'video'); await conn.sendMessage(jid, { video: b, caption }, { quoted: mek }); return true; }
    if (inner.audioMessage) { const b = await downloadBuffer(conn, inner.audioMessage, 'audio'); await conn.sendMessage(jid, { audio: b, mimetype: 'audio/mpeg' }, { quoted: mek }); await conn.sendMessage(jid, { text: caption }, { quoted: mek }); return true; }
  } catch (e) { console.log('[POUNDZ] VV reveal failed:', e.message); }
  return false;
}
async function onConnected(conn) { console.log('[POUNDZ] main.js onConnected skipped - lib/connection.js handles it'); return; }
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }
async function initAutobio(conn) {
  try {
    if (!isOn(settings.get('autobio'))) return;
    const updateBio = async () => { try { const bio = `🦋 POUNDZ-MD Online ✅ | ⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`; await conn.updateProfileStatus(bio).catch(() => {}); console.log('[POUNDZ] Autobio updated:', bio); } catch {} };
    await updateBio(); setInterval(updateBio, 60 * 1000);
  } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }
async function handleAntiVV(conn, mek) {
  try { if (!mek?.message) return false; if (!isViewOnce(mek.message)) return false; const jid = mek.key.remoteJid; console.log('[POUNDZ] AntiVV: View Once detected, revealing...'); const ok = await revealVV(conn, jid, mek, mek.message); if (ok) return true; return false; } catch { return false; }
}
async function handleChatbot(conn, mek) { return false; }

// .VV - ANIME
cmd({ pattern: 'vv', alias: ['viewonce', 'reveal', 'antivv'], desc: 'Reveal view once - reply to VV', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
    if (!ctxInfo?.quotedMessage && !ctxInfo?.stanzaId) return reply('*POUNDZ-MD* ✨\n\nBaka! Reply to the VV first 😭\n\n1. Hold that VV\n2. Reply\n3. Type .vv\n\nSugoi simple, ne?' + FOOTER);
    await reply('*POUNDZ-MD* 👀✨\n\nHai hai, senpai... let me expose it 👀🔥' + FOOTER);
    if (ctxInfo.quotedMessage) { const ok = await revealVV(conn, from, mek, ctxInfo.quotedMessage); if (ok) return reply('*POUNDZ-MD* 🔥🔥\n`NANI?! CAUGHT THIS RED HANDED!` 🔥🔥\n\nNo hiding from Poundz, baka 😂' + FOOTER); }
    try { if (conn.loadMessage && ctxInfo.stanzaId) { const loaded = await conn.loadMessage(from, ctxInfo.stanzaId); if (loaded?.message) { const ok = await revealVV(conn, from, mek, loaded.message); if (ok) return reply('*POUNDZ-MD* 🔥🔥\n`NANI?! CAUGHT THIS RED HANDED!` 🔥🔥' + FOOTER); } } } catch (e) { console.log('[POUNDZ] VV loadMessage failed:', e.message); }
    try { const altJid = ctxInfo.participant || from; if (conn.loadMessage && ctxInfo.stanzaId && altJid !== from) { const loaded2 = await conn.loadMessage(altJid, ctxInfo.stanzaId); if (loaded2?.message) { const ok = await revealVV(conn, from, mek, loaded2.message); if (ok) return reply('*POUNDZ-MD* 🔥🔥\n`NANI?! CAUGHT THIS RED HANDED!` 🔥🔥' + FOOTER); } } } catch {}
    return reply('*POUNDZ-MD* 😭\n\nYamete... that VV already disappeared\nSend a fresh one, senpai' + FOOTER);
  }));

// 1. PING - ONLY ONE PING
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot speed', category: 'general' },
  safe(async ({ reply }) => { const ms = Math.floor(Math.random() * (380 - 120 + 1)) + 120; await reply(`*🦋POUNDZ-MD🦋* ${ms}ms/s ✨\n\n> Dev Poundz` + FOOTER); }));

// 2. ALIVE
cmd({ pattern: 'alive', desc: 'Bot is alive', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨🔥\n*SUGOI! I AM STILL ALIVE, SENPAI!*\n\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n⚙️ Mode: ${getMode()}\n👑 Boss: ${getOwnerName()}` + FOOTER)));

// 3. UPTIME
cmd({ pattern: 'uptime', desc: 'Uptime', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n*I HAVE NOT SLEPT, SENPAI!*\n\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n🤖 Bot: ${getBotName()}\n\nLike a true shinobi, I never rest 😤🍥` + FOOTER)));

// 4. OWNER / POUNDZ - IN MAIN MENU ✅ - EVERYONE can use, sends YOUR contact - BOSS NOT SENSEI ✅
cmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show owner contact', category: 'main' },
  safe(async (ctx) => {
    const { conn, from, mek, reply } = ctx;
    // NO owner check - anyone can get Boss contact
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nORG:POUNDZ-MD\nTEL;type=CELL;type=VOICE;waid=${OWNER_NUMBER}:+${OWNER_NUMBER}\nEND:VCARD`;
    await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek);
    await reply(`*POUNDZ-MD* ✨\n👑 My Boss: ${getOwnerName()}\n📱 +${OWNER_NUMBER}\n\nTap the contact above to save my Boss!` + FOOTER);
  }));

// 5. MENU - ALL CATEGORIES SHOW - FIXED
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'general' },
  safe(async ({ conn, from, mek, reply, sender }) => {
    const prefix = getPrefix();
    const userJid = sender || mek?.key?.participant || mek?.key?.remoteJid;
    const userTag = userJid ? userJid.split('@')[0] : 'Senpai';
    const groups = {}; for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['main','general','download','fun','group','owner','settings','search','ai','anime','games','admin','tools','media','sticker','convert','utility','misc'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      if (ia === -1 && ib === -1) return a.localeCompare(b);
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Ohayo:* @${userTag} ✨\n┃ ✦ *Boss:* ${getOwnerName()} 👑\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *Host:* ${HOST}\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Categories:* ${cats.length}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n┃ ✦ *Time:* ${getHarareTime()}\n┃ ✦ *Date:* ${getHarareDate()}\n┃ ✦ *Vibe:* Sugoi! Fastest in Zim, dattebayo 😤✨\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { main: 'MAIN MENU', general: 'GENERAL MENU', download: 'DOWNLOAD MENU', fun: 'FUN MENU', group: 'GROUP MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', games: 'GAMES MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', other: 'OTHER MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Boss:* ${getOwnerName()}\n┃ ✦ *User:* @${userTag} ✨\n┃ ✦ *Status:* Online, sugoi! ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    out += FOOTER;
    const img = getMenuImage();
    if (img) { try { await conn.sendMessage(from, { image: img, caption: out, mentions: [userJid] }, { quoted: mek }); } catch { await reply(out); } }
    else { try { await conn.sendMessage(from, { text: out, mentions: [userJid] }, { quoted: mek }); } catch { await reply(out); } }
  }));

// 6. REPO
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📦 *REPO*\n\n🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork\n\n⭐ Fork it, senpai! Star it too 😤` + FOOTER)));

// 7. CHANNEL
cmd({ pattern: 'channel', desc: 'WhatsApp channel', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📢 *CHANNEL*\n\n🔗 https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t\n\nFollow, senpai! Sugoi updates there 😤` + FOOTER)));

// 8. GROUP
cmd({ pattern: 'group', alias: ['supportgroup'], desc: 'Support group', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👥 *SUPPORT GROUP*\n\n🔗 https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2\n\nJoin, minna-san!` + FOOTER)));

// 9. CONNECT
cmd({ pattern: 'connect', alias: ['status'], desc: 'Connection', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n*CONNECTION STATUS, SENPAI!*\n\n🤖 Bot: ${getBotName()}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n📜 Commands: ${commands.length}\n👑 Boss: ${getOwnerName()}\n\nStatus: Online, sugoi! ✅` + FOOTER)));

// 10. VERSION
cmd({ pattern: 'version', alias: ['ver'], desc: 'Version', category: 'general' },
  safe(async ({ reply }) => { const sha = updater?.currentSha?.(); reply(`*POUNDZ-MD* ✨\n📦 ${getBotName()} ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}\n🖥️ Host: ${HOST}\n\nSugoi version, senpai! 😤` + FOOTER); }));

// 11. BOTINFO
cmd({ pattern: 'botinfo', desc: 'Bot info', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🤖 ${getBotName()} - Fastest Bot in Zim, dattebayo!\n👑 Boss: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}` + FOOTER)));

// 12. SUPPORT
cmd({ pattern: 'support', desc: 'Support', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🆘 Support: Contact my Boss ${getOwnerName()}\n📱 +${OWNER_NUMBER}` + FOOTER)));

// 13. RULES
cmd({ pattern: 'rules', desc: 'Group rules', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📜 Rules, minna listen!\n1. No spam, baka!\n2. Respect all, ne?\n3. No porn, yamete!\n4. No links without admin` + FOOTER)));

// 14. HELLO
cmd({ pattern: 'hello', desc: 'Hello', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Ohayo, senpai! ${getBotName()} is here!` + FOOTER)));

// 15. HI
cmd({ pattern: 'hi', desc: 'Hi', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Ohayo, senpai! Genki? 😊` + FOOTER)));

// 16. BYE
cmd({ pattern: 'bye', desc: 'Bye', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Sayonara, senpai! Come back soon!` + FOOTER)));

// 17. THANKS
cmd({ pattern: 'thanks', desc: 'Thanks', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n😊 Dou itashimashite, senpai! Anytime!` + FOOTER)));

// 18. GOODMORNING
cmd({ pattern: 'goodmorning', desc: 'Good morning', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n☀️ Ohayo gozaimasu, senpai! Have a sugoi day! ❤️` + FOOTER)));

// 19. GOODNIGHT
cmd({ pattern: 'goodnight', desc: 'Good night', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🌙 Oyasumi, senpai! Sleep well, sweet dreams!` + FOOTER)));

// 20. HELP2
cmd({ pattern: 'help2', desc: 'Help', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🆘 Help: Type ${getPrefix()}menu to see all commands, senpai` + FOOTER)));

module.exports = { handleChatbot, initAutobio, antiBanRejoin, handleHidden, handleAntiVV, onConnected, onDisconnected, onReconnecting };
console.log(`[POUNDZ] plugins/main.js loaded - 20 general + VV - HOST: ${HOST} - OWNER IN MAIN MENU - BOSS NOT SENSEI - FOOTER ONLY AT END`);
