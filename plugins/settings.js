// plugins/settings.js - FINAL STRONG - 33 settings + API HEALTH - NOT download.js
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const axios = require('axios');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { fx } = require('../lib/effects');
const { num } = require('../lib/utils');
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
// ✅ STRONG OWNER - bot + setowner BOTH work
const getOwnerNum = (ctx) => num(ctx.conn?.user?.id || '') || settings.get('ownerNumber') || '';
const getAllOwners = (ctx) => [num(ctx.conn?.user?.id || ''), settings.get('ownerNumber')].filter(Boolean).map(n => num(n));
const OWNER_REPLY = fx('📛 OWNER ONLY', 'I only listen to my Boss - Dev Poundz 🦋') + FOOTER;
const isOwner = (ctx) => { if (ctx.isOwner === true) return true; if (ctx.mek?.key?.fromMe) return true; const sender = num(ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || ''); return sender && getAllOwners(ctx).includes(sender); };
const SET_REACTS = { setpp: '📸', setbotname: '🤖', bot: '🤖', setprefix: '⌨️', mode: '⚙️', autobio: '📝', antivv: '👁️', antidelete: '👁️', antidel: '👁️', autostatus: '📱', autotyping: '⌨️', autorecord: '🎙️', autorecording: '🎙️', chatbot: '🤖', setowner: '👑', setstatus: '📝', clearsession: '🧹', restart: '🔄', shutdown: '💤', update: '🔄', settings: '⚙️', anticall: '📵', alwaysonline: '🟢', autoread: '👁️', autoreadstatus: '👁️', antispam: '🛡️', welcome: '👋', goodbye: '👋', autoblock: '🚫', antitag: '🏷️', antibadword: '🤬', setstickerpack: '🎨', setsticker: '🎨', settimezone: '🕑', setfooter: '✍️', apistatus: '📡', apitest: '📡' };
function safe(fn) {
  return async (args) => {
    try { const emoji = SET_REACTS[(args.name || '').toLowerCase()] || '⚙️'; await args.conn.sendMessage(args.from, { react: { text: emoji, key: args.mek.key } }).catch(() => {}); } catch {}
    try { await fn(args); } catch (e) { console.log('[POUNDZ] settings failed:', e.message); try { await args.reply(fx('😭 FAILED', 'Gomen, bro... failed. Try again') + FOOTER); } catch {} }
  };
}
const getArg = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getArgLow = (ctx) => getArg(ctx).toLowerCase();
const isOnArg = (a) => a === 'on' || a === 'true' || a === '1' || a === 'yes';
const isOffArg = (a) => a === 'off' || a === 'false' || a === '0' || a === 'no';
const toggleReply = (name, emoji, on, onText, offText) => fx(`${emoji} ${name} ${on ? 'ON ✅' : 'OFF ❌'}`, on ? onText : offText) + FOOTER;
async function downloadBuf(msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
const checkOwner = (ctx) => { if (!isOwner(ctx)) { ctx.reply(OWNER_REPLY); return false; } return true; };
function toggleCmd(pattern, key, emoji, title, onText, offText, aliases = []) {
  cmd({ pattern, alias: aliases, desc: `${title} on/off`, category: 'settings' }, safe(async (ctx) => {
    const { reply } = ctx; if (!checkOwner(ctx)) return;
    const a = getArgLow(ctx);
    if (!isOnArg(a) && !isOffArg(a)) return reply(fx(`${emoji} ${title}`, `Current: ${settings.get(key) ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .${pattern} on / off`) + FOOTER);
    settings.set(key, isOnArg(a));
    return reply(toggleReply(title, emoji, isOnArg(a), onText, offText));
  }));
}
// ✅ FIXED setpp - uses ctx.quoted, not mek.message
cmd({ pattern: 'setpp', desc: 'Set bot profile pic - reply to image', category: 'settings' }, safe(async (ctx) => {
  const { conn, mek, reply, quoted } = ctx; if (!checkOwner(ctx)) return;
  const qMsg = quoted?.message || null;
  const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
  const imgMsg = qMsg?.imageMessage || ctxInfo?.quotedMessage?.imageMessage || mek?.message?.imageMessage;
  if (!imgMsg) return reply(fx('📸 SETPP', 'Baka! Reply to an image, bro\n\n1. Send / reply to image\n2. Type .setpp') + FOOTER);
  await reply(fx('👀 SETPP', 'Chotto matte... changing my pic, bro 🔥') + FOOTER);
  const buf = await downloadBuf(imgMsg, 'image');
  await conn.updateProfilePicture(conn.user.id, buf);
  return reply(fx('📸 PROFILE PIC CHANGED', 'Kawaii new look, ne? 😤') + FOOTER);
}));
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const name = getArg(ctx); if (!name) return reply(fx('🤖 SETBOTNAME', `Usage: .setbotname POUNDZ-MD\nCurrent: ${settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD'}`) + FOOTER);
  settings.set('botName', name); config.BOT_NAME = name;
  try { await conn.updateProfileName(name); } catch {}
  return reply(fx('🤖 BOT NAME CHANGED', `New name: ${name}\n\nSugoi, bro!`) + FOOTER);
}));
cmd({ pattern: 'bot', desc: 'Bot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('🤖 BOT', `Current: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n\nUsage:\n.bot on - wake me up\n.bot off - make me sleep`) + FOOTER);
  settings.set('botOff', isOffArg(a));
  return reply(toggleReply('BOT', '🤖', isOnArg(a), 'I am awake, bro! Dattebayo! 😤', 'Oyasumi... I am sleeping now, bro 💤'));
}));
cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const p = getArg(ctx); if (!p) return reply(fx('⌨️ SETPREFIX', `Usage: .setprefix .\nCurrent: ${settings.get('prefix') || '.'}`) + FOOTER);
  settings.set('prefix', p);
  return reply(fx('⌨️ PREFIX CHANGED', `New prefix: ${p}\nExample: ${p}ping`) + FOOTER);
}));
cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a !== 'public' && a !== 'private') return reply(fx('⚙️ MODE', `Current: ${settings.get('mode') || 'public'}\n\nUsage:\n.mode public - everyone can use me\n.mode private - only Boss can use me`) + FOOTER);
  settings.set('mode', a);
  return reply(fx('⚙️ MODE CHANGED', `MODE: ${a.toUpperCase()}\n\nSugoi, bro!`) + FOOTER);
}));
toggleCmd('autobio', 'autobio', '📝', 'AUTOBIO', 'My bio will update with time, sugoi!', 'Bio will stay same, bro.');
toggleCmd('antivv', 'antivv', '👁️', 'ANTIVV', 'NANI?! No VV can hide now 😤', 'VV will stay hidden, bro.');
// ✅ STRONG antidelete - on / dm / chat / off
cmd({ pattern: 'antidelete', alias: ['antidel'], desc: 'Antidelete on/dm/chat/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a === 'dm') { settings.set('antidelete', 'dm'); return reply(fx('👁️ ANTIDELETE DM ✅', 'Deleted msgs will go to YOUR DM ✅') + FOOTER); }
  if (a === 'chat') { settings.set('antidelete', 'chat'); return reply(fx('👁️ ANTIDELETE CHAT ✅', 'Deleted msgs will resend in same chat ✅') + FOOTER); }
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('👁️ ANTIDELETE', `Current: ${settings.get('antidelete') || 'OFF ❌'}\n\nUsage:\n.antidelete on\n.antidelete dm\n.antidelete chat\n.antidelete off`) + FOOTER);
  settings.set('antidelete', isOnArg(a) ? 'chat' : false);
  return reply(toggleReply('ANTIDELETE', '👁️', isOnArg(a), 'NANI?! No one can delete now 😤', 'Antidelete is off, bro.'));
}));
toggleCmd('autostatus', 'autostatus', '📱', 'AUTOSTATUS', 'I will view status automatically, bro!', 'I will stop viewing status.');
toggleCmd('autotyping', 'autotyping', '⌨️', 'AUTOTYPING', 'Bot will now show typing...', 'Bot will stop showing typing...');
toggleCmd('autorecord', 'autorecord', '🎙️', 'AUTORECORD', 'Bot will now show recording...', 'Bot will stop showing recording...', ['autorecording']);
toggleCmd('chatbot', 'chatbot', '🤖', 'CHATBOT', 'I will chat with everyone now, sugoi!', 'I will only reply to commands now.');
toggleCmd('anticall', 'anticall', '📵', 'ANTICALL', 'I will reject all calls ✅', 'Calls will ring normally.');
toggleCmd('alwaysonline', 'alwaysOnline', '🟢', 'ALWAYS ONLINE', 'Bot will stay ONLINE always ✅', 'Bot will go offline when idle.');
toggleCmd('autoread', 'autoread', '👁️', 'AUTOREAD', 'Bot will mark messages as read ✅', 'Bot will not mark as read.');
toggleCmd('autoreadstatus', 'autoreadstatus', '👁️', 'AUTOREAD STATUS', 'Bot will read all statuses ✅', 'Bot will not read statuses.');
toggleCmd('antispam', 'antispam', '🛡️', 'ANTISPAM', 'Spam msgs will be deleted in groups ✅', 'Antispam off.');
// ✅ NO .antilink here - lives ONLY in group.js, duplicate was causing "Something went wrong"
toggleCmd('welcome', 'welcome', '👋', 'WELCOME (GLOBAL)', 'Welcome ON for all groups ✅', 'Welcome off globally.');
toggleCmd('goodbye', 'goodbye', '👋', 'GOODBYE (GLOBAL)', 'Goodbye ON for all groups ✅', 'Goodbye off globally.');
toggleCmd('autoblock', 'autoblock', '🚫', 'AUTOBLOCK', 'Bot will auto-block spam callers ✅', 'Autoblock off.');
toggleCmd('antitag', 'antitag', '🏷️', 'ANTITAG', 'Mass-tag / hidetag will be blocked ✅', 'Antitag off.');
toggleCmd('antibadword', 'antibadword', '🤬', 'ANTIBADWORD', 'Bad words deleted in groups ✅', 'Antibadword off.');
cmd({ pattern: 'setowner', desc: 'Change owner number', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const n = getArg(ctx).replace(/[^0-9]/g, ''); if (!n) return reply(fx('👑 SETOWNER', `Usage: .setowner 263776196948\nCurrent Boss: +${getOwnerNum(ctx)}\nExtra Owner: +${settings.get('ownerNumber') || 'none'}`) + FOOTER);
  settings.set('ownerNumber', n);
  return reply(fx('👑 BOSS CHANGED', `New Extra Boss: +${n}\n\nBot number is ALWAYS owner too ✅\nNow BOTH numbers can use owner cmds.`) + FOOTER);
}));
cmd({ pattern: 'setstatus', desc: 'Set bot bio', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const bio = getArg(ctx); if (!bio) return reply(fx('📝 SETSTATUS', 'Usage: .setstatus I am POUNDZ-MD, fastest in Zim') + FOOTER);
  await conn.updateProfileStatus(bio).catch(() => {});
  settings.set('bio', bio);
  return reply(fx('📝 BIO CHANGED', `New bio: ${bio}`) + FOOTER);
}));
cmd({ pattern: 'setstickerpack', alias: ['setsticker'], desc: 'Set sticker pack name', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(fx('🎨 STICKER PACK', `Current: ${settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD'}\nUsage: .setstickerpack POUNDZ`) + FOOTER);
  settings.set('stickerPack', v); config.STICKER_PACK = v;
  return reply(fx('🎨 STICKER PACK CHANGED', `New pack: ${v}`) + FOOTER);
}));
cmd({ pattern: 'settimezone', desc: 'Set timezone', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(fx('🕑 TIMEZONE', `Current: ${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'}\nUsage: .settimezone Africa/Harare`) + FOOTER);
  settings.set('timezone', v); config.TIME_ZONE = v;
  return reply(fx('🕑 TIMEZONE CHANGED', `New timezone: ${v}`) + FOOTER);
}));
cmd({ pattern: 'setfooter', desc: 'Set custom footer', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(fx('✍️ FOOTER', `Current: ${settings.get('footer') || 'Default POUNDZ footer'}\nUsage: .setfooter Powered by Poundz`) + FOOTER);
  settings.set('footer', v);
  return reply(fx('✍️ FOOTER CHANGED', `New footer: ${v}`) + FOOTER);
}));
// ✅ NEW STRONG - API HEALTH CHECK - proves bot is strong
cmd({ pattern: 'apistatus', alias: ['apitest'], desc: 'Test all strong APIs live', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(fx('📡 API STATUS', 'Testing STRONG APIs... wait 5s 🔥') + FOOTER);
  const tests = [
    ['NexusBot YT', 'https://api.nexusbot.qzz.io/api/downloader/ytsearch?query=faded'],
    ['DavidCyril YT', 'https://apis.davidcyriltech.my.id/search/youtube?query=faded'],
    ['TikWM TikTok', 'https://tikwm.com/api/?url=https://www.tiktok.com/@tiktok/video/1'],
    ['NexusBot FB', 'https://api.nexusbot.qzz.io/api/downloader/facebook?url=https://www.facebook.com/reel/1'],
    ['DavidCyril APK', 'https://apis.davidcyriltech.my.id/download/apk?appName=whatsapp'],
    ['Invidious YT', 'https://yt.chocolatemoo53.com/api/v1/search?q=faded&type=video'],
  ];
  let out = `📡 *POUNDZ-MD API HEALTH*\n\n`;
  for (const [name, url] of tests) {
    const t = Date.now();
    try { await axios.get(url, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } }); out += `✅ ${name} - ${Date.now() - t}ms\n`; }
    catch (e) { out += `❌ ${name} - ${e?.response?.status || 'timeout'}\n`; }
  }
  let playDl = '❌ NOT INSTALLED';
  try { require('play-dl'); playDl = '✅ INSTALLED'; } catch {}
  out += `\n🎵 play-dl (STRONG, no API): ${playDl}\n`;
  out += `\nIf 1 API is ❌, bot auto-falls back to next - still STRONG ✅`;
  return reply(out + FOOTER);
}));
cmd({ pattern: 'clearsession', desc: 'Clear session', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const how = HOST === 'Render' ? 'Render Dashboard > Service > Shell > rm -rf session, then Manual Deploy' : HOST === 'Panel' ? 'Panel > File Manager > delete session folder, then Restart' : 'Delete session folder and restart';
  return reply(fx('🧹 CLEARSESSION', `Host detected: ${HOST} ✅\n\n${how}\n\nDo not do this unless bot is stuck, bro.`) + FOOTER);
}));
cmd({ pattern: 'restart', desc: 'Restart bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(fx('🔄 RESTARTING', `Host: ${HOST}\nMatte, bro... I will be back in seconds! 😤`) + FOOTER);
  setTimeout(() => { process.exit(0); }, 1000);
}));
cmd({ pattern: 'shutdown', desc: 'Shutdown bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(fx('💤 SHUTTING DOWN', 'Oyasumi, bro...') + FOOTER);
  setTimeout(() => { process.exit(0); }, 1000);
}));
cmd({ pattern: 'update', desc: 'Update bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const how = HOST === 'Render' ? 'Render will auto-pull from GitHub on Manual Deploy' : HOST === 'Panel' ? 'Panel: Pull / Git Pull, or Auto Update ON will pull from GitHub' : 'git pull + restart';
  await reply(fx('🔄 UPDATE', `Host: ${HOST} ✅\n\n${how}\nRepo: https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork`) + FOOTER);
}));
cmd({ pattern: 'settings', desc: 'Show all settings - REAL values', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const s = (k) => settings.get(k) ? 'ON ✅' : 'OFF ❌';
  const all = settings.all ? settings.all() : {};
  let playDl = '❌'; try { require('play-dl'); playDl = '✅'; } catch {}
  return reply(fx('⚙️ SETTINGS, BRO!', `📸 Setpp: reply to image + .setpp\n🤖 BotName: ${settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD'}\n🤖 Bot: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n⌨️ Prefix: ${settings.get('prefix') || '.'}\n⚙️ Mode: ${settings.get('mode') || 'public'}\n🖥️ Host: ${HOST} - Auto Detected ✅\n📡 play-dl STRONG: ${playDl} | Use .apistatus to test APIs\n📝 Autobio: ${s('autobio')}\n👁️ Antivv: ${s('antivv')}\n👁️ Antidelete: ${settings.get('antidelete') || 'OFF ❌'}\n❤️ Autoreact: ${s('autoreact')}\n📱 Autostatus: ${s('autostatus')}\n⌨️ Autotyping: ${s('autotyping')}\n🎙️ Autorecord: ${s('autorecord')}\n🤖 Chatbot: ${s('chatbot')}\n📵 Anticall: ${s('anticall')}\n🟢 AlwaysOnline: ${s('alwaysOnline')}\n👁️ Autoread: ${s('autoread')}\n👁️ AutoreadStatus: ${s('autoreadstatus')}\n🛡️ Antispam: ${s('antispam')}\n🔗 Antilink: use .antilink in group (group.js)\n👋 Welcome (global): ${s('welcome')}\n👋 Goodbye (global): ${s('goodbye')}\n🚫 Autoblock: ${s('autoblock')}\n🏷️ Antitag: ${s('antitag')}\n🤬 Antibadword: ${s('antibadword')}\n🎨 StickerPack: ${settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD'}\n🕑 Timezone: ${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'}\n👑 Boss: +${getOwnerNum(ctx)} | Extra: +${settings.get('ownerNumber') || 'none'}\n\nTotal stored keys: ${Object.keys(all).length}`) + FOOTER);
}));
console.log(`[POUNDZ] plugins/settings.js loaded - FINAL STRONG - 33 SETTINGS + API HEALTH - Host: ${HOST} - NO DUPLICATES`);
