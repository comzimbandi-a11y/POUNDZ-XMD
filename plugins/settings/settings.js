// plugins/settings/settings.js - FINAL - 34 settings + AUTOLIKESTATUS + KHAN API HEALTH
const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const axios = require('axios');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
let fx = null;
try { fx = require('../lib/effects').fx; } catch { fx = null; }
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
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const getBotNum = (ctx) => num(ctx.conn?.user?.id || '');
const getOwnerNum = (ctx) => settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : getBotNum(ctx);
const getAllOwners = (ctx) => [...new Set([getBotNum(ctx), settings.get('ownerNumber') ? num(settings.get('ownerNumber')) : null].filter(Boolean))];
const OWNER_REPLY = detailsBox('📛 OWNER ONLY', [`📛 I only listen to my Boss - Dev Poundz 🦋`, `🤖 Bot: POUNDZ-MD`, `👑 Owner Only Command`]);
const isOwner = (ctx) => { if (ctx.isOwner === true) return true; if (ctx.mek?.key?.fromMe) return true; const sender = num(ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || ''); return sender && getAllOwners(ctx).includes(sender); };
const SET_REACTS = { setpp: '📸', setbotname: '🤖', bot: '🤖', setprefix: '⌨️', mode: '⚙️', autobio: '📝', antivv: '👁️', antidelete: '👁️', antidel: '👁️', autostatus: '📱', autolikestatus: '❤️', autotyping: '⌨️', autorecord: '🎙️', autorecording: '🎙️', chatbot: '🤖', setowner: '👑', setstatus: '📝', clearsession: '🧹', restart: '🔄', shutdown: '💤', update: '🔄', settings: '⚙️', anticall: '📵', alwaysonline: '🟢', autoread: '👁️', autoreadstatus: '👁️', antispam: '🛡️', welcome: '👋', goodbye: '👋', autoblock: '🚫', antitag: '🏷️', antibadword: '🤬', setstickerpack: '🎨', setsticker: '🎨', settimezone: '🕑', setfooter: '✍️', apistatus: '📡', apitest: '📡' };
function safe(fn) {
  return async (args) => {
    try { const emoji = SET_REACTS[(args.name || '').toLowerCase()] || '⚙️'; await args.conn.sendMessage(args.from, { react: { text: emoji, key: args.mek.key } }).catch(() => {}); } catch {}
    try { await fn(args); } catch (e) { console.log('[POUNDZ] settings failed:', e.message); try { await args.reply(detailsBox('😭 FAILED', [`😭 Gomen, bro... failed. Try again`, `❌ Error: ${e.message}`])); } catch {} }
  };
}
const getArg = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getArgLow = (ctx) => getArg(ctx).toLowerCase();
const isOnArg = (a) => a === 'on' || a === 'true' || a === '1' || a === 'yes';
const isOffArg = (a) => a === 'off' || a === 'false' || a === '0' || a === 'no';
const toggleReply = (name, emoji, on, onText, offText) => detailsBox(`${emoji} ${name} ${on ? 'ON ✅' : 'OFF ❌'}`, [onText, `📊 Status: ${on ? 'ON ✅' : 'OFF ❌'}`, `⚙️ Setting: ${name}`]);
async function downloadBuf(msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
const checkOwner = (ctx) => { if (!isOwner(ctx)) { ctx.reply(OWNER_REPLY); return false; } return true; };
function toggleCmd(pattern, key, emoji, title, onText, offText, aliases = []) {
  cmd({ pattern, alias: aliases, desc: `${title} on/off`, category: 'settings' }, safe(async (ctx) => {
    const { reply } = ctx; if (!checkOwner(ctx)) return;
    const a = getArgLow(ctx);
    if (!isOnArg(a) && !isOffArg(a)) return reply(detailsBox(`${emoji} ${title}`, [`📊 Current: ${settings.get(key) ? 'ON ✅' : 'OFF ❌'}`, `⌨️ Usage: .${pattern} on / off`]));
    settings.set(key, isOnArg(a));
    return reply(toggleReply(title, emoji, isOnArg(a), onText, offText));
  }));
}
cmd({ pattern: 'setpp', desc: 'Set bot profile pic - reply to image', category: 'settings' }, safe(async (ctx) => {
  const { conn, mek, reply, quoted } = ctx; if (!checkOwner(ctx)) return;
  const qMsg = quoted?.message || null;
  const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
  const imgMsg = qMsg?.imageMessage || ctxInfo?.quotedMessage?.imageMessage || mek?.message?.imageMessage;
  if (!imgMsg) return reply(detailsBox('📸 SETPP', [`❌ Baka! Reply to an image, bro`, `1. Send / reply to image`, `2. Type .setpp`]));
  await reply(detailsBox('👀 SETPP', [`⏳ Chotto matte... changing my pic, bro 🔥`, `📸 Uploading...`]));
  const buf = await downloadBuf(imgMsg, 'image');
  await conn.updateProfilePicture(conn.user.id, buf);
  return reply(detailsBox('📸 PROFILE PIC CHANGED', [`✅ Profile Pic Changed ✅`, `🤖 Bot: +${getBotNum(ctx)}`, `📸 New Look: Kawaii 😤`]));
}));
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const name = getArg(ctx); if (!name) return reply(detailsBox('🤖 SETBOTNAME', [`⌨️ Usage: .setbotname POUNDZ-MD`, `📊 Current: ${settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD'}`]));
  const oldName = settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD';
  settings.set('botName', name); config.BOT_NAME = name;
  try { await conn.updateProfileName(name); } catch {}
  return reply(detailsBox('🤖 BOT NAME CHANGED', [`✅ New Name: ${name}`, `📊 Old Name: ${oldName}`, `🤖 Bot Updated ✅`]));
}));
cmd({ pattern: 'bot', desc: 'Bot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(detailsBox('🤖 BOT', [`📊 Current: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}`, `⌨️ Usage:`, `.bot on - wake me up`, `.bot off - make me sleep`]));
  settings.set('botOff', isOffArg(a));
  return reply(toggleReply('BOT', '🤖', isOnArg(a), 'I am awake, bro! Dattebayo! 😤', 'Oyasumi... I am sleeping now, bro 💤'));
}));
cmd({ pattern: 'setprefix', desc: 'Change prefix - none / . / .!', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const p = getArg(ctx); if (!p) return reply(detailsBox('⌨️ SETPREFIX', [`⌨️ Usage:`, `.setprefix none - No prefix, just type ping`, `.setprefix . - Only .`, `.setprefix .! - Both . and !`, `📊 Current: ${settings.get('prefix') || '.'}`]));
  if (p.toLowerCase() === 'none') { settings.set('prefix', ''); settings.set('prefixes', ['']); return reply(detailsBox('⌨️ PREFIX CHANGED', [`✅ New Prefix: NONE`, `💡 Now just type: ping, menu, alive`, `📊 No symbol needed!`])); }
  settings.set('prefix', p); settings.set('prefixes', p.split(''));
  return reply(detailsBox('⌨️ PREFIX CHANGED', [`✅ New Prefix: ${p}`, `💡 Example: ${p[0]}ping`, `📊 Symbols: ${p.split('').join(' , ')}`]));
}));
cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a !== 'public' && a !== 'private') return reply(detailsBox('⚙️ MODE', [`📊 Current: ${settings.get('mode') || 'public'}`, `⌨️ Usage:`, `.mode public - everyone can use me`, `.mode private - only Boss can use me`]));
  settings.set('mode', a);
  return reply(detailsBox('⚙️ MODE CHANGED', [`✅ MODE: ${a.toUpperCase()}`, `📊 Changed by: Owner`, `🦋 Sugoi, bro!`]));
}));
toggleCmd('antivv', 'antivv', '👁️', 'ANTIVV', 'NANI?! No VV can hide now 😤', 'VV will stay hidden, bro.');
cmd({ pattern: 'antidelete', alias: ['antidel'], desc: 'Antidelete on/dm/chat/both/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a === 'dm') { settings.set('antidelete', 'dm'); return reply(detailsBox('👁️ ANTIDELETE DM ✅', [`✅ Mode: DM`, `📩 Deleted msgs will go to YOUR DM ✅`])); }
  if (a === 'chat') { settings.set('antidelete', 'chat'); return reply(detailsBox('👁️ ANTIDELETE CHAT ✅', [`✅ Mode: CHAT`, `📩 Deleted msgs will resend in same chat ✅`])); }
  if (a === 'both') { settings.set('antidelete', 'both'); return reply(detailsBox('👁️ ANTIDELETE BOTH ✅', [`✅ Mode: BOTH`, `📩 Deleted msgs go to DM + CHAT ✅`, `🌍 Works in ALL chats - DM, Group, Channel, Status`])); }
  if (a === 'on') { settings.set('antidelete', 'both'); return reply(detailsBox('👁️ ANTIDELETE ON ✅', [`✅ Mode: BOTH`, `📩 Deleted msgs go to DM + CHAT ✅`])); }
  if (!isOnArg(a) && !isOffArg(a)) return reply(detailsBox('👁️ ANTIDELETE', [`📊 Current: ${settings.get('antidelete') || 'OFF ❌'}`, `⌨️ Usage:`, `.antidelete on - DM + Chat`, `.antidelete dm`, `.antidelete chat`, `.antidelete both`, `.antidelete off`]));
  settings.set('antidelete', isOnArg(a) ? 'both' : false);
  return reply(toggleReply('ANTIDELETE', '👁️', isOnArg(a), 'NANI?! No one can delete now 😤', 'Antidelete is off, bro.'));
}));
toggleCmd('autostatus', 'autostatus', '📱', 'AUTOSTATUS', 'I will view status automatically, bro!', 'I will stop viewing status.');
toggleCmd('autolikestatus', 'autolikestatus', '❤️', 'AUTOLIKESTATUS', 'Bot will ❤️ like ALL statuses automatically ✅', 'Bot will NOT like statuses ❌', ['likestatus', 'autolike', 'statuslike']);
cmd({ pattern: 'autolikestatusemoji', desc: 'Set status like emoji', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const e = getArg(ctx); if (!e) return reply(detailsBox('❤️ LIKE EMOJI', [`📊 Current: ${settings.get('autolikestatusemoji') || '❤️'}`, `⌨️ Usage: .autolikestatusemoji 🔥`, `⌨️ Usage: .autolikestatusemoji 😂`]));
  settings.set('autolikestatusemoji', e);
  return reply(detailsBox('❤️ LIKE EMOJI CHANGED', [`✅ New Like Emoji: ${e}`, `❤️ Statuses will be liked with ${e}`]));
}));
toggleCmd('autotyping', 'autotyping', '⌨️', 'AUTOTYPING', 'Bot will now show typing...', 'Bot will stop showing typing...');
toggleCmd('autorecord', 'autorecord', '🎙️', 'AUTORECORD', 'Bot will now show recording...', 'Bot will stop showing recording...', ['autorecording']);
toggleCmd('chatbot', 'chatbot', '🤖', 'CHATBOT', 'I will chat with everyone now, sugoi!', 'I will only reply to commands now.');
toggleCmd('anticall', 'anticall', '📵', 'ANTICALL', 'I will reject all calls ✅', 'Calls will ring normally.');
toggleCmd('alwaysonline', 'alwaysOnline', '🟢', 'ALWAYS ONLINE', 'Bot will stay ONLINE always ✅', 'Bot will go offline when idle.');
toggleCmd('autoread', 'autoread', '👁️', 'AUTOREAD', 'Bot will mark messages as read ✅', 'Bot will not mark as read.');
toggleCmd('autoreadstatus', 'autoreadstatus', '👁️', 'AUTOREAD STATUS', 'Bot will read all statuses ✅', 'Bot will not read statuses.');
toggleCmd('antispam', 'antispam', '🛡️', 'ANTISPAM', 'Spam msgs will be deleted in groups ✅', 'Antispam off.');
toggleCmd('welcome', 'welcome', '👋', 'WELCOME (GLOBAL)', 'Welcome ON for all groups ✅', 'Welcome off globally.');
toggleCmd('goodbye', 'goodbye', '👋', 'GOODBYE (GLOBAL)', 'Goodbye ON for all groups ✅', 'Goodbye off globally.');
toggleCmd('autoblock', 'autoblock', '🚫', 'AUTOBLOCK', 'Bot will auto-block spam callers ✅', 'Autoblock off.');
toggleCmd('antitag', 'antitag', '🏷️', 'ANTITAG', 'Mass-tag / hidetag will be blocked ✅', 'Antitag off.');
toggleCmd('antibadword', 'antibadword', '🤬', 'ANTIBADWORD', 'Bad words deleted in groups ✅', 'Antibadword off.');
cmd({ pattern: 'setowner', desc: 'Change owner number', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const n = getArg(ctx).replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('👑 SETOWNER', [`⌨️ Usage: .setowner 263776196948`, `📊 Current Boss: +${getOwnerNum(ctx)}`, `📊 Extra Owner: +${settings.get('ownerNumber') || 'none'}`]));
  settings.set('ownerNumber', n);
  return reply(detailsBox('👑 BOSS CHANGED', [`✅ New Extra Boss: +${n}`, `👑 Bot number is ALWAYS owner too ✅`, `📊 Now BOTH numbers can use owner cmds.`]));
}));
cmd({ pattern: 'setstatus', desc: 'Set bot bio', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const bio = getArg(ctx); if (!bio) return reply(detailsBox('📝 SETSTATUS', [`⌨️ Usage: .setstatus I am POUNDZ-MD, fastest in Zim`])); 
  await conn.updateProfileStatus(bio).catch(() => {});
  settings.set('bio', bio);
  return reply(detailsBox('📝 BIO CHANGED', [`✅ New Bio: ${bio}`, `🤖 Bot: POUNDZ-MD`])); 
}));
cmd({ pattern: 'setstickerpack', alias: ['setsticker'], desc: 'Set sticker pack name', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(detailsBox('🎨 STICKER PACK', [`📊 Current: ${settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD'}`, `⌨️ Usage: .setstickerpack POUNDZ`]));
  settings.set('stickerPack', v); config.STICKER_PACK = v;
  return reply(detailsBox('🎨 STICKER PACK CHANGED', [`✅ New Pack: ${v}`, `🎨 All new stickers use this pack`])); 
}));
cmd({ pattern: 'settimezone', desc: 'Set timezone', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(detailsBox('🕑 TIMEZONE', [`📊 Current: ${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'}`, `⌨️ Usage: .settimezone Africa/Harare`]));
  settings.set('timezone', v); config.TIME_ZONE = v;
  return reply(detailsBox('🕑 TIMEZONE CHANGED', [`✅ New Timezone: ${v}`, `🕑 Time now: ${new Date().toLocaleString('en-GB', { timeZone: v })}`])); 
}));
cmd({ pattern: 'setfooter', desc: 'Set custom footer', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const v = getArg(ctx); if (!v) return reply(detailsBox('✍️ FOOTER', [`📊 Current: ${settings.get('footer') || 'Default POUNDZ footer'}`, `⌨️ Usage: .setfooter Powered by Poundz`]));
  settings.set('footer', v);
  return reply(detailsBox('✍️ FOOTER CHANGED', [`✅ New Footer: ${v}`, `✍️ Applied to new messages`])); 
}));
// ✅ FIXED - APISTATUS NOW TESTS KHAN PRIMARY + DAVID BACKUP
cmd({ pattern: 'apistatus', alias: ['apitest'], desc: 'Test ALL APIs - KHAN + DavidCyril', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(detailsBox('📡 API STATUS', [`⏳ Testing ALL APIs... wait 10s 🔥`, `📡 PRIMARY: KHAN - Keith / GTech / Delirius / Aswin`, `📡 BACKUP: DavidCyril`]));
  const tests = [
    ['KHAN Keith MP3 (.play)', `https://apis-keith.vercel.app/download/dlmp3?url=https://youtu.be/dQw4w9WgXcQ`],
    ['KHAN GTech Video (.video)', `https://gtech-api-xtp1.onrender.com/api/video/yt?apikey=APIKEY&url=https://youtu.be/dQw4w9WgXcQ`],
    ['KHAN Delirius TikTok', `https://delirius-apiofc.vercel.app/download/tiktok?url=https://www.tiktok.com/@tiktok/video/1`],
    ['KHAN Aswin IG', `https://api-aswin-sparky.koyeb.app/api/downloader/igdl?url=https://www.instagram.com/reel/1`],
    ['DavidCyril YT Search', `https://apis.davidcyril.tech/search/youtube?query=faded`],
    ['DavidCyril MP3 Backup', `https://apis.davidcyril.tech/download/ytmp3?url=https://youtu.be/dQw4w9WgXcQ`],
    ['DavidCyril APK', `https://apis.davidcyril.tech/download/apk?query=YouTube`],
    ['DavidCyril TikTok Backup', `https://apis.davidcyril.tech/download/tiktokv2?url=https://www.tiktok.com/@tiktok/video/1`],
    ['DavidCyril IG Backup', `https://apis.davidcyril.tech/download/instagram?url=https://www.instagram.com/reel/1`],
  ];
  let lines = [`📡 KHAN PRIMARY + DAVID BACKUP`, ``];
  for (const [name, url] of tests) {
    const t = Date.now();
    try {
      const { data } = await axios.get(url, { timeout: 8000, headers: { 'User-Agent': 'Mozilla/5.0' } });
      const ok = data && !data.error && (data.result || data.data || data.url || data.download || data.status === true || data.success);
      lines.push(ok ? `✅ ${name} - ${Date.now() - t}ms` : `❌ ${name} - ${data?.error || data?.message || 'no result'}`);
    } catch (e) { lines.push(`❌ ${name} - ${e?.response?.status || 'timeout'}`); }
  }
  lines.push(``, `✅ If KHAN ❌ but DavidCyril ✅, download still works - fallback ✅`);
  lines.push(`⚠️ If ALL ❌, all downloads will fail.`);
  return reply(detailsBox('📡 API HEALTH - KHAN + DAVID', lines));
}));
cmd({ pattern: 'clearsession', desc: 'Clear session', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const how = HOST === 'Render' ? 'Render Dashboard > Service > Shell > rm -rf session, then Manual Deploy' : HOST === 'Panel' ? 'Panel > File Manager > delete session folder, then Restart' : 'Delete session folder and restart';
  return reply(detailsBox('🧹 CLEARSESSION', [`🖥️ Host detected: ${HOST} ✅`, `📋 Steps: ${how}`, `⚠️ Do not do this unless bot is stuck, bro.`]));
}));
cmd({ pattern: 'restart', desc: 'Restart bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(detailsBox('🔄 RESTARTING', [`🖥️ Host: ${HOST}`, `⏳ Matte, bro... I will be back in seconds! 😤`, `🤖 Bot: POUNDZ-MD`]));
  setTimeout(() => { process.exit(0); }, 1000);
}));
cmd({ pattern: 'shutdown', desc: 'Shutdown bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(detailsBox('💤 SHUTTING DOWN', [`💤 Oyasumi, bro...`, `🖥️ Host: ${HOST}`]));
  setTimeout(() => { process.exit(0); }, 1000);
}));
cmd({ pattern: 'update', desc: 'Update bot - REAL tarball pull + version', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  let updater = null;
  try { updater = require('../lib/updater'); } catch { return reply(detailsBox('❌ UPDATE FAILED', [`❌ lib/updater.js missing`, `📦 Put lib/updater.js first`])); }
  await reply(detailsBox('🔄 CHECKING FOR UPDATE...', [`🖥️ Host: ${HOST}`, `📦 Current: v${updater.localVersion() || '1.0.2'}`, `🔗 Repo: ${updater.REPO} / ${updater.BRANCH}`, `⏳ Checking GitHub...`]));
  try {
    const check = await updater.checkUpdate();
    if (!check.hasUpdate) return reply(detailsBox('✅ ALREADY UP TO DATE', [`📦 Version: v${check.currentVersion}`, `🔖 SHA: ${(check.current || '').slice(0, 7)}`, `✅ No new updates`, `🖥️ Host: ${HOST}`]));
    await reply(detailsBox('🔄 UPDATING...', [`📦 Old: v${check.currentVersion} → New: v${check.latestVersion || '...'}`, `📝 Commit: ${check.latest.message}`, `🔖 SHA: ${check.latest.sha.slice(0, 7)}`, `⏳ Downloading tarball... DO NOT restart`]));
    const res = await updater.applyUpdate(check.latest);
    await reply(detailsBox('✅ UPDATED - RESTARTING', [`📦 Old: v${res.oldVersion} → New: v${res.newVersion}`, `📝 Commit: ${res.message}`, `📦 Deps Installed: ${res.depsInstalled ? 'YES ✅' : 'NO - Same deps'}`, `🛡️ Sessions / data / .env: NOT touched ✅`, `🔄 Restarting in 2s...`, `⌨️ After restart, type .version`]));
    setTimeout(() => process.exit(0), 2000);
  } catch (e) {
    return reply(detailsBox('❌ UPDATE FAILED', [`❌ Error: ${e.message}`, `📦 Version still: v${updater.localVersion()}`, `🛡️ Rolled back - Bot still works ✅`]));
  }
}));
cmd({ pattern: 'settings', desc: 'Show all settings - REAL values', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const s = (k) => settings.get(k) ? 'ON ✅' : 'OFF ❌';
  const prefixShow = settings.get('prefix') === '' ? 'NONE - No prefix ✅' : (settings.get('prefix') || '.');
  return reply(detailsBox('⚙️ SETTINGS, BRO!', [`🤖 BotName: ${settings.get('botName') || config.BOT_NAME || 'POUNDZ-MD'}`, `🤖 Bot: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}`, `⌨️ Prefix: ${prefixShow}`, `⚙️ Mode: ${settings.get('mode') || 'public'}`, `🖥️ Host: ${HOST} - Auto Detected ✅`, `📡 API: KHAN PRIMARY + DavidCyril BACKUP | Use .apistatus to test`, `📝 Autobio: ${s('autobio')}`, `👁️ Antivv: ${s('antivv')}`, `👁️ Antidelete: ${settings.get('antidelete') || 'OFF ❌'}`, `📱 Autostatus: ${s('autostatus')}`, `❤️ Autolikestatus: ${s('autolikestatus')} | Emoji: ${settings.get('autolikestatusemoji') || '❤️'}`, `⌨️ Autotyping: ${s('autotyping')}`, `🎙️ Autorecord: ${s('autorecord')}`, `🤖 Chatbot: ${s('chatbot')}`, `📵 Anticall: ${s('anticall')}`, `🟢 AlwaysOnline: ${s('alwaysOnline')}`, `👁️ Autoread: ${s('autoread')}`, `👁️ AutoreadStatus: ${s('autoreadstatus')}`, `🛡️ Antispam: ${s('antispam')}`, `👋 Welcome (global): ${s('welcome')}`, `👋 Goodbye (global): ${s('goodbye')}`, `🚫 Autoblock: ${s('autoblock')}`, `🏷️ Antitag: ${s('antitag')}`, `🤬 Antibadword: ${s('antibadword')}`, `🎨 StickerPack: ${settings.get('stickerPack') || config.STICKER_PACK || 'POUNDZ-MD'}`, `🕑 Timezone: ${settings.get('timezone') || config.TIME_ZONE || 'Africa/Harare'}`, `✍️ Footer: ${settings.get('footer') || 'Default'}`, `👑 Owner: +${getOwnerNum(ctx)}`]));
}));
console.log('[POUNDZ] plugins/settings/settings.js loaded - 34 settings + AUTOLIKESTATUS ❤️ + KHAN APIs');
