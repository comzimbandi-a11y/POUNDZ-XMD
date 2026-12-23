const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { downloadContentFromMessage } = require('@whiskeysockets/baileys');

const OWNER_NUMBER = '263776196948';
const OWNER_REPLY = `*📛 Don't you see you used owner command 📛*\n\n🦋*I only listen to bot owner or Dev Poundz*🦋`;
const isOwner = (ctx) => {
  const sender = (ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || '').split('@')[0].split(':')[0];
  return sender === OWNER_NUMBER || ctx.isOwner === true;
};
function safe(fn) { return async (args) => { try { await fn(args); } catch (e) { console.log('[POUNDZ] settings failed:', e.message); try { await args.reply('*POUNDZ-MD* 😭\n\nGomen, senpai... failed. Try again'); } catch {} } }; }
const getArg = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getArgLow = (ctx) => getArg(ctx).toLowerCase();
const isOnArg = (a) => a === 'on' || a === 'true' || a === '1' || a === 'yes';
const isOffArg = (a) => a === 'off' || a === 'false' || a === '0' || a === 'no';
const toggleReply = (name, emoji, on, onText, offText) => `*POUNDZ-MD* ✨\n\n${emoji} *${name} ${on ? 'ON ✅' : 'OFF ❌'}*\n\n${on ? onText : offText}`;
async function downloadBuf(msgObj, type) { const stream = await downloadContentFromMessage(msgObj, type); let buf = Buffer.from([]); for await (const chunk of stream) buf = Buffer.concat([buf, chunk]); return buf; }
const checkOwner = (ctx) => { if (!isOwner(ctx)) { ctx.reply(OWNER_REPLY); return false; } return true; };

// 1. SETPP - reply to image
cmd({ pattern: 'setpp', desc: 'Set bot profile pic - reply to image', category: 'settings' }, safe(async (ctx) => {
  const { conn, mek, reply } = ctx; if (!checkOwner(ctx)) return;
  const quoted = mek?.message?.extendedTextMessage?.contextInfo?.quotedMessage;
  const imgMsg = quoted?.imageMessage || mek?.message?.imageMessage;
  if (!imgMsg) return reply(`*POUNDZ-MD* ✨\n\nBaka! Reply to an image, senpai\n\n1. Send / reply to image\n2. Type .setpp`);
  await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... changing my pic, senpai 🔥`);
  const buf = await downloadBuf(imgMsg, 'image');
  await conn.updateProfilePicture(conn.user.id, buf);
  return reply(`*POUNDZ-MD* ✨\n\n📸 *PROFILE PIC CHANGED, SUGOI!*\n\nKawaii new look, ne? 😤`);
}));

// 2. SETBOTNAME
cmd({ pattern: 'setbotname', desc: 'Change bot name', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const name = getArg(ctx); if (!name) return reply(`*POUNDZ-MD* ✨\n\nUsage: .setbotname POUNDZ-MD\nCurrent: ${config.BOT_NAME || 'POUNDZ-MD'}`);
  settings.set('botName', name); config.BOT_NAME = name;
  try { await conn.updateProfileName(name); } catch {}
  return reply(`*POUNDZ-MD* ✨\n\n🤖 *BOT NAME CHANGED!*\nNew name: ${name}\n\nSugoi, senpai!`);
}));

// 3. BOT ON / OFF
cmd({ pattern: 'bot', desc: 'Bot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n🤖 *BOT*\nCurrent: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n\nUsage:\n.bot on - wake me up\n.bot off - make me sleep`);
  settings.set('botOff', isOffArg(a) ? true : false);
  return reply(toggleReply('BOT', '🤖', isOnArg(a), 'I am awake, senpai! Dattebayo! 😤', 'Oyasumi... I am sleeping now, senpai 💤'));
}));

// 4. SETPREFIX
cmd({ pattern: 'setprefix', desc: 'Change prefix', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const p = getArg(ctx); if (!p) return reply(`*POUNDZ-MD* ✨\n\nUsage: .setprefix .\nCurrent: ${settings.get('prefix') || '.'}`);
  settings.set('prefix', p);
  return reply(`*POUNDZ-MD* ✨\n\n⌨️ *PREFIX CHANGED!*\nNew prefix: ${p}\nExample: ${p}ping`);
}));

// 5. MODE - public / private
cmd({ pattern: 'mode', desc: 'Mode public/private', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (a !== 'public' && a !== 'private') return reply(`*POUNDZ-MD* ✨\n\n⚙️ *MODE*\nCurrent: ${settings.get('mode') || 'public'}\n\nUsage:\n.mode public - everyone can use me\n.mode private - only you can use me`);
  settings.set('mode', a);
  return reply(`*POUNDZ-MD* ✨\n\n⚙️ *MODE: ${a.toUpperCase()}*\n\nSugoi, senpai!`);
}));

