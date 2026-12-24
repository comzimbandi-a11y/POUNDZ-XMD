const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
const { fx } = require('../lib/effects');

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
const FOOTER = '\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*';

const OWNER_NUMBER = '263776196948';
const OWNER_REPLY = fx('📛 OWNER ONLY', 'I only listen to my Boss - Dev Poundz 🦋') + FOOTER;
const isOwner = (ctx) => {
  const sender = (ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || '').split('@')[0].split(':')[0];
  return sender === OWNER_NUMBER || ctx.isOwner === true;
};
function safe(fn) { return async (args) => { try { await fn(args); } catch (e) { console.log('[POUNDZ] settings failed:', e.message); try { await args.reply(fx('😭 FAILED', 'Gomen, bro... failed. Try again') + FOOTER); } catch {} } }; }
const getArg = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getArgLow = (ctx) => getArg(ctx).toLowerCase();
const isOnArg = (a) => a === 'on' || a === 'true' || a === '1' || a === 'yes';
const isOffArg = (a) => a === 'off' || a === 'false' || a === '0' || a === 'no';
const toggleReply = (name, emoji, on, onText, offText) => fx(`${emoji} ${name} ${on ? 'ON ✅' : 'OFF ❌'}`, on ? onText : offText) + FOOTER;
async function downloadBuf(msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
const checkOwner = (ctx) => { if (!isOwner(ctx)) { ctx.reply(OWNER_REPLY); return false; } return true; };

// 1. SETPP
cmd({ pattern: 'setpp', desc: 'Set bot profile pic - reply to image', category: 'settings' }, safe(async (ctx) => {
  const { conn, mek, reply } = ctx; if (!checkOwner(ctx)) return;
  const quoted = mek?.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const imgMsg = quoted?.imageMessage || mek?.message?.imageMessage;
  if (!imgMsg) return reply(fx('📸 SETPP', 'Baka! Reply to an image, bro\n\n1. Send / reply to image\n2. Type .setpp') + FOOTER);
  await reply(fx('👀 SETPP', 'Chotto matte... changing my pic, bro 🔥') + FOOTER);
  const buf = await downloadBuf(imgMsg, 'image');
  await conn.updateProfilePicture(conn.user.id, buf);
  return reply(fx('📸 PROFILE PIC CHANGED', 'Kawaii new look, ne? 😤') + FOOTER);
}));

// 2. SETBOTNAME
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const name = getArg(ctx); if (!name) return reply(fx('🤖 SETBOTNAME', `Usage: .setbotname POUNDZ-MD\nCurrent: ${config.BOT_NAME || 'POUNDZ-MD'}`) + FOOTER);
  settings.set('botName', name); config.BOT_NAME = name;
  try { await conn.updateProfileName(name); } catch {}
  return reply(fx('🤖 BOT NAME CHANGED', `New name: ${name}\n\nSugoi, bro!`) + FOOTER);
}));

// 3. BOT ON / OFF
cmd({ pattern: 'bot', desc: 'Bot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('🤖 BOT', `Current: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n\nUsage:\n.bot on - wake me up\n.bot off - make me sleep`) + FOOTER);
  settings.set('botOff', isOffArg(a) ? true : false);
  return reply(toggleReply('BOT', '🤖', isOnArg(a), 'I am awake, bro! Dattebayo! 😤', 'Oyasumi... I am sleeping now, bro 💤'));
}));

// 4. SETPREFIX
cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const p = getArg(ctx); if (!p) return reply(fx('⌨️ SETPREFIX', `Usage: .setprefix .\nCurrent: ${settings.get('prefix') || '.'}`) + FOOTER);
  settings.set('prefix', p);
  return reply(fx('⌨️ PREFIX CHANGED', `New prefix: ${p}\nExample: ${p}ping`) + FOOTER);
}));

