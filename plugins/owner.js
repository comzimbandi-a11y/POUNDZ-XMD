const { cmd } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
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
const F = (a, b) => fx(a, b) + FOOTER;

// ✅ FIXED: Bot = Owner = Connected number - NO hardcoded 263, NO config, NO 0
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => getBotNum(conn);
const REPO = 'comzimbandi-a11y/POUNDZ-XMD';
const BRANCH = 'main';
const isOwner = (ctx) => {
  // ✅ Sender compared to CONNECTED number, not hardcoded
  const sender = num(ctx.sender || ctx.mek?.key?.participant || ctx.mek?.key?.remoteJid || '');
  const ownerNum = getOwnerNum(ctx.conn);
  if (ownerNum && sender === ownerNum) return true;
  // fromMe = bot itself = owner
  if (ctx.mek?.key?.fromMe) return true;
  return ctx.isOwner === true;
};
const check = (ctx) => { if (!isOwner(ctx)) { ctx.reply(F('📛 OWNER ONLY', `I only listen to my Boss - Dev Poundz 🦋\n📱 Bot / Owner: +${getOwnerNum(ctx.conn)}`)); return false; } return true; };

const VALUES = {
  mode: ['public', 'private'],
  antilink: ['off', 'delete', 'kick'],
  antidelete: ['off', 'chat', 'dm'],
  welcome: ['on', 'off'],
  goodbye: ['on', 'off'],
  autostatus: ['on', 'off'],
  anticall: ['on', 'off'],
  chatbot: ['on', 'off'],
  autobio: ['on', 'off'],
  autoreact: ['on', 'off'],
  antivv: ['on', 'off'],
  autotyping: ['on', 'off'],
  autorecord: ['on', 'off'],
  alwaysOnline: ['on', 'off'],
};
const BOOL_KEYS = ['welcome','goodbye','autostatus','anticall','chatbot','autobio','autoreact','antivv','autotyping','autorecord','alwaysOnline'];

cmd({ pattern: 'set', desc: 'Change a setting: .set <name> <value>', category: 'owner', owner: true },
  async (ctx) => {
    const { args, reply, prefix } = ctx; if (!check(ctx)) return;
    const [key, value] = [args[0]?.toLowerCase(), args[1]?.toLowerCase()];
    if (!key) {
      const s = settings.all ? settings.all() : {};
      return reply(F('⚙️ SETTINGS', Object.entries(VALUES).map(([k, v]) => `• ${k}: *${s[k] ?? 'off'}* (${v.join(' | ')})`).join('\n') + `\n\nUsage: ${prefix}set <name> <value>`));
    }
    if (!VALUES[key]) return reply(F('⚠️ UNKNOWN SETTING', `Options: ${Object.keys(VALUES).join(', ')}`));
    if (!VALUES[key].includes(value)) return reply(F('⚠️ WRONG VALUE', `Value must be: ${VALUES[key].join(', ')}`));
    settings.set(key, BOOL_KEYS.includes(key) ? (value === 'on') : value);
    reply(F('✅ SET', `${key} is now *${value}*, bro!`));
  });

cmd({ pattern: 'setownername', desc: 'Change owner name', category: 'owner', owner: true },
  async (ctx) => { const { text, reply } = ctx; if (!check(ctx)) return; if (!text) return reply(F('👑 SET BOSS NAME', 'Usage: .setownername Dev Poundz')); settings.set('ownerName', text); config.OWNER_NAME = text; reply(F('✅ BOSS NAME', `Boss name is now *${text}*`)); });

// ❌ DELETED .setownernumber - Owner = Bot = Connected number, can't change it
// If you want a different owner, reconnect bot with that number (+254 / +263 / any code)
cmd({ pattern: 'ownerinfo', alias: ['botinfo2', 'myinfo'], desc: 'Show bot + owner number (auto-detected)', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, reply } = ctx; if (!check(ctx)) return;
    reply(F('👑 OWNER INFO', `🤖 Bot Number: +${getBotNum(conn)}\n👑 Owner Number: +${getOwnerNum(conn)}\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\n\nOwner = Bot = Connected number ✅\nConnect +254 → both +254\nConnect +263 → both +263`));
  });

cmd({ pattern: 'setlist', desc: 'List all set commands', category: 'owner', owner: true },
  async (ctx) => { const { reply, prefix } = ctx; if (!check(ctx)) return; reply(F('⚙️ SET COMMANDS', `${prefix}set <name> <value>\n${prefix}set mode public/private\n${prefix}set autobio on/off\n${prefix}set antivv on/off\n${prefix}set antidelete on/off\n${prefix}set chatbot on/off\n${prefix}set anticall on/off\n${prefix}ownerinfo - show bot + owner number\n\nOther settings live in settings.js:\n.setprefix / .setbotname / .restart / .shutdown / .update`)); });

cmd({ pattern: 'broadcast', alias: ['bc'], desc: 'Send to all groups', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, text, reply } = ctx; if (!check(ctx)) return;
    if (!text) return reply(F('📢 BROADCAST', 'Usage: .broadcast Hello everyone!'));
    const groups = Object.keys(await conn.groupFetchAllParticipating());
    let sent = 0;
    for (const id of groups) { await conn.sendMessage(id, { text: F('📢 BROADCAST FROM MY BOSS!', `${text}`) }).then(() => sent++).catch(() => {}); await new Promise((r) => setTimeout(r, 1500)); }
    reply(F('📢 BROADCAST DONE', `Broadcast sent to ${sent} / ${groups.length} groups, sugoi!`));
  });