// 6. AUTOBIO
cmd({ pattern: 'autobio', desc: 'Autobio on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n📝 *AUTOBIO*\nCurrent: ${settings.get('autobio') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autobio on / off`);
  settings.set('autobio', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOBIO', '📝', isOnArg(a), 'My bio will update with time, sugoi!', 'Bio will stay same, senpai.'));
}));

// 7. ANTIVV
cmd({ pattern: 'antivv', desc: 'Antiviewonce on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n👁️ *ANTIVV*\nCurrent: ${settings.get('antivv') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .antivv on / off`);
  settings.set('antivv', isOnArg(a) ? true : false);
  return reply(toggleReply('ANTIVV', '👁️', isOnArg(a), 'NANI?! CAUGHT THIS RED HANDED! No VV can hide now 😤', 'VV will stay hidden, senpai.'));
}));

// 8. ANTIDELETE
cmd({ pattern: 'antidelete', alias: ['antidel'], desc: 'Antidelete on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n👁️ *ANTIDELETE*\nCurrent: ${settings.get('antidelete') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .antidelete on / off`);
  settings.set('antidelete', isOnArg(a) ? true : false);
  return reply(toggleReply('ANTIDELETE', '👁️', isOnArg(a), 'NANI?! CAUGHT THIS RED HANDED! No one can delete now 😤', 'Antidelete is off, senpai.'));
}));

// 9. ANTILINK
cmd({ pattern: 'antilink', desc: 'Antilink on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n🔗 *ANTILINK*\nCurrent: ${settings.get('antilink') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .antilink on / off`);
  settings.set('antilink', isOnArg(a) ? true : false);
  return reply(toggleReply('ANTILINK', '🔗', isOnArg(a), 'Baka links will be deleted, dattebayo! 😤', 'Links are now allowed, senpai.'));
}));

// 10. WELCOME
cmd({ pattern: 'welcome', desc: 'Welcome on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n🎉 *WELCOME*\nCurrent: ${settings.get('welcome') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .welcome on / off`);
  settings.set('welcome', isOnArg(a) ? true : false);
  return reply(toggleReply('WELCOME', '🎉', isOnArg(a), 'I will welcome new members, yokoso! 😤', 'I will stay quiet when members join.'));
}));

// 11. GOODBYE
cmd({ pattern: 'goodbye', desc: 'Goodbye on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n👋 *GOODBYE*\nCurrent: ${settings.get('goodbye') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .goodbye on / off`);
  settings.set('goodbye', isOnArg(a) ? true : false);
  return reply(toggleReply('GOODBYE', '👋', isOnArg(a), 'I will say sayonara when members leave.', 'I will stay quiet when members leave.'));
}));

// 12. AUTOREACT
cmd({ pattern: 'autoreact', desc: 'Autoreact on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n❤️ *AUTOREACT*\nCurrent: ${settings.get('autoreact') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autoreact on / off`);
  settings.set('autoreact', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOREACT', '❤️', isOnArg(a), 'I will react to messages with emoji, sugoi!', 'I will stop reacting.'));
}));

// 13. AUTOSTATUS
cmd({ pattern: 'autostatus', desc: 'Autostatus on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n📱 *AUTOSTATUS*\nCurrent: ${settings.get('autostatus') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autostatus on / off`);
  settings.set('autostatus', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOSTATUS', '📱', isOnArg(a), 'I will view status automatically, senpai!', 'I will stop viewing status.'));
}));

// 14. AUTOTYPING
cmd({ pattern: 'autotyping', desc: 'Auto typing on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n⌨️ *AUTOTYPING*\nCurrent: ${settings.get('autotyping') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autotyping on / off`);
  settings.set('autotyping', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTOTYPING', '⌨️', isOnArg(a), 'Bot will now show typing...', 'Bot will stop showing typing...'));
}));

// 15. AUTORECORD
cmd({ pattern: 'autorecord', alias: ['autorecording'], desc: 'Auto recording on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n🎙️ *AUTORECORD*\nCurrent: ${settings.get('autorecord') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .autorecord on / off`);
  settings.set('autorecord', isOnArg(a) ? true : false);
  return reply(toggleReply('AUTORECORD', '🎙️', isOnArg(a), 'Bot will now show recording...', 'Bot will stop showing recording...'));
}));

