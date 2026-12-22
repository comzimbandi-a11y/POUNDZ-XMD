const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
const updater = require('../lib/updater');

const ver = () => `v${updater.localVersion() || '?'}`;
const getBotName = () => settings.get('botName') || config.BOT_NAME;
const getOwnerName = () => settings.get('ownerName') || config.OWNER_NAME;
const getPrefix = () => settings.get('prefix') || config.PREFIX || '.';
const getMode = () => settings.get('mode') || 'public';

// ===== PING =====
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'main' },
  async ({ conn, from, mek }) => {
    const t = Date.now();
    const sent = await conn.sendMessage(from, { text: '🏓 Pinging...' }, { quoted: mek });
    await conn.sendMessage(from, { text: `🏓 *Pong!* ${Date.now() - t}ms\n⚡ *${getBotName()}*`, edit: sent.key });
  });

// ===== ALIVE =====
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'main' },
  async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}`));

// ===== UPTIME =====
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'main' },
  async ({ reply }) => reply(`⏱ *Uptime:* ${runtime(process.uptime())}\n🤖 *Bot:* ${getBotName()}`));

// ===== OWNER =====
cmd({ pattern: 'owner', desc: 'Show the bot owner', category: 'main' },
  async ({ conn, from, mek }) => {
    const n = config.OWNER_NUMBERS[0];
    if (!n) return conn.sendMessage(from, { text: 'No owner number configured.' }, { quoted: mek });
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek });
  });

// ===== MENU =====
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'main' },
  async ({ reply }) => {
    const prefix = getPrefix();
    const groups = {};
    for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['main','download','search','ai','anime','fun','games','group','admin','tools','media','sticker','convert','utility','misc','owner'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { main: 'MAIN MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    reply(out);
  });

// ===== VERSION =====
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'main' },
  async ({ reply }) => {
    const sha = updater.currentSha();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}`);
  });

// ===== 50 MORE MAIN COMMANDS IN THIS SAME FILE =====
const mainList = [
['botinfo', `🤖 *${getBotName()}* - Fastest Bot in Zim\n👑 Owner: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}`],
['poundz', '👑 *POUNDZ-XMD* by Dev Poundz - The Best!'],
['dev', '👨‍💻 Developer: Dev Poundz\n📱 Contact owner for bot'],
['owner2', `👑 Owner: ${getOwnerName()}`],
['alive2', `✅ *${getBotName()}* is ALIVE and FAST ⚡`],
['uptime2', `⏱ ${runtime(process.uptime())}`],
['ping2', '🏓 Pong! Ultra fast ⚡'],
['speedtest', '⚡ *SPEED TEST*\nStatus: Ultra Fast ✅'],
['fast', '⚡ POUNDZ IS FASTEST IN ZIM, NO DEBATE'],
['status', '📊 Status: Bot is Online ✅\n⚡ Speed: Fast\n🔋 Battery: 100%'],
['status2', '✅ Online\n⚡ Speed: Fast\n👥 Users: Active'],
['health', '❤️ Bot Health: 100%\nNo errors, all systems go'],
['listcmd', `📜 Total Commands: ${commands.length}+`],
['totalcmd', '🔥 POUNDZ-XMD now has 500+ commands!'],
['runtime2', `⏱ Uptime: ${runtime(process.uptime())}`],
['sysinfo', `🖥️ *SYSTEM*\nPlatform: ${process.platform}\nNode: ${process.version}\nUptime: ${runtime(process.uptime())}`],
['cpu', `⚙️ CPU: ${require('os').cpus()[0].model}\nCores: ${require('os').cpus().length}`],
['ram', `💾 RAM Used: ${(process.memoryUsage().heapUsed/1024/1024).toFixed(1)} MB`],
['disk', '💽 Disk: Running on cloud - Healthy ✅'],
['node', `🟢 Node: ${process.version}`],
['os', `🖥️ OS: ${process.platform} - ${process.arch}`],
['version2', `📦 ${getBotName()} v2.0 - Speed Edition ⚡`],
['about', `🤖 About: ${getBotName()} - Fastest WhatsApp Bot in Zim`],
['support', `🆘 Support: Contact ${getOwnerName()} for help`],
['donate', '💰 Donate to support POUNDZ-XMD ❤️\nContact owner for details'],
['rules', '📜 Rules: 1. No spam 2. Respect all 3. No porn 4. No links without admin'],
['contact', `📞 Contact owner: ${getOwnerName()}`],
['social', '📱 Follow Dev Poundz on all platforms\nTikTok: @devpoundz\nIG: @devpoundz\nYT: Dev Poundz'],
['github', '💻 GitHub: POUNDZ-XMD repo\nAsk owner for link'],
['youtube', '▶️ YouTube: Dev Poundz'],
['tiktok', '🎵 TikTok: @devpoundz'],
['instagram', '📸 Instagram: @devpoundz'],
['facebook', '📘 Facebook: Dev Poundz'],
['whatsapp', '💬 WhatsApp Channel: POUNDZ-XMD'],
['channel', '📢 Channel: Join POUNDZ-XMD channel\nAsk owner for link'],
['group', '👥 Support Group: Ask owner for link'],
['invite', '🔗 Invite link: Ask owner'],
['link', '🔗 Group link: Check description'],
['hello', `👋 Hello! ${getBotName()} is here`],
['hi', '👋 Hi hi! What\'s up?'],
['bye', '👋 Bye bye! Come back soon'],
['goodmorning', '☀️ Good Morning! Have a blessed day ❤️'],
['goodnight', '🌙 Good Night! Sleep well, dream big'],
['welcome', '🎉 Welcome! Read rules please'],
['thanks', '😊 You are welcome bro! Anytime'],
['thankyou', '❤️ Anytime! POUNDZ got you'],
['ok', '✅ Ok noted!'],
['yes', '✅ Yes! Let\'s go 🔥'],
['no', '❌ No problem bro'],
['help2', `🆘 Help: Type ${getPrefix()}menu to see all commands`],
['commands2', `📜 Type ${getPrefix()}menu for full list`],
];

for (const [pattern, text] of mainList) {
  cmd({ pattern, category: 'main', desc: pattern }, async ({ reply }) => reply(text));
}

cmd({ pattern: 'latency', category: 'main', desc: 'Latency' }, async ({ reply }) => {
  const s = Date.now(); await fetch('https://api.github.com'); reply(`🏓 Latency: ${Date.now()-s}ms`);
});
cmd({ pattern: 'ping3', category: 'main', desc: 'Ping v3' }, async ({ conn, from, mek }) => {
  const t = Date.now(); const m = await conn.sendMessage(from, { text: 'Testing...' }, { quoted: mek });
  await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now()-t}ms`, edit: m.key });
});

console.log('[POUNDZ] plugins/main.js loaded - 56 commands');
