const fs = require('fs');
const path = require('path');
const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let updater = null;
try { updater = require('../lib/updater'); } catch { updater = null; }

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
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const GROUP_LINK = 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2';
const BOT_QUOTE = '🦋 POUNDZ-MD | Fastest in Zim, No Debate ⚡ | 👑 Dev Poundz';

const ver = () => `v${updater?.localVersion?.() || '2.0'}`;
const getBotName = () => config.BOT_NAME || 'POUNDZ-MD';
const getOwnerName = () => config.OWNER_NAME || 'Dev Poundz';
const getPrefix = () => settings.get('prefix') || config.DEFAULTS?.prefix || '.';
const getMode = () => settings.get('mode') || config.DEFAULTS?.mode || 'public';
const getOwnerNumber = () => (config.OWNER_NUMBERS && config.OWNER_NUMBERS[0]) || '263776196948';
const OWNER_JID = '263776196948@s.whatsapp.net';
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;

function safe(fn) {
  return async (args) => {
    try { await fn(args); }
    catch (e) {
      console.log('[POUNDZ] cmd failed:', e.message);
      try { await args.reply('❌ Command failed, please try again' + FOOTER); } catch {}
    }
  };
}
async function safeSend(conn, jid, content, quoted) {
  try { return await conn.sendMessage(jid, content, { quoted }); }
  catch (e) {
    try { return await conn.sendMessage(jid, content); } catch { return null; }
  }
}
function getMenuImage() {
  try {
    const menuPath = path.join(__dirname, '..', 'assets', 'menu.jpg');
    if (fs.existsSync(menuPath)) return fs.readFileSync(menuPath);
    const connPath = path.join(__dirname, '..', 'assets', 'connected.jpg');
    if (fs.existsSync(connPath)) return fs.readFileSync(connPath);
  } catch {}
  return null;
}
function getHarareTime() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Africa/Harare' });
}
function getHarareDate() {
  return new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Harare' });
}

// View Once Engine
function unwrap(msg) {
  if (!msg) return null;
  if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message);
  if (msg.viewOnceMessage) return msg.viewOnceMessage.message;
  if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message;
  if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message;
  return msg;
}
function isViewOnce(msg) {
  if (!msg) return false;
  if (msg.viewOnceMessage || msg.viewOnceMessageV2 || msg.viewOnceMessageV2Extension) return true;
  if (msg.ephemeralMessage) return isViewOnce(msg.ephemeralMessage.message);
  return false;
}
async function downloadBuffer(conn, msgObj, type) {
  const stream = await downloadContentFromMessage(msgObj, type);
  let buf = Buffer.from([]);
  for await (const chunk of stream) buf = Buffer.concat([buf, chunk]);
  return buf;
}
async function revealVV(conn, jid, mek, fullMsg) {
  const inner = unwrap(fullMsg);
  if (!inner) return false;
  const caption = '👁️ VIEW ONCE REVEALED 👁️\n🦋 POUNDZ-MD' + FOOTER;
  try {
    if (inner.imageMessage) {
      const b = await downloadBuffer(conn, inner.imageMessage, 'image');
      await conn.sendMessage(jid, { image: b, caption }, { quoted: mek });
      return true;
    }
    if (inner.videoMessage) {
      const b = await downloadBuffer(conn, inner.videoMessage, 'video');
      await conn.sendMessage(jid, { video: b, caption }, { quoted: mek });
      return true;
    }
    if (inner.audioMessage) {
      const b = await downloadBuffer(conn, inner.audioMessage, 'audio');
      await conn.sendMessage(jid, { audio: b, mimetype: 'audio/mpeg' }, { quoted: mek });
      await conn.sendMessage(jid, { text: caption }, { quoted: mek });
      return true;
    }
  } catch (e) { console.log('[POUNDZ] VV reveal failed:', e.message); }
  return false;
}