// 5. MODE
cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a !== 'public' && a !== 'private') return reply(fx('⚙️ MODE', `Current: ${settings.get('mode') || 'public'}\n\nUsage:\n.mode public - everyone can use me\n.mode private - only Boss can use me`) + FOOTER);
  settings.set('mode', a);
  return reply(fx('⚙️ MODE CHANGED', `MODE: ${a.toUpperCase()}\n\nSugoi, bro!`) + FOOTER);
}));

// 6. AUTOBIO
cmd({ pattern: 'autobio', desc: 'Autobio on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('📝 AUTOBIO', `Current: ${settings.get('autobio') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autobio on / off`) + FOOTER);
  settings.set('autobio', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOBIO', '📝', isOnArg(a), 'My bio will update with time, sugoi!', 'Bio will stay same, bro.'));
}));

// 7. ANTIVV
cmd({ pattern: 'antivv', desc: 'Antiviewonce on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('👁️ ANTIVV', `Current: ${settings.get('antivv') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .antivv on / off`) + FOOTER);
  settings.set('antivv', isOnArg(a) ? true : false);
  return reply(toggleReply('ANTIVV', '👁️', isOnArg(a), 'NANI?! CAUGHT THIS RED HANDED! No VV can hide now 😤', 'VV will stay hidden, bro.'));
}));

// 8. ANTIDELETE - IN SETTINGS.JS ONLY ✅
cmd({ pattern: 'antidelete', alias: ['antidel'], desc: 'Antidelete on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('👁️ ANTIDELETE', `Current: ${settings.get('antidelete') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .antidelete on / off`) + FOOTER);
  settings.set('antidelete', isOnArg(a) ? true : false);
  return reply(toggleReply('ANTIDELETE', '👁️', isOnArg(a), 'NANI?! CAUGHT THIS RED HANDED! No one can delete now 😤', 'Antidelete is off, bro.'));
}));

// 9. AUTOREACT
cmd({ pattern: 'autoreact', desc: 'Autoreact on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('❤️ AUTOREACT', `Current: ${settings.get('autoreact') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autoreact on / off`) + FOOTER);
  settings.set('autoreact', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOREACT', '❤️', isOnArg(a), 'I will react to messages with emoji, sugoi!', 'I will stop reacting.'));
}));

// 10. AUTOSTATUS
cmd({ pattern: 'autostatus', desc: 'Autostatus on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('📱 AUTOSTATUS', `Current: ${settings.get('autostatus') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autostatus on / off`) + FOOTER);
  settings.set('autostatus', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOSTATUS', '📱', isOnArg(a), 'I will view status automatically, bro!', 'I will stop viewing status.'));
}));

// 11. AUTOTYPING
cmd({ pattern: 'autotyping', desc: 'Auto typing on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('⌨️ AUTOTYPING', `Current: ${settings.get('autotyping') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autotyping on / off`) + FOOTER);
  settings.set('autotyping', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOTYPING', '⌨️', isOnArg(a), 'Bot will now show typing...', 'Bot will stop showing typing...'));
}));

// 12. AUTORECORD
cmd({ pattern: 'autorecord', alias: ['autorecording'], desc: 'Auto recording on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('🎙️ AUTORECORD', `Current: ${settings.get('autorecord') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autorecord on / off`) + FOOTER);
  settings.set('autorecord', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTORECORD', '🎙️', isOnArg(a), 'Bot will now show recording...', 'Bot will stop showing recording...'));
}));

// 13. CHATBOT
cmd({ pattern: 'chatbot', desc: 'Chatbot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(fx('🤖 CHATBOT', `Current: ${settings.get('chatbot') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .chatbot on / off`) + FOOTER);
  settings.set('chatbot', isOnArg(a) ? true : false);
  return reply(toggleReply('CHATBOT', '🤖', isOnArg(a), 'I will chat with everyone now, sugoi!', 'I will only reply to commands now.'));
}));

