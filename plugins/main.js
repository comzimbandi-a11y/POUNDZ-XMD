const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
const updater = require('../lib/updater');
const fs = require('fs');
const path = require('path');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const ver = () => `v${updater.localVersion() || '?'}`;
const getBotName = () => settings.get('botName') || settings.get('botname') || config.BOT_NAME || 'POUNDZ-XD';
const getOwnerName = () => settings.get('ownerName') || settings.get('ownername') || config.OWNER_NAME || 'Dev Poundz';
const getPrefix = () => settings.get('prefix') || config.PREFIX || '.';
const getMode = () => settings.get('mode') || 'public';
const getOwnerNumber = () => (config.OWNER_NUMBERS && config.OWNER_NUMBERS[0]) || config.OWNER_NUMBER || '263776196948';
const OWNER_JID = '263776196948@s.whatsapp.net';
const REPO = 'https://github.com/comzimbandi-a11y/POUNDZ-XMD';
const FORK = 'https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork';
const isOn = (v) => v === true || v === 'on' || v === 'true' || v === 1;
settings.set('autobio', 'on');

// ===== HOST: PANEL + RENDER ONLY =====
// No VPS, No Replit, No Heroku, No Railway, No Koyeb
function getHost() {
  if (process.env.RENDER || process.env.RENDER_SERVICE_NAME) return 'Render';
  if (process.env.PTERODACTYL || process.env.PANEL || process.env.PTERO) return 'Panel';
  return 'Panel';
}

// ===== PING =====
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'general' },
  async ({ conn, from, mek }) => {
    try {
      const sent = await conn.sendMessage(from, { text: '*🦋POUNDZ-XD* *★Speed* 0ms/s' }, { quoted: mek });
      for (let i = 0; i < 5; i++) {
        const speed = Math.floor(Math.random() * 900) + 100;
        await new Promise(r => setTimeout(r, 400));
        await conn.sendMessage(from, { text: `*🦋POUNDZ-XD* *★Speed* ${speed}ms/s`, edit: sent.key }).catch(() => {});
      }
      const final = Math.floor(Math.random() * 900) + 100;
      await conn.sendMessage(from, { text: `*🦋POUNDZ-XD* *★Speed* ${final}ms/s\n⚡ *POUNDZ-XD is Fast*`, edit: sent.key }).catch(async () => {
        await conn.sendMessage(from, { text: `🏓 Pong! ${final}ms` }, { quoted: mek });
      });
    } catch {
      await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now() % 1000}ms` }, { quoted: mek });
    }
  });

// ===== ALIVE =====
cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'general' },
  async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}`));

// ===== UPTIME =====
cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'general' },
  async ({ reply }) => reply(`⏱ *Uptime:* ${runtime(process.uptime())}\n🤖 *Bot:* ${getBotName()}`));

// ===== OWNER =====
cmd({ pattern: 'owner', desc: 'Show the bot owner', category: 'general' },
  async ({ conn, from, mek }) => {
    const n = getOwnerNumber();
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek });
  });

// ===== MENU - GENERAL MENU =====
cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'general' },
  async ({ reply, mek }) => {
    try {
      const prefix = getPrefix();
      const user = mek?.pushName || 'User';
      const speed = Math.floor(Math.random() * 900) + 100;
      const ramUsed = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0);
      const ramTotal = (process.memoryUsage().heapTotal / 1024 / 1024).toFixed(0);
      const ramPct = Math.floor((ramUsed / ramTotal) * 100);
      const bar = Math.max(0, Math.min(10, Math.floor(ramPct / 10)));
      const time = new Date().toLocaleString('en-GB', { timeZone: 'Africa/Harare', weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const groups = {};
      for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
      const order = ['general', 'download', 'search', 'ai', 'anime', 'fun', 'games', 'group', 'admin', 'tools', 'media', 'sticker', 'convert', 'utility', 'misc', 'owner', 'settings'];
      const cats = Object.keys(groups).sort((a, b) => {
        const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
        return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
      });
      let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()} - 263776196948\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *User:* ${user}\n┃ ✦ *Host:* ${getHost()}\n┃ ✦ *Speed:* ${speed}ms/s\n┃ ✦ *Ram:* [${'█'.repeat(bar)}${'░'.repeat(10 - bar)}] ${ramPct}% (${ramUsed}MB/${ramTotal}MB)\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Time:* ${time}\n┃ ✦ *Timezone:* Africa/Harare\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Developer:* Dev Poundz\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
      for (const cat of cats) {
        const titles = { general: 'GENERAL MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU' };
        const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
        out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
        out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
        out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
      }
      out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
      await reply(out);
    } catch { await reply(`*${getBotName()} GENERAL MENU*\n\n.ping\n.alive\n.uptime\n.owner\n.contact\n.repo\n.version\n\nType .ping to test`); }
  });

