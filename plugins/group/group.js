// plugins/group/group.js - FINAL - Group Commands - FULL - FIXED
const fs = require('fs');
const path = require('path');
const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const WARNS_FILE = path.join(__dirname, '..', 'data', 'warns.json');
const gkey = (from, k) => `${k}_${from}`;
const gget = (from, k) => settings.get(gkey(from, k));
const gset = (from, k, v) => settings.set(gkey(from, k), v);
function getBotNum(conn) { return num(conn?.user?.id || ''); }
// ✅ FIX 1 - Real owner, not bot
function getOwnerNum(conn) { if (settings.get('ownerNumber')) return num(settings.get('ownerNumber')); return getBotNum(conn); }
const GROUP_REACTS = { tagall: '📢', hidetag: '👻', tagadmins: '🛡', kick: '🚫', remove: '🚫', kick2: '🚫', kickall: '💥', promote: '⬆️', demote: '⬇️', add: '➕', glink: '🔗', revoke: '🔗', mute: '🔇', unmute: '🔊', open: '🔊', close: '🔇', setname: '✏️', setdesc: '✏️', setgpp: '🖼️', ginvite: '📩', groupinfo: 'ℹ️', welcome: '👋', goodbye: '👋', warn: '⚠️', unwarn: '✅', poll: '📊', delete: '🗑️', botnumber: '📱', checkadmin: '🛡', setwelcome: '👋', setgoodbye: '👋', antibadword: '🚫', antispam: '🛡️', approve: '✅', reject: '❌', requests: '📩', lock: '🔒', unlock: '🔓', editinfo: '✏️', getwarns: '⚠️', resetwarns: '🧹', userinfo: '👤', whois: '👤', admins: '🛡', members: '👥', rules: '📜', setrules: '📜', invite: '🔗', kickme: '😂', disappear: '⏳', onlyadmin: '🔒', everyone: '🔓' };
function gcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: GROUP_REACTS[(ctx.name || opts.pattern || '').toLowerCase()] || '👥', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] group cmd failed:', e.message); try { await ctx.reply(detailsBox('❌ FAILED', [`❌ Command failed`, `❌ Error: ${e.message}`])); } catch {} }
  });
}
function isBotAdminHere(conn, participants) {
  const botNum = getBotNum(conn);
  if (!botNum) return false;
  return (participants || []).some(p => { if (!p.admin) return false; return [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum); });
}
async function needBotAdmin(conn, from, participants, reply) {
  let list = participants || [];
  if (!isBotAdminHere(conn, list)) { const meta = await conn.groupMetadata(from).catch(() => null); if (meta?.participants) list = meta.participants; }
  if (!isBotAdminHere(conn, list)) { await reply(detailsBox('⚠️ BOT NOT ADMIN', [`⚠️ Make me a group admin first.`, `📱 Bot Number: +${getBotNum(conn)}`, `👑 Owner: +${getOwnerNum(conn)}`])); return false; }
  return true;
}
// ✅ FIX 2 - Targets from mek.message FIRST
function targets(ctx) {
  const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo || ctx.message?.extendedTextMessage?.contextInfo;
  const mentioned = ctxInfo?.mentionedJid || [];
  if (mentioned.length) return mentioned;
  if (ctxInfo?.participant) return [ctxInfo.participant];
  return [];
}
function targetOne(ctx) {
  const list = targets(ctx);
  if (list.length) return list[0];
  if (ctx.text) { const n = ctx.text.replace(/[^0-9]/g, ''); if (n) return n + '@s.whatsapp.net'; }
  return null;
}
async function sendTag(ctx, text, t) { await ctx.conn.sendMessage(ctx.from, { text, mentions: [t] }, { quoted: ctx.mek }).catch(() => ctx.reply(text)); }
function getWarns() { try { if (!fs.existsSync(WARNS_FILE)) return {}; return JSON.parse(fs.readFileSync(WARNS_FILE, 'utf8')) || {}; } catch { return {}; } }
function saveWarns(w) { try { fs.mkdirSync(path.dirname(WARNS_FILE), { recursive: true }); fs.writeFileSync(WARNS_FILE, JSON.stringify(w, null, 2)); } catch {} }
const BADWORDS = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'sex', 'dick', 'pussy', 'motherfucker', 'mf', 'hure', 'mbwa'];
// ✅ FIX 3 - Warn key = group + user
const warnKey = (from, jid) => `${from}::${jid}`;

