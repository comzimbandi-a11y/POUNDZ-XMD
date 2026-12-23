const fs = require('fs');
const path = require('path');
const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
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
function safe(fn) { return async (args) => { try { await fn(args); } catch (e) { console.log('[POUNDZ] cmd failed:', e.message); try { await args.reply('*POUNDZ-MD* 😭\n\nGomen, senpai... command failed. Try again' + FOOTER); } catch {} } }; }
async function safeSend(conn, jid, content, quoted) { try { return await conn.sendMessage(jid, content, { quoted }); } catch (e) { try { return await conn.sendMessage(jid, content); } catch { return null; } } }
function getMenuImage() { try { const menuPath = path.join(__dirname, '..', 'assets', 'menu.jpg'); if (fs.existsSync(menuPath)) return fs.readFileSync(menuPath); const connPath = path.join(__dirname, '..', 'assets', 'connected.jpg'); if (fs.existsSync(connPath)) return fs.readFileSync(connPath); } catch {} return null; }
function getHarareTime() { return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' }); }
function getHarareDate() { return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' }); }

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
async function handleAntiVV(conn, mek) { return false; } // VV OUTSIDE in vv.js ✅
async function handleChatbot(conn, mek) { return false; }

// REMOVED FROM main.js - OUTSIDE NOW:
// .vv -> vv.js, .fb -> fb.js, .apk -> apk.js, .song/.video -> song.js/video.js, .antilink -> antilink.js, .group -> group.js

// 1. PING - REAL SPEED, NOT RANDOM ✅ - INSIDE
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot speed', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const start = Date.now();
    await conn.sendMessage(from, { text: `*POUNDZ-MD* ✨\n\n🏓 Pinging...` }, { quoted: mek });
    const ms = Date.now() - start;
    await reply(`*🦋POUNDZ-MD🦋* ${ms}ms ✨\n\n> Dev Poundz` + FOOTER);
  }));

// 2. ALIVE - INSIDE
cmd({ pattern: 'alive', desc: 'Bot is alive', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨🔥\n*SUGOI! I AM STILL ALIVE, SENPAI!*\n\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n⚙️ Mode: ${getMode()}\n👑 Boss: ${getOwnerName()}` + FOOTER)));

// 3. UPTIME - INSIDE
cmd({ pattern: 'uptime', desc: 'Uptime', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n*I HAVE NOT SLEPT, SENPAI!*\n\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n🤖 Bot: ${getBotName()}\n\nLike a true shinobi, I never rest 😤🍥` + FOOTER)));

// 4. OWNER - INSIDE - MAIN MENU ✅
cmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show owner contact', category: 'main' },
  safe(async (ctx) => {
    const { conn, from, mek, reply } = ctx;
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nORG:POUNDZ-MD\nTEL;type=CELL;type=VOICE;waid=${OWNER_NUMBER}:+${OWNER_NUMBER}\nEND:VCARD`;
    await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek);
    await reply(`*POUNDZ-MD* ✨\n👑 My Boss: ${getOwnerName()}\n📱 +${OWNER_NUMBER}\n\nTap the contact above to save my Boss!` + FOOTER);
  }));

// 5. MENU - INSIDE ✅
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

// 6. REPO - INSIDE
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📦 *REPO*\n\n🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork\n\n⭐ Fork it, senpai! Star it too 😤` + FOOTER)));

// 7. CHANNEL - INSIDE
cmd({ pattern: 'channel', desc: 'WhatsApp channel', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📢 *CHANNEL*\n\n🔗 https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t\n\nFollow, senpai! Sugoi updates there 😤` + FOOTER)));

// 8. CONNECT - INSIDE
cmd({ pattern: 'connect', alias: ['status'], desc: 'Connection', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n*CONNECTION STATUS, SENPAI!*\n\n🤖 Bot: ${getBotName()}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n📜 Commands: ${commands.length}\n👑 Boss: ${getOwnerName()}\n\nStatus: Online, sugoi! ✅` + FOOTER)));

// 9. VERSION - INSIDE
cmd({ pattern: 'version', alias: ['ver'], desc: 'Version', category: 'general' },
  safe(async ({ reply }) => { const sha = updater?.currentSha?.(); reply(`*POUNDZ-MD* ✨\n📦 ${getBotName()} ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}\n🖥️ Host: ${HOST}\n\nSugoi version, senpai! 😤` + FOOTER); }));

// 10. BOTINFO - INSIDE
cmd({ pattern: 'botinfo', desc: 'Bot info', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🤖 ${getBotName()} - Fastest Bot in Zim, dattebayo!\n👑 Boss: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}` + FOOTER)));

// 11. SUPPORT - INSIDE
cmd({ pattern: 'support', desc: 'Support', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🆘 Support: Contact my Boss ${getOwnerName()}\n📱 +${OWNER_NUMBER}` + FOOTER)));

// 12. RULES - INSIDE
cmd({ pattern: 'rules', desc: 'Group rules', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n📜 Rules, minna listen!\n1. No spam, baka!\n2. Respect all, ne?\n3. No porn, yamete!\n4. No links without admin` + FOOTER)));

// 13. HELLO - INSIDE
cmd({ pattern: 'hello', desc: 'Hello', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Ohayo, senpai! ${getBotName()} is here!` + FOOTER)));

// 14. HI - INSIDE
cmd({ pattern: 'hi', desc: 'Hi', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Ohayo, senpai! Genki? 😊` + FOOTER)));

// 15. BYE - INSIDE
cmd({ pattern: 'bye', desc: 'Bye', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n👋 Sayonara, senpai! Come back soon!` + FOOTER)));

// 16. THANKS - INSIDE
cmd({ pattern: 'thanks', desc: 'Thanks', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n😊 Dou itashimashite, senpai! Anytime!` + FOOTER)));

// 17. GOODMORNING - INSIDE
cmd({ pattern: 'goodmorning', desc: 'Good morning', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n☀️ Ohayo gozaimasu, senpai! Have a sugoi day! ❤️` + FOOTER));

// 18. GOODNIGHT - INSIDE
cmd({ pattern: 'goodnight', desc: 'Good night', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🌙 Oyasumi, senpai! Sleep well, sweet dreams!` + FOOTER));

// 19. HELP2 - INSIDE
cmd({ pattern: 'help2', desc: 'Help', category: 'general' },
  safe(async ({ reply }) => reply(`*POUNDZ-MD* ✨\n🆘 Help: Type ${getPrefix()}menu to see all commands, senpai` + FOOTER)));

module.exports = { handleChatbot, initAutobio, antiBanRejoin, handleHidden, handleAntiVV, onConnected, onDisconnected, onReconnecting };
console.log(`[POUNDZ] plugins/main.js loaded - PING REAL + MENU + OWNER INSIDE - VV/FB/GROUP/APK/SONG/VIDEO/ANTILINK OUTSIDE - HOST: ${HOST}`);