// 14. SETOWNER
cmd({ pattern: 'setowner', desc: 'Change owner number', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const num = getArg(ctx).replace(/[^0-9]/g, ''); if (!num) return reply(fx('👑 SETOWNER', `Usage: .setowner 263776196948\nCurrent Boss: +${OWNER_NUMBER}`) + FOOTER);
  settings.set('ownerNumber', num);
  return reply(fx('👑 BOSS CHANGED', `New Boss: +${num}\n\nNote: Restart bot to fully apply, bro.`) + FOOTER);
}));

// 15. SETSTATUS
cmd({ pattern: 'setstatus', alias: ['setbio'], desc: 'Set bot bio', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const bio = getArg(ctx); if (!bio) return reply(fx('📝 SETSTATUS', 'Usage: .setstatus I am POUNDZ-MD, fastest in Zim') + FOOTER);
  await conn.updateProfileStatus(bio).catch(()=>{});
  settings.set('bio', bio);
  return reply(fx('📝 BIO CHANGED', `New bio: ${bio}`) + FOOTER);
}));

// 16. CLEARSESSION - HOST AUTO-DETECT ✅
cmd({ pattern: 'clearsession', desc: 'Clear session', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const how = HOST === 'Render' ? 'Render Dashboard > Service > Shell > rm -rf session, then Manual Deploy' : HOST === 'Panel' ? 'Panel > File Manager > delete session folder, then Restart' : 'Delete session folder and restart';
  return reply(fx('🧹 CLEARSESSION', `Host detected: ${HOST} ✅\n\n${how}\n\nDo not do this unless bot is stuck, bro.`) + FOOTER);
}));

// 17. RESTART
cmd({ pattern: 'restart', desc: 'Restart bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(fx('🔄 RESTARTING', `Host: ${HOST}\nMatte, bro... I will be back in seconds! 😤`) + FOOTER);
  setTimeout(()=>{ process.exit(0); }, 1000);
}));

// 18. SHUTDOWN
cmd({ pattern: 'shutdown', desc: 'Shutdown bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(fx('💤 SHUTTING DOWN', 'Oyasumi, bro...') + FOOTER);
  setTimeout(()=>{ process.exit(0); }, 1000);
}));

// 19. UPDATE - HOST AUTO-DETECT ✅
cmd({ pattern: 'update', desc: 'Update bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const how = HOST === 'Render' ? 'Render will auto-pull from GitHub on Manual Deploy' : HOST === 'Panel' ? 'Panel: Pull / Git Pull, or Auto Update ON will pull from GitHub' : 'git pull + restart';
  await reply(fx('🔄 UPDATE', `Host: ${HOST} ✅\n\n${how}\nRepo: https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork`) + FOOTER);
}));

// 20. SETTINGS - show all
cmd({ pattern: 'settings', desc: 'Show all settings', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const s = (k) => settings.get(k) ? 'ON ✅' : 'OFF ❌';
  return reply(fx('⚙️ SETTINGS, BRO!', `📸 Setpp: reply to image + .setpp\n🤖 BotName: ${config.BOT_NAME || 'POUNDZ-MD'}\n🤖 Bot: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n⌨️ Prefix: ${settings.get('prefix') || '.'}\n⚙️ Mode: ${settings.get('mode') || 'public'}\n🖥️ Host: ${HOST} - Auto Detected ✅\n📝 Autobio: ${s('autobio')}\n👁️ Antivv: ${s('antivv')}\n👁️ Antidelete: ${s('antidelete')}\n❤️ Autoreact: ${s('autoreact')}\n📱 Autostatus: ${s('autostatus')}\n⌨️ Autotyping: ${s('autotyping')}\n🎙️ Autorecord: ${s('autorecord')}\n🤖 Chatbot: ${s('chatbot')}\n👑 Boss: +${OWNER_NUMBER}\n\n🔗 Antilink / 🎉 Welcome / 👋 Goodbye are in GROUP.JS, bro! Use them in group.`) + FOOTER);
}));

console.log(`[POUNDZ] plugins/settings.js loaded - 20 settings - Host: ${HOST} - BOSS NOT SENSEI - EFFECTS ON ALL - ANTILINK/WELCOME/GOODBYE IN GROUP.JS`);