// ---------- INFO ----------
gcmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber', 'myid'], desc: 'Show bot number', category: 'group', group: true }, async ({ conn, reply }) => reply(detailsBox('🤖 BOT NUMBER', [`📱 Bot Number: +${getBotNum(conn)}`, `👑 Owner Number: +${getOwnerNum(conn)}`, `🆔 JID: ${conn.user.id}`, `🆔 LID: ${conn.user.lid || 'none'}`, `✅ Bot is connected ✅`])));
gcmd({ pattern: 'checkadmin', desc: 'Check if bot is admin', category: 'group', group: true }, async ({ conn, from, participants, reply }) => { const meta = await conn.groupMetadata(from).catch(() => null); const list = meta?.participants || participants || []; const botNum = getBotNum(conn); const botEntry = list.find(p => [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum)); reply(detailsBox('🤖 BOT ADMIN CHECK', [`📱 Bot: +${botNum}`, `👑 Owner: +${getOwnerNum(conn)}`, `🆔 JID: ${conn.user.id}`, `🆔 LID: ${conn.user.lid || 'none'}`, `👥 Found: ${botEntry ? 'YES ✅' : 'NO ❌'}`, `🛡 Admin: ${botEntry?.admin ? 'YES ✅' : 'NO ❌'}`, `👥 Group: ${meta?.subject || 'Unknown'}`])); });
gcmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info - REAL', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); if (!meta) return reply(detailsBox('❌ GROUP INFO', [`❌ Failed to load group info`])); const admins = participants.filter(p => p.admin).length; reply(detailsBox('ℹ️ GROUP INFO', [`📛 Name: ${meta.subject}`, `🆔 ID: ${meta.id}`, `👥 Members: ${participants.length}`, `🛡 Admins: ${admins}`, `👤 Non-Admins: ${participants.length - admins}`, `👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}`, `📝 Description: ${meta.desc || 'No description'}`, `🔒 Only admins can send: ${meta.announce ? 'YES' : 'NO'}`, `✏️ Only admins can edit info: ${meta.restrict ? 'YES' : 'NO'}`, `⏳ Disappearing: ${meta.ephemeralDuration ? meta.ephemeralDuration + 's' : 'OFF'}`])); });
gcmd({ pattern: 'userinfo', alias: ['whois'], desc: 'User info - mention/reply', category: 'group', group: true }, async ({ conn, from, reply, participants, mek, text }) => { const t = targetOne({ message: mek.message, mek, text }); if (!t) return reply(detailsBox('👤 USER INFO', [`❌ Mention or reply to someone`, `⌨️ Usage: .userinfo @user`])); const p = participants.find(x => num(x.id) === num(t)); const warns = getWarns(); reply(detailsBox('👤 USER INFO', [`📱 Number: +${num(t)}`, `🆔 JID: ${t}`, `🛡 Admin: ${p?.admin ? 'YES ✅' : 'NO'}`, `⚠️ Warns: ${warns[warnKey(from, t)] || 0}/3`, `👥 Group: ${from}`, `📅 Joined: Unknown (WhatsApp does not expose)`])); });
gcmd({ pattern: 'admins', desc: 'List admins - REAL', category: 'group', group: true }, async ({ conn, from, mek, reply, participants }) => { const a = participants.filter(p => p.admin); const ids = a.map(p => p.id); const lines = a.map(p => `› @${num(p.id)} ${p.admin === 'superadmin' ? '(Owner)' : ''}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ADMINS (${a.length})`, [lines, `👥 Total Members: ${participants.length}`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'members', desc: 'Members count + list', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); reply(detailsBox(`👥 ${meta?.subject || 'GROUP'} - MEMBERS`, [`👥 Members: ${participants.length}`, `🛡 Admins: ${participants.filter(p => p.admin).length}`, `👤 Non-admins: ${participants.filter(p => !p.admin).length}`, `🆔 Group ID: ${from}`])); });

// ---------- TAG ----------
gcmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { const ids = participants.map(p => p.id); const lines = ids.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`📣 ${text || 'Attention everyone'}`, [lines, `👥 Tagged: ${ids.length} members`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'hidetag', desc: 'Silently tag all', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { if (!text) return; await conn.sendMessage(from, { text: text + FOOT, mentions: participants.map(p => p.id) }, { quoted: mek }); });
gcmd({ pattern: 'tagadmins', desc: 'Mention admins', category: 'group', group: true }, async ({ conn, from, mek, participants, text }) => { const admins = participants.filter(p => p.admin).map(p => p.id); const lines = admins.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ${text || 'Admins'}`, [lines, `🛡 Admins Tagged: ${admins.length}`]), mentions: admins }, { quoted: mek }); });

// ---------- ADMIN ----------
for (const [pattern, action, verb] of [['kick', 'remove', 'removed'], ['promote', 'promote', 'promoted'], ['demote', 'demote', 'demoted']]) {
  gcmd({ pattern, desc: `${pattern} a member`, category: 'group', group: true, admin: true }, async (ctx) => {
    if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
    const list = targets(ctx);
    if (!list.length) return ctx.reply(detailsBox(`🚫 ${pattern.toUpperCase()}`, [`❌ Please mention or reply to someone`, `⌨️ Usage: .${pattern} @user`]));
    if (pattern === 'kick' && list.some(id => num(id) === getOwnerNum(ctx.conn))) return ctx.reply(detailsBox('❌ CANNOT KICK', [`❌ The owner cannot be removed`]));
    await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
    ctx.reply(detailsBox(`✅ ${pattern.toUpperCase()} DONE`, [`✅ ${list.length} member(s) ${verb}.`, `👤 Users: ${list.map(id => '@' + num(id)).join(', ')}`]));
  });
}
gcmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('🚫 REMOVE', [`❌ Mention, reply, or send number.`, `⌨️ Usage: .remove @user`])); if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(detailsBox('❌ CANNOT REMOVE', [`❌ The owner cannot be removed`])); await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove'); await sendTag(ctx, detailsBox('✅ REMOVED', [`✅ Removed @${num(t)}`, `📱 Number: +${num(t)}`]), t); });
gcmd({ pattern: 'kickall', desc: 'Remove all non-admins (owner only)', category: 'group', group: true, owner: true }, async ({ conn, from, participants, reply }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ownerNum = getOwnerNum(conn); const botNum = getBotNum(conn); const victims = participants.filter(p => !p.admin && num(p.id) !== ownerNum && num(p.id) !== botNum).map(p => p.id); if (!victims.length) return reply(detailsBox('💥 KICKALL', [`❌ No non-admin members`])); for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); } reply(detailsBox('💥 KICKALL DONE', [`✅ Removed ${victims.length} members`, `🛡 Admins kept: ${participants.filter(p => p.admin).length}`])); });
gcmd({ pattern: 'add', desc: 'Add member by number', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('➕ ADD', [`❌ Usage: .add <number>`, `💡 Example: .add 263776196948`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ ADDED', [`✅ Added @${n}`, `📱 Number: +${n}`])); } catch { reply(detailsBox('❌ ADD FAILED', [`❌ Failed. Number may have privacy / not on WhatsApp`, `📱 Tried: +${n}`])); } });
gcmd({ pattern: 'ginvite', alias: ['gadd'], desc: 'Invite user by number', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('📩 GINVITE', [`❌ Usage: .ginvite <number>`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ INVITED', [`✅ Invited @${n}`])); } catch { const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 INVITE LINK', [`🔗 Send this link: https://chat.whatsapp.com/${code}`, `📱 For: +${n}`])); } });
gcmd({ pattern: 'kickme', desc: 'Kick yourself', category: 'group', group: true }, async ({ conn, from, sender, reply }) => { await conn.groupParticipantsUpdate(from, [sender], 'remove'); });

// ---------- REQUESTS ----------
gcmd({ pattern: 'requests', desc: 'List pending join requests', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; try { const req = await conn.groupRequestParticipantsList(from).catch(() => []); if (!req.length) return reply(detailsBox('📩 REQUESTS', [`📩 No pending join requests`])); reply(detailsBox(`📩 PENDING REQUESTS (${req.length})`, [...req.map(r => `› @${num(r.jid || r.id)}`), ``, `⌨️ .approve all`, `⌨️ .reject all`])); } catch { reply(detailsBox('❌ REQUESTS', [`❌ No join approval / bot cannot see requests`])); } });
gcmd({ pattern: 'approve', desc: 'Approve join request', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'approve').catch(() => {}); return ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${req.length} requests`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('✅ APPROVE', [`❌ Usage: .approve @user OR .approve all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'approve'); ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${list.length} request(s)`])); });
gcmd({ pattern: 'reject', desc: 'Reject join request', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'reject').catch(() => {}); return ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${req.length} requests`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('❌ REJECT', [`❌ Usage: .reject @user OR .reject all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'reject'); ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${list.length} request(s)`])); });

// ---------- LINK / SETTINGS ----------
gcmd({ pattern: 'glink', alias: ['grouplink2', 'getlink', 'invite'], desc: 'Get group invite link', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 GROUP LINK', [`🔗 Link: https://chat.whatsapp.com/${code}`])); });
gcmd({ pattern: 'revoke', desc: 'Revoke invite link', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupRevokeInvite(from); reply(detailsBox('🔗 LINK REVOKED', [`✅ Old link revoked`, `🔗 New link: https://chat.whatsapp.com/${code}`])); });
gcmd({ pattern: 'mute', desc: 'Only admins can send', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 GROUP MUTED', [`🔇 Only admins can send.`])); });
gcmd({ pattern: 'unmute', desc: 'Everyone can send', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 GROUP UNMUTED', [`🔊 Everyone can send.`])); });
gcmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 GROUP OPENED', [`🔊 Group opened`])); });
gcmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 GROUP CLOSED', [`🔇 Group closed`])); });
gcmd({ pattern: 'lock', alias: ['onlyadmin', 'editinfo'], desc: 'Only admins can edit info', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'locked'); reply(detailsBox('🔒 GROUP LOCKED', [`🔒 Only admins can edit name/desc/pic.`])); });
gcmd({ pattern: 'unlock', alias: ['everyone'], desc: 'Everyone can edit info', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'unlocked'); reply(detailsBox('🔓 GROUP UNLOCKED', [`🔓 Everyone can edit.`])); });
gcmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETNAME', [`❌ Usage: .setname POUNDZ GROUP`])); await conn.groupUpdateSubject(from, text); reply(detailsBox('✅ NAME CHANGED', [`✅ New name: ${text}`])); });
gcmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group description', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETDESC', [`❌ Usage: .setdesc Welcome to POUNDZ`])); await conn.groupUpdateDescription(from, text); reply(detailsBox('✅ DESC UPDATED', [`✅ New Desc: ${text}`])); });
gcmd({ pattern: 'setgpp', alias: ['grouppp', 'setgrouppp'], desc: 'Change group pic - reply to image', category: 'group', group: true, admin: true }, async ({ conn, from, quoted, reply, participants, mek }) => {
  if (!await needBotAdmin(conn, from, participants, reply)) return;
  const imgMsg = quoted?.message?.imageMessage || mek?.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
  if (!imgMsg) return reply(detailsBox('🖼️ SETGPP', [`❌ Reply to an image with .setgpp`, `⌨️ Usage: Reply to image + .setgpp`]));
  try {
    const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
    const stream = await downloadContentFromMessage(imgMsg, 'image');
    let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
    await conn.updateProfilePicture(from, b);
    reply(detailsBox('🖼️ GROUP PIC CHANGED', [`✅ Group pic updated ✅`]));
  } catch (e) { reply(detailsBox('❌ SETGPP FAILED', [`❌ ${e.message}`])); }
});
gcmd({ pattern: 'disappear', desc: 'Disappearing messages', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => {
  if (!await needBotAdmin(conn, from, participants, reply)) return;
  const map = { 'off': 0, '24h': 86400, '7d': 604800, '90d': 7776000 };
  const v = map[(text || '').toLowerCase()] ?? null;
  if (v === null) return reply(detailsBox('⏳ DISAPPEAR', [`⌨️ Usage: .disappear off / 24h / 7d / 90d`]));
  await conn.groupToggleEphemeral(from, v);
  reply(detailsBox('⏳ DISAPPEARING', [`✅ Set to: ${text}`]));
});

// ---------- WELCOME / GOODBYE / RULES ----------
gcmd({ pattern: 'welcome', desc: 'Welcome on/off for this group', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  const a = (text || '').toLowerCase();
  if (a === 'on') { gset(from, 'welcome', true); return reply(detailsBox('👋 WELCOME ON ✅', [`✅ Welcome ON for this group`])); }
  if (a === 'off') { gset(from, 'welcome', false); return reply(detailsBox('👋 WELCOME OFF ❌', [`❌ Welcome OFF for this group`])); }
  return reply(detailsBox('👋 WELCOME', [`📊 Current: ${gget(from, 'welcome') ? 'ON ✅' : 'OFF ❌'}`, `⌨️ Usage: .welcome on / off`, `⌨️ Custom: .setwelcome Hello @user welcome!`]));
});
gcmd({ pattern: 'goodbye', desc: 'Goodbye on/off for this group', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  const a = (text || '').toLowerCase();
  if (a === 'on') { gset(from, 'goodbye', true); return reply(detailsBox('👋 GOODBYE ON ✅', [`✅ Goodbye ON for this group`])); }
  if (a === 'off') { gset(from, 'goodbye', false); return reply(detailsBox('👋 GOODBYE OFF ❌', [`❌ Goodbye OFF for this group`])); }
  return reply(detailsBox('👋 GOODBYE', [`📊 Current: ${gget(from, 'goodbye') ? 'ON ✅' : 'OFF ❌'}`, `⌨️ Usage: .goodbye on / off`]));
});
gcmd({ pattern: 'setwelcome', desc: 'Set custom welcome', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  if (!text) return reply(detailsBox('👋 SETWELCOME', [`⌨️ Usage: .setwelcome Hello @user, welcome to @group!`, `📊 Current: ${gget(from, 'welcomeText') || 'Default'}`]));
  gset(from, 'welcomeText', text); gset(from, 'welcome', true);
  reply(detailsBox('👋 WELCOME SET', [`✅ New welcome: ${text}`, `💡 Use @user for tag, @group for name`]));
});
gcmd({ pattern: 'setgoodbye', desc: 'Set custom goodbye', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  if (!text) return reply(detailsBox('👋 SETGOODBYE', [`⌨️ Usage: .setgoodbye Bye @user, we will miss you!`]));
  gset(from, 'goodbyeText', text); gset(from, 'goodbye', true);
  reply(detailsBox('👋 GOODBYE SET', [`✅ New goodbye: ${text}`]));
});
gcmd({ pattern: 'rules', desc: 'Show group rules', category: 'group', group: true }, async ({ from, reply }) => {
  const r = gget(from, 'rules') || '1. No spam\n2. Respect admins\n3. No bad words\n4. No links without permission';
  reply(detailsBox('📜 GROUP RULES', [r]));
});
gcmd({ pattern: 'setrules', desc: 'Set group rules', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  if (!text) return reply(detailsBox('📜 SETRULES', [`⌨️ Usage: .setrules 1. No spam...`]));
  gset(from, 'rules', text);
  reply(detailsBox('📜 RULES SET', [`✅ New rules saved`]));
});

// ---------- WARN SYSTEM - FIXED per-group ----------
gcmd({ pattern: 'warn', desc: 'Warn member - 3 warns = kick', category: 'group', group: true, admin: true }, async (ctx) => {
  if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
  const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('⚠️ WARN', [`❌ Mention / reply to someone`, `⌨️ Usage: .warn @user`]));
  const warns = getWarns(); const k = warnKey(ctx.from, t); warns[k] = (warns[k] || 0) + 1; saveWarns(warns);
  if (warns[k] >= 3) {
    await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove').catch(() => {});
    delete warns[k]; saveWarns(warns);
    return ctx.reply(detailsBox('🚫 KICKED - 3 WARNS', [`🚫 @${num(t)} kicked - 3 warns`]));
  }
  await sendTag(ctx, detailsBox('⚠️ WARNED', [`⚠️ @${num(t)} warned`, `⚠️ Warns: ${warns[k]}/3`, `📝 Reason: ${ctx.text || 'No reason'}`]), t);
});
gcmd({ pattern: 'unwarn', desc: 'Remove warn', category: 'group', group: true, admin: true }, async (ctx) => {
  const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('✅ UNWARN', [`❌ Mention someone`, `⌨️ Usage: .unwarn @user`]));
  const warns = getWarns(); const k = warnKey(ctx.from, t); warns[k] = Math.max(0, (warns[k] || 0) - 1); saveWarns(warns);
  ctx.reply(detailsBox('✅ UNWARNED', [`✅ @${num(t)} unwarned`, `⚠️ Warns now: ${warns[k]}/3`]));
});
gcmd({ pattern: 'getwarns', desc: 'Check warns', category: 'group', group: true }, async (ctx) => {
  const t = targetOne(ctx) || ctx.sender; const warns = getWarns();
  ctx.reply(detailsBox('⚠️ WARNS', [`👤 @${num(t)}`, `⚠️ Warns: ${warns[warnKey(ctx.from, t)] || 0}/3`]));
});
gcmd({ pattern: 'resetwarns', desc: 'Reset all warns', category: 'group', group: true, admin: true }, async ({ reply }) => { saveWarns({}); reply(detailsBox('🧹 WARNS RESET', [`✅ All warns cleared`])); });

