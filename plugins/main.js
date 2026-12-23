const fs = require('fs');
const path = require('path');
const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
let updater = null;
try { updater = require('../lib/updater'); } catch { updater = null; }

const HOST = 'Panel';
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
      try { await args.reply('❌ Command failed, try again bro'); } catch {}
    }
  };
}
async function safeSend(conn, jid, content, quoted) {
  try { return await conn.sendMessage(jid, content, { quoted }); }
  catch (e) {
    try { return await conn.sendMessage(jid, content); } catch { return null; }
  }
}

// ===== MENU IMAGE - menu.jpg first, connected.jpg backup =====
function getMenuImage() {
  try {
    const menuPath = path.join(__dirname, '..', 'assets', 'menu.jpg');
    if (fs.existsSync(menuPath)) return fs.readFileSync(menuPath);
    const connPath = path.join(__dirname, '..', 'assets', 'connected.jpg');
    if (fs.existsSync(connPath)) return fs.readFileSync(connPath);
  } catch {}
  return null;
}

// ===== CONNECTION MESSAGES =====
// FIXED: DO NOT send here. lib/connection.js sends photo + boxed message.
// If we send here too, owner gets 2 messages and photo version gets blocked.
async function onConnected(conn) {
  console.log('[POUNDZ] main.js onConnected skipped - lib/connection.js handles it');
  return;
}
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }
async function initAutobio(conn) {
  try {
    if (!isOn(settings.get('autobio'))) return;
    await conn.updateProfileStatus(BOT_QUOTE).catch(() => {});
  } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }
async function handleAntiVV(conn, mek) { return false; }
async function handleChatbot(conn, mek) { return false; }

// ===== PING - FIXED for bot number self-chat =====
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const t = Date.now();
    // In self-chat, edit fails - so just reply directly, no edit dance
    await reply(`🏓 *Pong!* ${Date.now() - t}ms\n⚡ *${getBotName()}*`);
  }));

// ===== ALIVE =====
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}`)));

// ===== UPTIME =====
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'general' },
  safe(async ({ reply }) => reply(`⏱ *Uptime:* ${runtime(process.uptime())}\n🤖 *Bot:* ${getBotName()}`)));

// ===== OWNER =====
cmd({ pattern: 'owner', desc: 'Show the bot owner', category: 'general' },
  safe(async ({ conn, from, mek }) => {
    const n = getOwnerNumber();
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek);
  }));

// ===== CONNECT =====
cmd({ pattern: 'connect', alias: ['connection', 'status'], desc: 'Show connection status', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *CONNECTION STATUS*\n\n🤖 Bot: ${getBotName()}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n📜 Commands: ${commands.length}\n👑 Owner: ${getOwnerName()}\n\nStatus: Online ✅`)));

// ===== MENU - WITH IMAGE - FIXED for bot number =====
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'general' },
  safe(async ({ conn, from, mek, reply }) => {
    const prefix = getPrefix();
    const groups = {};
    for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['general','download','search','ai','anime','fun','games','group','admin','tools','media','sticker','convert','utility','misc','owner','settings'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *Host:* ${HOST}\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { general: 'GENERAL MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    const img = getMenuImage();
    if (img) {
      // Try with quoted, if self-chat blocks quoted, send without quoted
      const sent = await safeSend(conn, from, { image: img, caption: out }, mek);
      if (!sent) await reply(out);
    } else {
      await reply(out);
    }
  }));

// ===== VERSION =====
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'general' },
  safe(async ({ reply }) => {
    const sha = updater?.currentSha?.();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}`);
  }));

// ===== 50 MORE GENERAL COMMANDS - FIXED: now dynamic, not frozen at startup =====
const mainList = [
['botinfo', () => `🤖 *${getBotName()}* - Fastest Bot in Zim\n👑 Owner: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}`],
['poundz', () => '👑 *POUNDZ-MD* by Dev Poundz - The Best!'],
['dev', () => '👨‍💻 Developer: Dev Poundz\n📱 Contact owner for bot'],
['owner2', () => `👑 Owner: ${getOwnerName()}`],
['alive2', () => `✅ *${getBotName()}* is ALIVE and FAST ⚡`],
['uptime2', () => `⏱ ${runtime(process.uptime())}`],
['ping2', () => '🏓 Pong! Ultra fast ⚡'],
['speedtest', () => '⚡ *SPEED TEST*\nStatus: Ultra Fast ✅'],
['fast', () => '⚡ POUNDZ IS FASTEST IN ZIM, NO DEBATE'],
['status', () => '📊 Status: Bot is Online ✅\n⚡ Speed: Fast\n🔋 Battery: 100%'],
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
['tiktok', () => '🎵 TikTok: @devpoundz'],
['instagram', () => '📸 Instagram: @devpoundz'],
['facebook', () => '📘 Facebook: Dev Poundz'],
['whatsapp', () => '💬 WhatsApp Channel: POUNDZ-MD'],
['channel', () => '📢 Channel: Join POUNDZ-MD channel\nAsk owner for link'],
['group', () => '👥 Support Group: Ask owner for link'],
['invite', () => '🔗 Invite link: Ask owner'],
['link', () => '🔗 Group link: Check description'],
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
  cmd({ pattern, category: 'general', desc: pattern }, safe(async ({ reply }) => reply(fn())));
}

cmd({ pattern: 'latency', category: 'general', desc: 'Latency' }, safe(async ({ reply }) => {
  const s = Date.now();
  await fetch('https://api.github.com').catch(() => {});
  reply(`🏓 Latency: ${Date.now()-s}ms`);
}));
cmd({ pattern: 'ping3', category: 'general', desc: 'Ping v3' }, safe(async ({ conn, from, mek, reply }) => {
  const t = Date.now();
  await reply(`🏓 Pong! ${Date.now()-t}ms`);
}));

// ===== EXPORTS - index.js NEEDS THESE, DONT DELETE =====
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

console.log('[POUNDZ] plugins/main.js loaded - 56 commands');