cmd({ pattern: 'session', desc: 'Send SESSION_ID to your own chat', category: 'owner', owner: true },
  async (ctx) => {
    const { conn, reply } = ctx; if (!check(ctx)) return;
    const fs = require('fs'); const path = require('path');
    const creds = path.join(__dirname, '..', 'sessions', 'creds.json');
    if (!fs.existsSync(creds)) return reply(F('😭 SESSION', 'No saved session found'));
    const me = `${getBotNum(conn)}@s.whatsapp.net`;
    try {
      const { encodeSessionId } = require('../lib/sessionLoader');
      await conn.sendMessage(me, { text: encodeSessionId(fs.readFileSync(creds)) });
    } catch {
      await conn.sendMessage(me, { text: `SESSION_ID:\n${Buffer.from(fs.readFileSync(creds)).toString('base64')}` });
    }
    reply(F('🔐 SESSION SENT', 'Session sent to your own chat!\nNEVER share it! Delete after saving.'));
  });

cmd({ pattern: 'addsudo', desc: 'Add sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply(F('👑 ADDSUDO', 'Tag or reply: .addsudo @user'));
  let list = config.SUDO || []; if (!list.includes(target)) list.push(target); config.SUDO = list; settings.set('sudo', list);
  reply(F('✅ SUDO ADDED', `Sudo added: @${target.split('@')[0]}`));
});

cmd({ pattern: 'delsudo', desc: 'Remove sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply, quoted, text, mek } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let target = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!target) return reply(F('👑 DELSUDO', 'Tag or reply: .delsudo @user'));
  let list = (config.SUDO || []).filter(x => x !== target); config.SUDO = list; settings.set('sudo', list);
  reply(F('❌ SUDO REMOVED', `Sudo removed: @${target.split('@')[0]}`));
});

cmd({ pattern: 'listsudo', desc: 'List sudo', category: 'owner', owner: true }, async (ctx) => {
  const { reply } = ctx; if (!check(ctx)) return;
  const l = config.SUDO || settings.get('sudo') || []; if (!l.length) return reply(F('👑 SUDO LIST', 'No sudo user yet'));
  reply(F('👑 SUDO LIST', l.map((n, i) => `${i + 1}. @${n.split('@')[0]}`).join('\n')));
});

cmd({ pattern: 'join', desc: 'Join group via link', category: 'owner', owner: true }, async (ctx) => {
  const { conn, text, reply } = ctx; if (!check(ctx)) return;
  if (!text || !text.includes('whatsapp.com')) return reply(F('👥 JOIN', 'Usage: .join https://chat.whatsapp.com/...'));
  try { const code = text.split('/').pop().split('?')[0]; await conn.groupAcceptInvite(code); reply(F('✅ JOINED', 'Group joined, welcome!')); } catch { reply(F('😭 JOIN FAILED', 'Failed, link may have expired')); }
});

cmd({ pattern: 'leave', desc: 'Leave group', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, reply } = ctx; if (!check(ctx)) return;
  if (!mek.key.remoteJid.endsWith('@g.us')) return reply(F('👋 LEAVE', 'This only works in a group'));
  await reply(F('👋 LEAVING', 'Leaving... sayonara!')); await conn.groupLeave(mek.key.remoteJid);
});

cmd({ pattern: 'block', desc: 'Block user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply(F('🚫 BLOCK', 'Tag or reply to block'));
  await conn.updateBlockStatus(t, 'block'); reply(F('🚫 BLOCKED', `Blocked @${t.split('@')[0]}, baka!`));
});

cmd({ pattern: 'unblock', desc: 'Unblock user', category: 'owner', owner: true }, async (ctx) => {
  const { conn, quoted, mek, text, reply } = ctx; if (!check(ctx)) return;
  const c = mek.message?.extendedTextMessage?.contextInfo;
  let t = c?.mentionedJid?.[0] || c?.participant || quoted?.sender || (text ? text.replace(/[^0-9]/g, '') + '@s.whatsapp.net' : null);
  if (!t) return reply(F('✅ UNBLOCK', 'Tag or reply to unblock'));
  await conn.updateBlockStatus(t, 'unblock'); reply(F('✅ UNBLOCKED', `Unblocked @${t.split('@')[0]}`));
});

cmd({ pattern: 'getpp', desc: 'Get profile picture', category: 'owner', owner: true }, async (ctx) => {
  const { conn, mek, quoted, reply } = ctx; if (!check(ctx)) return;
  try {
    let jid = mek.key.remoteJid; const c = mek.message?.extendedTextMessage?.contextInfo;
    if (c?.mentionedJid?.[0]) jid = c.mentionedJid[0]; else if (c?.participant) jid = c.participant; else if (quoted?.sender) jid = quoted.sender;
    const url = await conn.profilePictureUrl(jid, 'image').catch(() => null);
    if (!url) return reply(F('😭 GETPP', 'No profile pic found, or private'));
    await conn.sendMessage(mek.key.remoteJid, { image: { url }, caption: F('🦋 PROFILE PIC', `👤 ${jid.split('@')[0]}`) }, { quoted: mek });
  } catch { reply(F('😭 GETPP FAILED', 'Failed to get profile pic')); }
});

cmd({ pattern: 'eval', alias: ['ev', '$'], desc: 'Run JavaScript', category: 'owner', owner: true }, async (ctx) => {
  const { text, reply } = ctx; if (!check(ctx)) return;
  if (!text) return reply(F('💻 EVAL', 'Usage: .eval 2+2'));
  try { let r = eval(text); if (typeof r !== 'string') r = require('util').inspect(r); reply(F('✅ EVAL RESULT', `${r}`)); } catch (e) { reply(F('❌ EVAL ERROR', `${e.message}`)); }
});

console.log(`[POUNDZ] plugins/owner.js loaded - NO DUPLICATES - HOST: ${HOST} - FOOTER - AUTO-DETECT BOT=OWNER - NO HARDCODED`);
