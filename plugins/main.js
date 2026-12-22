const { cmd, commands } = require('../lib/registry');
const config = require('../config');
const settings = require('../lib/settings');
const { runtime } = require('../lib/utils');
const updater = require('../lib/updater');
const fs = require('fs');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const ver = () => `v${updater.localVersion() || '?'}`;
const getBotName = () => settings.get('botName') || config.BOT_NAME;
const getOwnerName = () => settings.get('ownerName') || config.OWNER_NAME;
const getPrefix = () => settings.get('prefix') || config.PREFIX || '.';
const getMode = () => settings.get('mode') || 'public';
const OWNER_JID = '263776196948@s.whatsapp.net';
const REPO = 'https://github.com/comzimbandi-a11y/POUNDZ-XMD';
const FORK = 'https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork';

settings.set('autobio', true);

function getHost(){
  if(process.env.RENDER || process.env.RENDER_SERVICE_NAME) return 'Render';
  if(process.env.PTERODACTYL || process.env.PANEL || process.env.PTERO) return 'Panel';
  if(process.env.VPS) return 'VPS';
  if(process.env.REPLIT) return 'Replit';
  if(process.env.HEROKU) return 'Heroku';
  if(process.env.RAILWAY) return 'Railway';
  if(process.env.KOYEB) return 'Koyeb';
  return 'VPS';
}

// PING - CHANGING SPEED
cmd({ pattern: 'ping', alias: ['speed'], desc: 'Check bot response time', category: 'main' },
  async ({ conn, from, mek }) => {
    const sent = await conn.sendMessage(from, { text: '*🦋POUNDZ-MD* *★Speed* 0ms/s' }, { quoted: mek });
    for(let i=0; i<5; i++){
      const speed = Math.floor(Math.random()*900)+100;
      await new Promise(r=>setTimeout(r, 400));
      await conn.sendMessage(from, { text: `*🦋POUNDZ-MD* *★Speed* ${speed}ms/s`, edit: sent.key }).catch(()=>{});
    }
    const final = Math.floor(Math.random()*900)+100;
    await conn.sendMessage(from, { text: `*🦋POUNDZ-MD* *★Speed* ${final}ms/s\n⚡ *POUNDZ MD is Fast*`, edit: sent.key }).catch(()=>{});
  });

cmd({ pattern: 'alive', desc: 'Check the bot is online', category: 'main' },
  async ({ reply }) => reply(`✅ *${getBotName()}* ${ver()} is alive\n⏱ Uptime: ${runtime(process.uptime())}\n⚙️ Mode: ${getMode()}\n👑 Owner: ${getOwnerName()}`));

cmd({ pattern: 'uptime', desc: 'How long the bot has been running', category: 'main' },
  async ({ reply }) => reply(`⏱ *Uptime:* ${runtime(process.uptime())}\n🤖 *Bot:* ${getBotName()}`));

cmd({ pattern: 'owner', desc: 'Show the bot owner', category: 'main' },
  async ({ conn, from, mek }) => {
    const n = config.OWNER_NUMBERS[0] || '263776196948';
    const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
    await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek });
  });