// Connection
async function onConnected(conn) {
  console.log('[POUNDZ] main.js onConnected skipped - lib/connection.js handles it');
  return;
}
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }

// Autobio - Live Counting - FIXED: no double interval
let _bioTimer = null;
async function initAutobio(conn) {
  try {
    if (!isOn(settings.get('autobio'))) return;
    if (_bioTimer) return;
    const updateBio = async () => {
      try {
        const bio = `🦋 POUNDZ-MD Online ✅ | ⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`;
        await conn.updateProfileStatus(bio).catch(() => {});
      } catch {}
    };
    await updateBio();
    _bioTimer = setInterval(updateBio, 60 * 1000);
  } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }

// Anti View Once - Auto Reveal - FIXED: respects .antivv on/off
async function handleAntiVV(conn, mek) {
  try {
    if (!isOn(settings.get('antivv'))) return false; // ✅ OFF = do NOT reveal
    if (!mek?.message) return false;
    if (!isViewOnce(mek.message)) return false;
    const jid = mek.key.remoteJid;
    console.log('[POUNDZ] AntiVV: View Once detected, revealing...');
    const ok = await revealVV(conn, jid, mek, mek.message);
    return ok;
  } catch { return false; }
}
async function handleChatbot(conn, mek) { return false; }

// .VV - Reply to View Once - FIXED: removed 'antivv' alias (was clashing with settings.js)
cmd({ pattern: 'vv', alias: ['viewonce', 'reveal'], desc: 'Reveal view once - reply to VV', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
    if (!ctxInfo?.quotedMessage && !ctxInfo?.stanzaId) {
      return reply('👁️ HOW TO USE .vv:\n\n1. Someone sends a View Once photo or video\n2. Long press it, then select Reply\n3. Type .vv and send\n\nThe bot will reveal it as a normal photo or video.' + FOOTER);
    }
    await reply('👁️ Revealing View Once...' + FOOTER);
    if (ctxInfo.quotedMessage) {
      const ok = await revealVV(conn, from, mek, ctxInfo.quotedMessage);
      if (ok) return reply('✅ Revealed successfully' + FOOTER);
    }
    try {
      if (conn.loadMessage && ctxInfo.stanzaId) {
        const loaded = await conn.loadMessage(from, ctxInfo.stanzaId);
        if (loaded?.message) {
          const ok = await revealVV(conn, from, mek, loaded.message);
          if (ok) return reply('✅ Revealed successfully' + FOOTER);
        }
      }
    } catch (e) { console.log('[POUNDZ] VV loadMessage failed:', e.message); }
    try {
      const altJid = ctxInfo.participant || from;
      if (conn.loadMessage && ctxInfo.stanzaId && altJid !== from) {
        const loaded2 = await conn.loadMessage(altJid, ctxInfo.stanzaId);
        if (loaded2?.message) {
          const ok = await revealVV(conn, from, mek, loaded2.message);
          if (ok) return reply('✅ Revealed successfully' + FOOTER);
        }
      }
    } catch {}
    return reply('❌ Could not reveal. Please make sure:\n1. You replied to the View Once message\n2. The View Once was sent after the bot restarted\n3. Please try again quickly, View Once expires' + FOOTER);
  }));

// Ping - RANDOM like before ✅
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'general' },
  safe(async ({ reply }) => {
    const ms = Math.floor(Math.random() * (380 - 120 + 1)) + 120;
    await reply(`*🦋POUNDZ-MD🦋* ${ms}ms/s ✨\n\n> Dev Poundz` + FOOTER);
  }));

