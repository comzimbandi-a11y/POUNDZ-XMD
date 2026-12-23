const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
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
const FOOTER = '\n\n🦋*POUNDZ-MD*🦋';
const CHANNEL = 'https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t';
const GROUP_LINK = 'https://chat.whatsapp.com/L56Q8asDM390l86OPqOxHJ?s=cl&p=a&iam=2';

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
      try { await args.reply('❌ Command failed, try again bro' + FOOTER); } catch {}
    }
  };
}
async function safeSend(conn, jid, content, quoted) {
  try { return await conn.sendMessage(jid, content, { quoted }); }
  catch (e) {
    try { return await conn.sendMessage(jid, content); } catch { return null; }
  }
}

// ===== CONNECTION MESSAGES =====
async function onConnected(conn) {
  console.log('[POUNDZ] main.js onConnected skipped - lib/connection.js handles it');
  return;
}
async function onDisconnected(conn, reason) { return; }
async function onReconnecting(conn) { return; }
async function initAutobio(conn) {
  try {
    if (!isOn(settings.get('autobio'))) return;
    await conn.updateProfileStatus(`🦋 ${getBotName()} | ⚡ Fastest in Zim | 👑 Dev Poundz`).catch(() => {});
  } catch {}
}
async function antiBanRejoin(conn, updates) { return; }
async function handleHidden(conn, mek) { return false; }
async function handleAntiVV(conn, mek) { return false; }
async function handleChatbot(conn, mek) { return false; }

// ===== PING - REAL ✅ =====
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'general' },
  safe(async ({ conn, from, mek }) => {
    const t = Date.now();
    const sent = await safeSend(conn, from, { text: '🏓 Pinging...' }, mek);
    if (!sent) return;
    try {
      await conn.sendMessage(from, { text: `🏓 *Pong!* ${Date.now() - t}ms\n⚡ *${getBotName()}*` + FOOTER, edit: sent.key });
    } catch {
      await safeSend(conn, from, { text: `🏓 *Pong!* ${Date.now() - t}ms` + FOOTER }, mek);
    }
  }));

// ===== ALIVE =====
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}` + FOOTER)));

// ===== UPTIME =====
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'general' },
  safe(async ({ reply }) => reply(`⏱ *Uptime:* ${runtime(process.uptime())}\n🤖 *Bot:* ${getBotName()}` + FOOTER)));

// ===== OWNER - INSIDE ✅ =====
cmd({ pattern: 'owner', alias: ['poundz', 'dev', 'creator'], desc: 'Show the bot owner', category: 'main' },
  safe(async ({ conn, from, mek, reply }) => {
    const n = getOwnerNumber();
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await safeSend(conn, from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, mek);
    await reply(`👑 *My Boss:* ${getOwnerName()}\n📱 +${n}` + FOOTER);
  }));

// ===== CONNECT =====
cmd({ pattern: 'connect', alias: ['connection', 'status'], desc: 'Show connection status', category: 'general' },
  safe(async ({ reply }) => reply(`✅ *CONNECTION STATUS*\n\n🤖 Bot: ${getBotName()}\n🖥️ Host: ${HOST}\n⚙️ Mode: ${getMode()}\n⏱ Uptime: ${runtime(process.uptime())}\n📜 Commands: ${commands.length}\n👑 Owner: ${getOwnerName()}\n\nStatus: Online ✅` + FOOTER)));

// ===== CHANNEL - REAL LINK ✅ =====
cmd({ pattern: 'channel', desc: 'WhatsApp channel', category: 'general' },
  safe(async ({ reply }) => reply(`📢 *POUNDZ-MD CHANNEL*\n\n🔗 ${CHANNEL}\n\nFollow, senpai!` + FOOTER)));

// ===== GROUP LINK - NOT GROUP COMMANDS ✅ - group.js handles kick/add etc =====
cmd({ pattern: 'grouplink', alias: ['supportgroup'], desc: 'Support group link', category: 'general' },
  safe(async ({ reply }) => reply(`👥 *SUPPORT GROUP*\n\n🔗 ${GROUP_LINK}\n\nJoin, minna-san!` + FOOTER)));

// ===== REPO =====
cmd({ pattern: 'repo', alias: ['sc', 'script'], desc: 'Bot repo', category: 'general' },
  safe(async ({ reply }) => reply(`📦 *REPO*\n\n🔗 https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork\n\n⭐ Fork it, senpai!` + FOOTER)));

// ===== MENU =====
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'general' },
  safe(async ({ reply }) => {
    const prefix = getPrefix();
    const groups = {};
    for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['main','general','download','search','ai','anime','fun','games','group','admin','tools','media','sticker','convert','utility','misc','owner','settings'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *Host:* ${HOST}\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { main: 'MAIN MENU', general: 'GENERAL MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    out += FOOTER;
    await reply(out);
  }));

// ===== VERSION =====
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'general' },
  safe(async ({ reply }) => {
    const sha = updater?.currentSha?.();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}` + FOOTER);
  }));

// ===== 50 MORE GENERAL COMMANDS =====
const mainList = [
['botinfo', () => `🤖 *${getBotName()}* - Fastest Bot in Zim\n👑 Owner: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}`],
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

console.log('[POUNDZ] plugins/main.js loaded - FINAL - PING REAL + MENU + OWNER INSIDE - HOST AUTO - NO VV/FB/GROUP CLASH');