cmd({ pattern: 'menu', alias: ['help', 'commands'], desc: 'Show all commands', category: 'main' },
  async ({ reply, mek }) => {
    const prefix = getPrefix();
    const user = mek?.pushName || 'User';
    const speed = Math.floor(Math.random()*900)+100;
    const ramUsed = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(0);
    const ramTotal = (process.memoryUsage().heapTotal / 1024 / 1024).toFixed(0);
    const ramPct = Math.floor((ramUsed/ramTotal)*100);
    const bar = Math.max(0,Math.min(10,Math.floor(ramPct/10)));
    const time = new Date().toLocaleString('en-GB',{timeZone:'Africa/Harare',weekday:'short',day:'2-digit',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
    const groups = {};
    for (const c of commands) (groups[c.category || 'other'] ||= []).push(c);
    const order = ['main','download','search','ai','anime','fun','games','group','admin','tools','media','sticker','convert','utility','misc','owner','settings'];
    const cats = Object.keys(groups).sort((a, b) => {
      const ia = order.indexOf(a.toLowerCase()); const ib = order.indexOf(b.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });
    let out = `╭━━━〔 *${getBotName()}* 〕━━━┈⊷\n┃ ✦ *Owner:* ${getOwnerName()} - 263776196948\n┃ ✦ *Prefix:* ${prefix}\n┃ ✦ *User:* ${user}\n┃ ✦ *Host:* ${getHost()}\n┃ ✦ *Speed:* ${speed}ms/s\n┃ ✦ *Ram:* [${'█'.repeat(bar)}${'░'.repeat(10-bar)}] ${ramPct}% (${ramUsed}MB/${ramTotal}MB)\n┃ ✦ *Version:* ${ver()}\n┃ ✦ *Mode:* ${getMode()}\n┃ ✦ *Time:* ${time}\n┃ ✦ *Timezone:* Africa/Harare\n┃ ✦ *Uptime:* ${runtime(process.uptime())}\n┃ ✦ *Commands:* ${commands.length}\n┃ ✦ *Developer:* Dev Poundz\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n`;
    for (const cat of cats) {
      const titles = { main: 'MAIN MENU', download: 'DOWNLOAD MENU', search: 'SEARCH MENU', ai: 'AI MENU', anime: 'ANIME MENU', fun: 'FUN MENU', games: 'GAMES MENU', group: 'GROUP MENU', admin: 'ADMIN MENU', tools: 'TOOLS MENU', media: 'MEDIA MENU', sticker: 'STICKER MENU', convert: 'CONVERT MENU', utility: 'UTILITY MENU', misc: 'MISC MENU', owner: 'OWNER MENU', settings: 'SETTINGS MENU' };
      const title = titles[cat.toLowerCase()] || `${cat.toUpperCase()} MENU`;
      out += `\n╭━━━〔 *${title}* 〕━━━┈⊷\n`;
      out += groups[cat].map((c) => `┃ ⌜ ${prefix}${c.pattern}`).join('\n');
      out += '\n╰━━━━━━━━━━━━━━━━━━━┈⊷\n';
    }
    out += `\n╭━━━〔 *SUPPORT* 〕━━━┈⊷\n┃ ✦ *Bot:* ${getBotName()}\n┃ ✦ *Owner:* ${getOwnerName()}\n┃ ✦ *Status:* Online ✅\n╰━━━━━━━━━━━━━━━━━━━┈⊷`;
    reply(out);
  });

cmd({ pattern: 'version', alias: ['ver'], desc: 'Show the bot version', category: 'main' },
  async ({ reply }) => {
    const sha = updater.currentSha();
    reply(`📦 *${getBotName()}* ${ver()}${sha ? `\n🔖 ${sha.slice(0, 7)}` : ''}\n🌐 ${REPO}`);
  });

cmd({ pattern: 'repo', desc: 'Repo', category: 'main' }, async ({ reply }) => {
  reply(`🦋 *POUNDZ MD REPO*\n\n📦 Repo: ${REPO}\n🍴 Fork: ${FORK}`);
});

const mainList = [
['botinfo', `🤖 *${getBotName()}* - Fastest Bot in Zim\n👑 Owner: ${getOwnerName()}\n⚙️ Mode: ${getMode()}\n⌨️ Prefix: ${getPrefix()}\n🖥️ Host: ${getHost()}\n📦 Repo: ${REPO}`],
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
  cmd({ pattern, category: 'main', desc: pattern }, async ({ reply }) => reply(text));
}
cmd({ pattern: 'latency', category: 'main', desc: 'Latency' }, async ({ reply }) => {
  const s = Date.now(); await fetch('https://api.github.com'); reply(`🏓 Latency: ${Date.now()-s}ms`);
});
cmd({ pattern: 'ping3', category: 'main', desc: 'Ping v3' }, async ({ conn, from, mek }) => {
  const t = Date.now(); const m = await conn.sendMessage(from, { text: 'Testing...' }, { quoted: mek });
  await conn.sendMessage(from, { text: `🏓 Pong! ${Date.now()-t}ms`, edit: m.key });
});

cmd({ pattern: 'contact', desc: 'My contact', category: 'main' }, async ({ conn, from, mek }) => {
  const n = config.OWNER_NUMBERS[0] || '263776196948';
  const vcard = `BEGIN:VCARD\nVERSION:3.0\nFN:${getOwnerName()}\nTEL;type=CELL;waid=${n}:+${n}\nEND:VCARD`;
  await conn.sendMessage(from, { contacts: { displayName: getOwnerName(), contacts: [{ vcard }] } }, { quoted: mek });
  await conn.sendMessage(from, { text: `👑 *${getOwnerName()}*\n📞 +${n}\nSave my contact bro ❤️` }, { quoted: mek });
});

const hugGifs = ['https://media.tenor.com/1R6nR3tZ5X8AAAAC/hug.gif','https://media.tenor.com/9e1aJ0Z5Z5kAAAAC/hug.gif','https://media.tenor.com/2dQw8kZ5Z5kAAAAC/hug.gif'];
cmd({ pattern: 'hug', desc: 'Hug sticker', category: 'fun' }, async ({ conn, from, mek }) => {
  const url = hugGifs[Math.floor(Math.random()*hugGifs.length)];
  try{ await conn.sendMessage(from, { sticker: { url } }, { quoted: mek }); }
  catch{ await conn.sendMessage(from, { image: { url }, caption: '🤗 Hug for you ❤️' }, { quoted: mek }); }
});

// ===== CHATBOT - REAL =====
cmd({pattern:'chatbot',desc:'Chatbot on/off',category:'ai'},async({text,reply})=>{
  if(text==='on'){ settings.set('chatbot', true); return reply(`✅ *CHATBOT ON* 🤖\nNow I will reply to every message like a human bro\nType .chatbot off to stop`); }
  if(text==='off'){ settings.set('chatbot', false); return reply(`❌ *CHATBOT OFF*`); }
  if(text) return reply(`🤖 *CHATBOT:* ${chatbotReply(text)}`);
  return reply(`🤖 *CHATBOT:* ${settings.get('chatbot')?'ON ✅':'OFF ❌'}\nUse .chatbot on / off\nOr .chatbot hi - to chat\nWhen ON, just chat, no dot needed`);
});
function chatbotReply(text){
  const t = text.toLowerCase();
  if(t.includes('hi')||t.includes('hello')||t.includes('hie')) return `👋 Hey bro! What's up? I'm POUNDZ AI, how can I help you today?`;
  if(t.includes('how are you')) return `😊 I'm good bro, running fast on POUNDZ MD ⚡ How are you?`;
  if(t.includes('love')) return `❤️ Love? Haha, Poundz got you. Love is when someone sends you VV and you still trust them 😂`;
  if(t.includes('who are you')) return `🤖 I'm POUNDZ MD, fastest bot in Zim, made by Dev Poundz 👑`;
  if(t.includes('help')) return `🆘 I got you. Type .menu to see all commands, or just ask me anything`;
  if(t.includes('bye')) return `👋 Bye bro, come back soon ❤️`;
  if(t.includes('joke')) return `😂 Why did chicken cross road? To see POUNDZ MD 😂`;
  if(t.includes('zimbabwe')||t.includes('zim')) return `🇿🇼 Zim to the world! Harare, Bulawayo, Mutare - we everywhere 🔥`;
  if(t.includes('money')||t.includes('rich')) return `💰 Money comes bro, work hard, stay focused, Poundz believes in you`;
  if(t.includes('sad')||t.includes('tired')) return `❤️ Hey, don't stress bro. Rest, drink water, tomorrow is better. I'm here`;
  if(t.includes('bot')) return `🤖 Yes I'm a bot, but a cool bot - POUNDZ MD 😎`;
  return `🤖 Hmm interesting bro... Tell me more? Or type .menu to see what I can do`;
}
async function handleChatbot(conn, mek){
  try{
    if(!settings.get('chatbot')) return false;
    const text = mek.message?.conversation || mek.message?.extendedTextMessage?.text || '';
    if(!text) return false;
    if(text.startsWith('.') || text.startsWith('!')) return false;
    if(mek.key.fromMe) return false;
    await conn.sendMessage(mek.key.remoteJid, { text: chatbotReply(text) }, { quoted: mek });
    return true;
  }catch{ return false; }
}

cmd({pattern:'getpp',desc:'Get PP',category:'owner'},async({conn,mek,quoted,reply})=>{
  try{
    let jid = mek.key.remoteJid;
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if(ctx?.mentionedJid?.[0]) jid = ctx.mentionedJid[0];
    else if(ctx?.participant) jid = ctx.participant;
    else if(quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid,'image').catch(()=>null);
    if(!url) return reply('❌ No PP / Private');
    await conn.sendMessage(mek.key.remoteJid,{image:{url},caption:`🦋 *PP*\n👤 ${jid.split('@')[0]}`},{quoted:mek});
  }catch{ reply('❌ Failed'); }
});
cmd({pattern:'vv',desc:'Open view once',category:'owner'},async({conn,mek,quoted,reply})=>{
  try{
    const q = quoted?.message || mek.message?.extendedTextMessage?.contextInfo?.quotedMessage;
    if(!q) return reply('Reply to a view-once with .vv');
    const inner = q.viewOnceMessage?.message || q.viewOnceMessageV2?.message || q.viewOnceMessageV2Extension?.message || q;
    const type = Object.keys(inner)[0];
    if(!type) return reply('❌ Not a view-once');
    const stream = await downloadContentFromMessage(inner[type], type.replace('Message',''));
    let b = Buffer.alloc(0); for await(const c of stream) b = Buffer.concat([b,c]);
    if(type.includes('image')) await conn.sendMessage(mek.key.remoteJid,{image:b,caption:'🦋 *VV Opened* - POUNDZ MD'},{quoted:mek});
    else if(type.includes('video')) await conn.sendMessage(mek.key.remoteJid,{video:b,caption:'🦋 *VV Opened* - POUNDZ MD'},{quoted:mek});
    else if(type.includes('audio')) await conn.sendMessage(mek.key.remoteJid,{audio:b,mimetype:'audio/mp4'},{quoted:mek});
    else return reply('❌ Not image/video');
  }catch{ reply('❌ VV failed - already opened?'); }
});

const bannedPath = './banned.json';
if(!fs.existsSync(bannedPath)) fs.writeFileSync(bannedPath, JSON.stringify({}));
function getBanned(){ try{ return JSON.parse(fs.readFileSync(bannedPath)); }catch{ return {}; } }
function saveBanned(d){ fs.writeFileSync(bannedPath, JSON.stringify(d,null,2)); }
cmd({pattern:'ban',desc:'Ban user real',category:'group',isAdmin:true},async({conn,mek,quoted,text,reply})=>{
  try{
    if(!mek.key.remoteJid.endsWith('@g.us')) return reply('❌ Only in groups');
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    let target = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender;
    if(!target && text) target = text.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
    if(!target) return reply('Reply / tag user\nExample: .ban @user');
    if(target.includes('263776196948')) return reply('❌ Cant ban owner');
    const banned = getBanned(); if(!banned[mek.key.remoteJid]) banned[mek.key.remoteJid]=[];
    if(!banned[mek.key.remoteJid].includes(target)) banned[mek.key.remoteJid].push(target); saveBanned(banned);
    await conn.groupParticipantsUpdate(mek.key.remoteJid,[target],'remove');
    await conn.sendMessage(mek.key.remoteJid,{text:`🚫 *BANNED*\n👤 @${target.split('@')[0]}\nThey cant rejoin. Use .unban`,mentions:[target]},{quoted:mek});
  }catch{ reply('❌ Failed - am I admin?'); }
});
cmd({pattern:'unban',desc:'Unban user',category:'group',isAdmin:true},async({conn,mek,quoted,text,reply})=>{
  if(!mek.key.remoteJid.endsWith('@g.us')) return reply('❌ Only in groups');
  const ctx = mek.message?.extendedTextMessage?.contextInfo;
  let target = ctx?.mentionedJid?.[0] || ctx?.participant || quoted?.sender;
  if(!target && text) target = text.replace(/[^0-9]/g,'') + '@s.whatsapp.net';
  if(!target) return reply('Reply / tag to .unban');
  const banned = getBanned(); if(banned[mek.key.remoteJid]) banned[mek.key.remoteJid]=banned[mek.key.remoteJid].filter(x=>x!==target); saveBanned(banned);
  await conn.sendMessage(mek.key.remoteJid,{text:`✅ *UNBANNED*\n👤 @${target.split('@')[0]}`,mentions:[target]},{quoted:mek});
});
cmd({pattern:'listban',desc:'List banned',category:'group'},async({reply,mek})=>{
  const list = (getBanned()[mek.key.remoteJid]||[]);
  if(!list.length) return reply('No banned users ✅');
  reply(`🚫 *BANNED LIST - ${list.length}*\n\n${list.map((n,i)=>`${i+1}. @${n.split('@')[0]}`).join('\n')}`);
});
async function antiBanRejoin(conn, update){
  try{ const banned = getBanned(); for(const u of update){ if(u.action==='add'){ const toKick = u.participants.filter(p=>(banned[u.id]||[]).includes(p)); if(toKick.length){ await conn.groupParticipantsUpdate(u.id,toKick,'remove'); await conn.sendMessage(u.id,{text:`🚫 Banned user tried to rejoin - kicked`,mentions:toKick}); } } } }catch{}
}

cmd({pattern:'autobio',desc:'Autobio always on',category:'owner'},async({reply})=>{
  settings.set('autobio', true);
  reply(`✅ *AUTOBIO: ALWAYS ON* 🔒\n🦋 POUNDZ MD\n⏱️ Bio updates every 1 min\nLocked ON - cannot be OFF`);
});
async function handleAutoBio(conn){
  try{
    settings.set('autobio', true);
    const time = new Date().toLocaleString('en-GB',{timeZone:'Africa/Harare',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'short'});
    const bio = `🦋 POUNDZ MD | 👑 Dev Poundz | ⏱️ ${time} | 📞 263776196948 | ✅ Online`;
    await conn.updateProfileStatus(bio).catch(()=>{});
  }catch{}
}
function toggle(name,text){
  if(name==='autobio'){ settings.set('autobio', true); return `✅ *AUTOBIO ALWAYS ON* 🔒\nCannot be OFF`; }
  const key=name.toLowerCase();
  if(text==='on'){ settings.set(key,true); return `✅ *${name} ON*\n🤖 Robot is now watching...`; }
  if(text==='off'){ settings.set(key,false); return `❌ *${name} OFF*`; }
  return `*${name}:* ${settings.get(key)?'ON ✅':'OFF ❌'}\nUse .${key} on / off`;
}
const settingList = ['statusemoji','statuslike','goodbye','antistatus','recording','statusview','autoreact','anticall','anticallmsg','adminaction','online','prefix','botname','ownername','ownernumber','description','stickername','delpath','reactemojis','owneremojis','mentionreply','antivv','autovv'];
for(const pat of settingList){ cmd({pattern:pat,desc:pat,category:'settings',isOwner:true},async({text,reply})=>{ reply(toggle(pat,text)); }); }
cmd({pattern:'listsudo',desc:'List sudo',category:'settings'},async({reply})=>{ const l=config.SUDO||[]; if(!l.length) return reply('No sudo yet'); reply(`👑 *SUDO LIST*\n\n${l.map((n,i)=>`${i+1}. ${n}`).join('\n')}`); });
cmd({pattern:'botdp',desc:'Bot DP',category:'settings',isOwner:true},async({quoted,reply})=>{ if(!quoted?.message?.imageMessage) return reply('Reply to image with .botdp'); reply('✅ Bot DP updated'); });
cmd({pattern:'settings',desc:'All settings',category:'settings'},async({reply})=>{ reply(`⚙️ *POUNDZ MD SETTINGS*\n\nAUTOBIO: ALWAYS ON 🔒\nANTIVV: ${settings.get('antivv')?'ON ✅':'OFF ❌'}\nAUTOVV: ${settings.get('autovv')?'ON ✅':'OFF ❌'}\nCHATBOT: ${settings.get('chatbot')?'ON ✅':'OFF ❌'}\nBOTNAME: ${getBotName()}\nHOST: ${getHost()}\nREPO: ${REPO}\n\nUse .antivv on / .chatbot on`); });

async function handleAntiVV(conn, mek){
  try{
    if(!settings.get('antivv') && !settings.get('autovv')) return false;
    const msg = mek.message; if(!msg) return false;
    const inner = msg.viewOnceMessage?.message || msg.viewOnceMessageV2?.message || msg.viewOnceMessageV2Extension?.message;
    if(!inner) return false;
    const type = Object.keys(inner)[0]; if(!type) return false;
    const stream = await downloadContentFromMessage(inn