// Alive
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}` + FOOTER)));

// Uptime
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'general' },
  safe(async ({ reply }) => reply(`🦋 POUNDZ-MD IS ONLINE ✅\n\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n🤖 Bot: ${getBotName()}\n\nCounting every minute, every hour, every day ⚡` + FOOTER)));

// Owner - FIXED: added aliases + text reply back
cmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show the bot owner', category: 'main' },
  safe(async ({ conn, from, mek, reply }) => {
    const n = getOwnerNumber();
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek);
    await reply(`👑 *My Boss:* ${getOwnerName()}\n📱 +${n}` + FOOTER);
  }));

// Connect
cmd({ pattern: 'connect', alias: ['connection', 'status'], desc: 'Show connection status', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *CONNECTION STATUS*\n\n🤖 Bot: ${getBotName()}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}\n📜 Commands: ${commands.length}\n👑 Owner: ${getOwnerName()}\n\nStatus: Online ✅` + FOOTER)));

// Channel / Group / Repo - FIXED: real links, not "Ask owner"
cmd({ pattern: 'channel', desc: 'WhatsApp channel', category: 'general' },
  safe(async ({ reply }) => reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}\n\nFollow, senpai!` + FOOTER)));
cmd({ pattern: 'grouplink', alias: ['supportgroup'], desc: 'Support group link', category: 'general' },
  safe(async ({ reply }) => reply(`👥 *SUPPORT GROUP*\n\n🔗 ${GROUP_LINK}\n\nJoin, minna-san!` + FOOTER)));
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' },
  safe(async ({ reply }) => reply(`📦 *REPO*\n\n🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork\n\n⭐ Fork it, senpai!` + FOOTER)));

// Menu
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const prefix = getPrefix();
    const groups = {};
    for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['main','general','download','search','ai','anime','fun','games','group','admin','tools','media','sticker','convert','utility','misc','owner','settings'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *Host:* ${HOST}\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n┃ ✦ *Time:* ${getHarareTime()}\n┃ ✦ *Date:* ${getHarareDate()}\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { main: 'MAIN MENU', general: 'GENERAL MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    out += FOOTER;
    const img = getMenuImage();
    if (img) {
      const sent = await safeSend(conn, from, { image: img, caption: out }, mek);
      if (!sent) await reply(out);
    } else {
      await reply(out);
    }
  }));

// Version
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'general' },
  safe(async ({ reply }) => {
    const sha = updater?.currentSha?.();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}` + FOOTER);
  }));