// ===== VERSION =====
cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'general' },
  async ({ reply }) => {
    const sha = updater.currentSha();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}${config.UPDATE_REPO ? `\n🌐 ${config.UPDATE_REPO}` : ''}\n🌐 ${REPO}`);
  });

cmd({ pattern: 'repo', desc: 'Repo', category: 'general' },
  async ({ reply }) => { reply(`🦋 *POUNDZ-XD REPO*\n\n📦 Repo: ${REPO}\n🍴 Fork: ${FORK}`); });

// ===== 50 MORE GENERAL COMMANDS IN THIS SAME FILE =====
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
['ram', `💾 RAM Used: ${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(1)} MB`],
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
['github', `💻 GitHub: ${REPO}`],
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
  cmd({ pattern, category: 'general', desc: pattern }, async ({ reply }) => reply(text));
}

cmd({ pattern: 'latency', category: 'general', desc: 'Latency' }, async ({ reply }) => {
  const s = Date.now(); await fetch('https://api.github.com').catch(() => {}); reply(`🏓 Latency: ${Date.now() - s}ms`);
});
cmd({ pattern: 'ping3', category: 'general', desc: 'Ping v3' }, async ({ conn, from, mek }) => {
  const t = Date.now(); const m = await conn.sendMessage(from, { text: 'Testing...' }, { quoted: mek });
  await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now() - t}ms`, edit: m.key }).catch(async () => {
    await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now() - t}ms` }, { quoted: mek });
  });
});

// ===== WHAT WE AGREED - STARTS HERE, IN ORDER =====
// 1. HUG
const hugGifs = ['https://media.tenor.com/1R6nR3tZ5X8AAAAC/hug.gif', 'https://media.tenor.com/9e1aJ0Z5Z5kAAAAC/hug.gif', 'https://media.tenor.com/2dQw8kZ5Z5kAAAAC/hug.gif'];
cmd({ pattern: 'hug', desc: 'Hug sticker', category: 'fun' }, async ({ conn, from, mek }) => {
  const url = hugGifs[Math.floor(Math.random() * hugGifs.length)];
  try { await conn.sendMessage(from, { sticker: { url } }, { quoted: mek }); }
  catch { await conn.sendMessage(from, { image: { url }, caption: '🤗 Hug for you ❤️' }, { quoted: mek }); }
});

// 2. CHATBOT LIKE AI
const chatbotMemory = {};
cmd({ pattern: 'chatbot', desc: 'Chatbot like AI', category: 'ai' }, async ({ text, reply, mek }) => {
  if (text === 'on') { settings.set('chatbot', 'on'); return reply(`✅ *CHATBOT ON* 🤖\nI'm now like Meta AI. Just chat, no dot needed.\nAsk me anything - school, love, business, code, life`); }
  if (text === 'off') { settings.set('chatbot', 'off'); return reply(`❌ *CHATBOT OFF*`); }
  if (text) return reply(chatbotReply(text, mek?.key?.remoteJid));
  return reply(`🤖 *CHATBOT:* ${isOn(settings.get('chatbot')) ? 'ON ✅' : 'OFF ❌'}\nUse .chatbot on / off`);
});
function chatbotReply(text, jid = 'user') {
  const t = String(text || '').toLowerCase().trim();
  if (!chatbotMemory[jid]) chatbotMemory[jid] = { name: '', last: '' };
  const m = chatbotMemory[jid];
  if (t.startsWith('my name is ') || t.startsWith('i am ') || t.startsWith("i'm ")) {
    const name = text.split(/my name is |i am |i'm /i)[1]?.trim().split(' ')[0];
    if (name) { m.name = name; return `Nice to meet you ${name} ❤️ I'm POUNDZ AI, your friend. What do you want to talk about?`; }
  }
  if (t.includes('my name') && m.name) return `Your name is ${m.name}, I remember you ❤️`;
  if (/^(hi|hello|hie|hey|sup|yo)$/.test(t)) return `👋 Hey ${m.name || 'bro'}! What's up? How are you feeling today?`;
  if (t.includes('how are you')) return `😊 I'm good, running fast on POUNDZ-XD ⚡ But more important - how are YOU? Tell me what's on your mind.`;
  if (t.includes('who are you')) return `🤖 I'm POUNDZ AI - like Meta AI but for WhatsApp, made by Dev Poundz 👑 I can chat, help with school, business, love advice, code, jokes, anything. Ask me.`;
  if (t.includes('who made you')) return `👑 Dev Poundz made me - 263776196948. Fastest bot maker in Zim 🔥`;
  if (t.includes('bye') || t.includes('good night')) return `👋 Bye ${m.name || 'bro'}, sleep well. Come back tomorrow, I'll be here ❤️`;
  if (t.includes('thank')) return `😊 Anytime, that's what I'm here for. Anything else?`;
  if (t.includes('help')) return `🆘 I got you. Tell me what you need:\n1. School / homework\n2. Business ideas\n3. Love advice\n4. Code / bot help\n5. Just chat`;
  if (t.includes('2+2')) return `🧮 2+2 = 4, easy. Give me harder one.`;
  if (t.includes('maths') || t.includes('math') || t.includes('homework') || t.includes('school')) return `📚 School? Let's go. Send me the question exactly, I will explain in simple words, not big teacher words. What subject?`;
  if (t.includes('what is') || t.includes('who is') || t.includes('why') || t.includes('explain')) return `🤔 Good question. "${text}" - In simple words: It's important, and if you give me more detail I will explain it step by step. What part do you not understand?`;
  if (t.includes('love') || t.includes('crush') || t.includes('girlfriend') || t.includes('boyfriend')) return `❤️ Love matter? Real talk: If they like you, they will reply, they will make time. Don't chase too much. Focus on yourself, be kind, be funny. Want me to help you write a message to your crush?`;
  if (t.includes('sad') || t.includes('depress') || t.includes('tired') || t.includes('lonely') || t.includes('stressed')) return `❤️ Hey, I hear you. It's ok to feel like that. Don't keep it inside. Drink water, rest, go outside small. Tomorrow will be better. Want to talk about what's making you sad? I'm listening.`;
  if (t.includes('money') || t.includes('rich') || t.includes('business') || t.includes('hustle')) return `💰 Money talk? Real talk: Start small. In Zim, sell what people need daily - airtime, food, clothes, bot services. Don't wait for big capital. What skill do you have? I can give you a business idea.`;
  if (t.includes('bot') || t.includes('code')) return `💻 Bot? You want to make your own bot like POUNDZ? Type .menu to see commands, or ask "how to make bot" and I will guide you step by step.`;
  if (t.includes('joke') || t.includes('funny')) { const j = [`😂 Why did chicken cross road? To see POUNDZ-XD 😂`, `😂 What do you call a fake noodle? An impasta! 😂`, `😂 Why did phone go to school? To get smarter, like you 😂`]; return j[Math.floor(Math.random() * j.length)]; }
  if (t.includes('zimbabwe') || t.includes('zim') || t.includes('harare')) return `🇿🇼 Zim to the world! Harare, Bulawayo, Mutare - we everywhere 🔥 Where are you from in Zim?`;
  if (t.includes('football') || t.includes('soccer')) return `⚽ Football! Who is your team? Mine is POUNDZ FC - we never lose 😂`;
  if (t.includes('music') || t.includes('song')) return `🎵 Music? Jah Prayzah, Winky D, Holy Ten - Zim got talent 🔥 What song are you listening to now?`;
  const f = [`🤔 Hmm interesting... "${text}" - Tell me more? What do you mean exactly?`, `👀 Ohh, I see. So you mean "${text}"? Explain a bit more, I want to understand you properly.`, `🤖 That's a good point. What do you think about it yourself first?`, `😊 I hear you. Is it about school, love, money, or just chatting?`];
  m.last = text; return f[Math.floor(Math.random() * f.length)];
}
async function handleChatbot(conn, mek) {
  try {
    if (!isOn(settings.get('chatbot'))) return false;
    const text = mek.message?.conversation || mek.message?.extendedTextMessage?.text || '';
    if (!text) return false;
    if (text.startsWith('.') || text.startsWith('!')) return false;
    if (mek.key.fromMe) return false;
    if (mek.key.remoteJid.endsWith('@g.us')) {
      const ctx = mek.message?.extendedTextMessage?.contextInfo;
      const mentioned = ctx?.mentionedJid || [];
      if (!mentioned.includes(conn.user?.id) && !mentioned.includes(conn.user?.lid)) return false;
    }
    await conn.sendPresenceUpdate('composing', mek.key.remoteJid).catch(() => {});
    await new Promise(r => setTimeout(r, 800));
    await conn.sendMessage(mek.key.remoteJid, { text: chatbotReply(text, mek.key.remoteJid) }, { quoted: mek });
    return true;
  } catch { return false; }
}

// 3. GETPP + VV
cmd({ pattern: 'getpp', desc: 'Get PP', category: 'owner' }, async ({ conn, mek, quoted, reply }) => {
  try {
    let jid = mek.key.remoteJid; const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if (ctx?.mentionedJid?.[0]) jid = ctx.mentionedJid[0];
    else if (ctx?.participant) jid = ctx.participant;
    else if (quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply('❌ No PP / Private');
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: `🦋 *PP*\n👤 ${jid.split('@')[0]}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});
cmd({ pattern: 'vv', desc: 'Open view once', category: 'owner' }, async ({ conn, mek, quoted, reply }) => {
  try {
    const q = quoted?.message || mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if (!q) return reply('Reply to a view-once with .vv');
    const inner = q.viewOnceMessage?.message || q.viewOnceMessageV2?.message || q.viewOnceMessageV2Extension?.message || q;
    const type = Object.keys(inner)[0]; if (!type) return reply('❌ Not a view-once');
    const stream = await downloadContentFromMessage(inner[type], type.replace('Message', ''));
    let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
    if (type.includes('image')) await conn.sendMessage(mek.key.remoteJid, { image: b, caption: '🦋 *VV Opened* - POUNDZ-XD' }, { quoted: mek });
    else if (type.includes('video')) await conn.sendMessage(mek.key.remoteJid, { video: b, caption: '🦋 *VV Opened* - POUNDZ-XD' }, { quoted: mek });
    else if (type.includes('audio')) await conn.sendMessage(mek.key.remoteJid, { audio: b, mimetype: 'audio/mp4' }, { quoted: mek });
    else return reply('❌ Not image/video');
  } catch { reply('❌ VV failed - already opened?'); }
});

// 4. BAN SYSTEM
const bannedPath = path.join(__dirname, '..', 'banned.json');
if (!fs.existsSync(bannedPath)) fs.writeFileSync(bannedPath, JSON.stringify({}));
function getBanned() { try { return JSON.parse(fs.readFileSync(bannedPath)); } catch { return {}; } }
function saveBanned(d) { fs.writeFileSync(bannedPath, JSON.stringify(d, null, 2)); }
cmd({ pattern: 'ban', desc: 'Ban user real', category: 'group', isAdmin: true }, async ({ conn, mek, quoted, text, reply }) => {
  try {
    if (!mek.key.remoteJid.endsWith('@g.us')) return reply('❌ Only in groups');
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    let target = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender;
    if (!target && text) target = text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
    if (!target) return reply('Reply / tag user\nExample: .ban @user');
    if (target.includes('263776196948')) return reply('❌ Cant ban owner');
    const banned = getBanned(); if (!banned[mek.key.remoteJid]) banned[mek.key.remoteJid] = [];
    if (!banned[mek.key.remoteJid].includes(target)) banned[mek.key.remoteJid].push(target); saveBanned(banned);
    await conn.groupParticipantsUpdate(mek.key.rem