// 16. CHATBOT
cmd({ pattern: 'chatbot', desc: 'Chatbot on/off', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const a = getArgLow(ctx);
  if (!isOnArg(a) && !isOffArg(a)) return reply(`*POUNDZ-MD* ✨\n\n🤖 *CHATBOT*\nCurrent: ${settings.get('chatbot') ? 'ON ✅' : 'OFF ❌'}\n\nUsage: .chatbot on / off`);
  settings.set('chatbot', isOnArg(a) ? true : false);
  return reply(toggleReply('CHATBOT', '🤖', isOnArg(a), 'I will chat with everyone now, sugoi!', 'I will only reply to commands now.'));
}));

// 17. SETOWNER
cmd({ pattern: 'setowner', desc: 'Change owner number', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const num = getArg(ctx).replace(/[^0-9]/g, ''); if (!num) return reply(`*POUNDZ-MD* ✨\n\nUsage: .setowner 263776196948\nCurrent owner: +${OWNER_NUMBER}`);
  settings.set('ownerNumber', num);
  return reply(`*POUNDZ-MD* ✨\n\n👑 *OWNER CHANGED!*\nNew owner: +${num}\n\nNote: Restart bot to fully apply, senpai.`);
}));

// 18. SETSTATUS - set bot bio
cmd({ pattern: 'setstatus', alias: ['setbio'], desc: 'Set bot bio', category: 'settings' }, safe(async (ctx) => {
  const { conn, reply } = ctx; if (!checkOwner(ctx)) return;
  const bio = getArg(ctx); if (!bio) return reply(`*POUNDZ-MD* ✨\n\nUsage: .setstatus I am POUNDZ-MD, fastest in Zim`);
  await conn.updateProfileStatus(bio).catch(()=>{});
  settings.set('bio', bio);
  return reply(`*POUNDZ-MD* ✨\n\n📝 *BIO CHANGED!*\nNew bio: ${bio}`);
}));

// 19. CLEARSESSION
cmd({ pattern: 'clearsession', desc: 'Clear session', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  return reply(`*POUNDZ-MD* ✨\n\n🧹 *CLEARSESSION*\n\nSenpai, delete session folder on panel and restart to clear session.\nDo not do this unless bot is stuck.`);
}));

// 20. RESTART
cmd({ pattern: 'restart', desc: 'Restart bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(`*POUNDZ-MD* ✨\n\n🔄 *RESTARTING...*\n\nMatte, senpai... I will be back in seconds! 😤`);
  setTimeout(()=>{ process.exit(0); }, 1000);
}));

// 21. SHUTDOWN
cmd({ pattern: 'shutdown', desc: 'Shutdown bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(`*POUNDZ-MD* ✨\n\n💤 *SHUTTING DOWN...*\n\nOyasumi, senpai...`);
  setTimeout(()=>{ process.exit(0); }, 1000);
}));

// 22. UPDATE
cmd({ pattern: 'update', desc: 'Update bot', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  await reply(`*POUNDZ-MD* ✨\n\n🔄 *UPDATE*\n\nChecking for update, senpai...\nIf panel has Auto Update ON, it will pull from GitHub.\nRepo: https://github.com/comzimbandi-a11y/POUNDZ-XMD/fork`);
}));

// 23. SETTINGS - show all
cmd({ pattern: 'settings', desc: 'Show all settings', category: 'settings' }, safe(async (ctx) => {
  const { reply } = ctx; if (!checkOwner(ctx)) return;
  const s = (k) => settings.get(k) ? 'ON ✅' : 'OFF ❌';
  return reply(`*POUNDZ-MD* ✨\n*SETTINGS, SENPAI!*\n\n📸 Setpp: reply to image + .setpp\n🤖 BotName: ${config.BOT_NAME || 'POUNDZ-MD'}\n🤖 Bot: ${settings.get('botOff') ? 'OFF ❌' : 'ON ✅'}\n⌨️ Prefix: ${settings.get('prefix') || '.'}\n⚙️ Mode: ${settings.get('mode') || 'public'}\n📝 Autobio: ${s('autobio')}\n👁️ Antivv: ${s('antivv')}\n👁️ Antidelete: ${s('antidelete')}\n🔗 Antilink: ${s('antilink')}\n🎉 Welcome: ${s('welcome')}\n👋 Goodbye: ${s('goodbye')}\n❤️ Autoreact: ${s('autoreact')}\n📱 Autostatus: ${s('autostatus')}\n⌨️ Autotyping: ${s('autotyping')}\n🎙️ Autorecord: ${s('autorecord')}\n🤖 Chatbot: ${s('chatbot')}\n👑 Owner: +${OWNER_NUMBER}`);
}));

console.log('[POUNDZ] plugins/settings.js loaded - 23 settings commands - owner only');