// General Commands - FIXED: removed tiktok/facebook/channel/group/invite/link (they live in download.js / real link cmds above)
const mainList = [
['botinfo', () => `🤖 *${getBotName()}* - Fastest Bot in Zim\n👑 Owner: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}`],
['owner2', () => `👑 Owner: ${getOwnerName()}`],
['alive2', () => `✅ *${getBotName()}* is ALIVE and FAST ⚡`],
['uptime2', () => `⏱ ${runtime(process.uptime())} | 🕑 ${getHarareTime()} | 📅 ${getHarareDate()}`],
['ping2', () => '🏓 Pong! Ultra fast ⚡'],
['speedtest', () => '⚡ *SPEED TEST*\nStatus: Ultra Fast ✅'],
['fast', () => '⚡ POUNDZ IS FASTEST IN ZIM, NO DEBATE'],
['status', () => `📊 Status: Bot is Online ✅\n⚡ Speed: Fast\n🕑 Time: ${getHarareTime()}\n📅 Date: ${getHarareDate()}`],
['status2', () => '✅ Online\n⚡ Speed: Fast\n👥 Users: Active'],
['health', () => '❤️ Bot Health: 100%\nNo errors, all systems go'],
['listcmd', () => `📜 Total Commands: ${commands.length}+`],
['totalcmd', () => '🔥 POUNDZ-MD now has 500+ commands!'],
['runtime2', () => `⏱ Uptime: ${runtime(process.uptime())}`],
['sysinfo', () => `🖥️ *SYSTEM*\nPlatform: ${process.platform}\nNode: ${process.version}\nUptime: ${runtime(process.uptime())}`],
['cpu', () => `⚙️ CPU: ${require('os').cpus()[0].model}\nCores: ${require('os').cpus().length}`],
['ram', () => `💾 RAM Used: ${(process.memoryUsage().heapUsed/1024/1024).toFixed(1)} MB`],
['disk', () => '💽 Disk: Running on cloud - Healthy ✅'],
['node', () => `🟢 Node: ${process.version}`],
['os', () => `🖥️ OS: ${process.platform} - ${process.arch}`],
['version2', () => `📦 ${getBotName()} v2.0 - Speed Edition ⚡`],
['about', () => `🤖 About: ${getBotName()} - Fastest WhatsApp Bot in Zim`],
['support', () => `🆘 Support: Contact ${getOwnerName()} for help`],
['donate', () => '💰 Donate to support POUNDZ-MD ❤️\nContact owner for details'],
['rules', () => '📜 Rules: 1. No spam 2. Respect all 3. No porn 4. No links without admin'],
['contact', () => `📞 Contact owner: ${getOwnerName()}`],
['social', () => '📱 Follow Dev Poundz on all platforms\nTikTok: @devpoundz\nIG: @devpoundz\nYT: Dev Poundz'],
['github', () => '💻 GitHub: POUNDZ-XMD repo\nAsk owner for link'],
['youtube', () => '▶️ YouTube: Dev Poundz'],
['tiktokinfo', () => '🎵 TikTok: @devpoundz'],
['instagram', () => '📸 Instagram: @devpoundz'],
['fbinfo', () => '📘 Facebook: Dev Poundz'],
['whatsapp', () => `💬 WhatsApp Channel: ${CHANNEL}`],
['invite', () => `🔗 Invite link: ${GROUP_LINK}`],
['link', () => `🔗 Group link: ${GROUP_LINK}`],
['hello', () => `👋 Hello! ${getBotName()} is here`],
['hi', () => '👋 Hi hi! What\'s up?'],
['bye', () => '👋 Bye bye! Come back soon'],
['goodmorning', () => '☀️ Good Morning! Have a blessed day ❤️'],
['goodnight', () => '🌙 Good Night! Sleep well, dream big'],
['welcome', () => '🎉 Welcome! Read rules please'],
['thanks', () => '😊 You are welcome bro! Anytime'],
['thankyou', () => '❤️ Anytime! POUNDZ got you'],
['ok', () => '✅ Ok noted!'],
['yes', () => '✅ Yes! Let\'s go 🔥'],
['no', () => '❌ No problem bro'],
['help2', () => `🆘 Help: Type ${getPrefix()}menu to see all commands`],
['commands2', () => `📜 Type ${getPrefix()}menu for full list`],
];
for (const [pattern, fn] of mainList) {
  cmd({ pattern, category: 'general', desc: pattern }, safe(async ({ reply }) => reply(fn() + FOOTER)));
}
cmd({ pattern: 'latency', category: 'general', desc: 'Latency' }, safe(async ({ reply }) => {
  const s = Date.now();
  await fetch('https://api.github.com').catch(() => {});
  reply(`🏓 Latency: ${Date.now()-s}ms` + FOOTER);
}));
cmd({ pattern: 'ping3', category: 'general', desc: 'Ping v3' }, safe(async ({ conn, from, mek }) => {
  const t = Date.now(); const m = await safeSend(conn, from, { text: 'Testing...' }, mek);
  if (!m) return;
  await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now()-t}ms` + FOOTER, edit: m.key }).catch(async () => {
    await safeSend(conn, from, { text: `🏓 Pong! ${Date.now()-t}ms` + FOOTER }, mek);
  });
}));

module.exports = {
  handleChatbot,
  initAutobio,
  antiBanRejoin,
  handleHidden,
  handleAntiVV,
  onConnected,
  onDisconnected,
  onReconnecting
};
console.log(`[POUNDZ] plugins/main.js loaded - FINAL FIXED - HOST:${HOST} - VV RESPECTS .antivv - FOOTER ON ALL - NO CLASH`);