// ---------- POLL / DELETE / ANTI ----------
gcmd({ pattern: 'poll', desc: 'Create poll', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, mek }) => {
  if (!text) return reply(detailsBox('📊 POLL', [`⌨️ Usage: .poll Question | Option1 | Option2`, `💡 Example: .poll Best bot? | POUNDZ | Others`]));
  const parts = text.split('|').map(s => s.trim()).filter(Boolean);
  if (parts.length < 3) return reply(detailsBox('📊 POLL', [`❌ Need question + 2 options`, `⌨️ .poll Question | Opt1 | Opt2`]));
  await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek });
});
// ✅ FIX 5 - Delete: fromMe false when deleting member's msg
gcmd({ pattern: 'delete', alias: ['del'], desc: 'Delete message - reply to it', category: 'group', group: true, admin: true }, async ({ conn, from, mek, reply }) => {
  const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo;
  const key = ctxInfo?.stanzaId ? { remoteJid: from, fromMe: ctxInfo.participant ? false : true, id: ctxInfo.stanzaId, participant: ctxInfo.participant } : null;
  if (!key) return reply(detailsBox('🗑️ DELETE', [`❌ Reply to a message to delete it`]));
  await conn.sendMessage(from, { delete: key });
});
gcmd({ pattern: 'antibadword', desc: 'Antibadword on/off for this group', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  const a = (text || '').toLowerCase();
  if (a === 'on') { gset(from, 'antibadword', true); return reply(detailsBox('🤬 ANTIBADWORD ON ✅', [`✅ Bad words will be deleted`])); }
  if (a === 'off') { gset(from, 'antibadword', false); return reply(detailsBox('🤬 ANTIBADWORD OFF ❌', [`❌ Off`])); }
  return reply(detailsBox('🤬 ANTIBADWORD', [`📊 Current: ${gget(from, 'antibadword') ? 'ON ✅' : 'OFF ❌'}`, `⌨️ Usage: .antibadword on / off`]));
});
gcmd({ pattern: 'antispam', desc: 'Antispam on/off for this group', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => {
  const a = (text || '').toLowerCase();
  if (a === 'on') { gset(from, 'antispam', true); return reply(detailsBox('🛡️ ANTISPAM ON ✅', [`✅ Spam will be deleted`])); }
  if (a === 'off') { gset(from, 'antispam', false); return reply(detailsBox('🛡️ ANTISPAM OFF ❌', [`❌ Off`])); }
  return reply(detailsBox('🛡️ ANTISPAM', [`📊 Current: ${gget(from, 'antispam') ? 'ON ✅' : 'OFF ❌'}`]));
});

// ---------- WELCOME / GOODBYE AUTO ----------
if (onGroupUpdate) {
  onGroupUpdate(async ({ conn, update }) => {
    try {
      const { id, participants, action } = update;
      if (!id || !participants?.length) return;
      const meta = await conn.groupMetadata(id).catch(() => null);
      const groupName = meta?.subject || 'Group';
      for (const p of participants) {
        if (action === 'add') {
          const local = gget(id, 'welcome');
          if (local === false) continue; // ✅ FIX 4 - Local OFF wins
          const globalOn = settings.get('welcome');
          if (!globalOn && !local) continue;
          const txt = gget(id, 'welcomeText') || `👋 Welcome @${num(p)} to *${groupName}*!\n\n📜 Read rules: .rules\n🦋 POUNDZ-MD`;
          await conn.sendMessage(id, { text: txt, mentions: [p] }).catch(() => {});
        }
        if (action === 'remove') {
          const local = gget(id, 'goodbye');
          if (local === false) continue; // ✅ FIX 4 - Local OFF wins
          const globalOn = settings.get('goodbye');
          if (!globalOn && !local) continue;
          const txt = gget(id, 'goodbyeText') || `👋 Bye @${num(p)}, we will miss you! 😢\n🦋 POUNDZ-MD`;
          await conn.sendMessage(id, { text: txt, mentions: [p] }).catch(() => {});
        }
      }
    } catch (e) { console.log('[POUNDZ] welcome/goodbye failed:', e.message); }
  });
}
console.log('[POUNDZ] plugins/group/group.js loaded - FIXED - Owner + Targets + Warns per-group + Welcome local OFF + Delete');
