const fs = require('fs');
const path = require('path');
const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const WARNS_FILE = path.join(__dirname, '..', 'warns.json');
const gkey = (from, k) => `${k}_${from}`;
const gget = (from, k) => settings.get(gkey(from, k));
const gset = (from, k, v) => settings.set(gkey(from, k), v);
function getBotNum(conn) { return num(conn?.user?.id || ''); }
function getOwnerNum(conn) { return getBotNum(conn); }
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
function targets(ctx) {
  const ctxInfo = ctx.message?.extendedTextMessage?.contextInfo || ctx.mek?.message?.extendedTextMessage?.contextInfo;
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
function getWarns() { try { return JSON.parse(fs.readFileSync(WARNS_FILE)); } catch { return {}; } }
function saveWarns(w) { fs.writeFileSync(WARNS_FILE, JSON.stringify(w, null, 2)); }
const BADWORDS = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'sex', 'dick', 'pussy', 'motherfucker', 'mf', 'hure', 'mbwa'];

gcmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber', 'myid'], desc: 'Show bot number', category: 'group', group: true }, async ({ conn, reply }) => reply(detailsBox('🤖 BOT NUMBER', [`📱 Bot Number: +${getBotNum(conn)}`, `👑 Owner Number: +${getOwnerNum(conn)}`, `🆔 JID: ${conn.user.id}`, `🆔 LID: ${conn.user.lid || 'none'}`, `✅ Bot is connected ✅`])));
gcmd({ pattern: 'checkadmin', desc: 'Check if bot is admin', category: 'group', group: true }, async ({ conn, from, participants, reply }) => { const meta = await conn.groupMetadata(from).catch(() => null); const list = meta?.participants || participants || []; const botNum = getBotNum(conn); const botEntry = list.find(p => [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum)); reply(detailsBox('🤖 BOT ADMIN CHECK', [`📱 Bot: +${botNum}`, `👑 Owner: +${getOwnerNum(conn)}`, `🆔 JID: ${conn.user.id}`, `🆔 LID: ${conn.user.lid || 'none'}`, `👥 Found: ${botEntry ? 'YES ✅' : 'NO ❌'}`, `🛡 Admin: ${botEntry?.admin ? 'YES ✅' : 'NO ❌'}`, `👥 Group: ${meta?.subject || 'Unknown'}`])); });
gcmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info - REAL', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); if (!meta) return reply(detailsBox('❌ GROUP INFO', [`❌ Failed to load group info`])); const admins = participants.filter(p => p.admin).length; reply(detailsBox('ℹ️ GROUP INFO', [`📛 Name: ${meta.subject}`, `🆔 ID: ${meta.id}`, `👥 Members: ${participants.length}`, `🛡 Admins: ${admins}`, `👤 Non-Admins: ${participants.length - admins}`, `👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}`, `📝 Description: ${meta.desc || 'No description'}`, `🔒 Only admins can send: ${meta.announce ? 'YES' : 'NO'}`, `✏️ Only admins can edit info: ${meta.restrict ? 'YES' : 'NO'}`, `⏳ Disappearing: ${meta.ephemeralDuration ? meta.ephemeralDuration + 's' : 'OFF'}`])); });
gcmd({ pattern: 'userinfo', alias: ['whois'], desc: 'User info - mention/reply', category: 'group', group: true }, async ({ conn, from, reply, participants, mek, text }) => { const t = targetOne({ message: mek.message, mek, text }); if (!t) return reply(detailsBox('👤 USER INFO', [`❌ Mention or reply to someone`, `⌨️ Usage: .userinfo @user`])); const p = participants.find(x => num(x.id) === num(t)); const warns = getWarns(); reply(detailsBox('👤 USER INFO', [`📱 Number: +${num(t)}`, `🆔 JID: ${t}`, `🛡 Admin: ${p?.admin ? 'YES ✅' : 'NO'}`, `⚠️ Warns: ${warns[t] || 0}/3`, `👥 Group: ${from}`, `📅 Joined: Unknown (WhatsApp does not expose)`])); });
gcmd({ pattern: 'admins', desc: 'List admins - REAL', category: 'group', group: true }, async ({ conn, from, mek, reply, participants }) => { const a = participants.filter(p => p.admin); const ids = a.map(p => p.id); const lines = a.map(p => `› @${num(p.id)} ${p.admin === 'superadmin' ? '(Owner)' : ''}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ADMINS (${a.length})`, [lines, `👥 Total Members: ${participants.length}`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'members', desc: 'Members count + list', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); reply(detailsBox(`👥 ${meta?.subject || 'GROUP'} - MEMBERS`, [`👥 Members: ${participants.length}`, `🛡 Admins: ${participants.filter(p => p.admin).length}`, `👤 Non-admins: ${participants.filter(p => !p.admin).length}`, `🆔 Group ID: ${from}`])); });

gcmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { const ids = participants.map(p => p.id); const lines = ids.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`📣 ${text || 'Attention everyone'}`, [lines, `👥 Tagged: ${ids.length} members`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'hidetag', desc: 'Silently tag all', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { if (!text) return; await conn.sendMessage(from, { text: text + FOOT, mentions: participants.map(p => p.id) }, { quoted: mek }); });
gcmd({ pattern: 'tagadmins', desc: 'Mention admins', category: 'group', group: true }, async ({ conn, from, mek, participants, text }) => { const admins = participants.filter(p => p.admin).map(p => p.id); const lines = admins.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ${text || 'Admins'}`, [lines, `🛡 Admins Tagged: ${admins.length}`]), mentions: admins }, { quoted: mek }); });

for (const [pattern, action, verb] of [['kick', 'remove', 'removed'], ['promote', 'promote', 'promoted'], ['demote', 'demote', 'demoted']]) {
  gcmd({ pattern, desc: `${pattern} a member (mention or reply)`, category: 'group', group: true, admin: true }, async (ctx) => {
    if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
    const list = targets(ctx);
    if (!list.length) return ctx.reply(detailsBox(`🚫 ${pattern.toUpperCase()}`, [`❌ Please mention or reply to someone to ${pattern}.`, `⌨️ Usage: .${pattern} @user`]));
    if (pattern === 'kick' && list.some(id => num(id) === getOwnerNum(ctx.conn))) return ctx.reply(detailsBox('❌ CANNOT KICK', [`❌ The owner cannot be removed`]));
    await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
    ctx.reply(detailsBox(`✅ ${pattern.toUpperCase()} DONE`, [`✅ ${list.length} member(s) ${verb}.`, `👤 Users: ${list.map(id => '@' + num(id)).join(', ')}`, `👥 Group: ${ctx.from}`]));
  });
}
gcmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('🚫 REMOVE', [`❌ Please mention, reply, or send number.`, `⌨️ Usage: .remove @user`])); if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(detailsBox('❌ CANNOT REMOVE', [`❌ The owner cannot be removed`])); await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove'); await sendTag(ctx, detailsBox('✅ REMOVED', [`✅ Removed @${num(t)}`, `📱 Number: +${num(t)}`, `👥 Group: ${ctx.from}`]), t); });
gcmd({ pattern: 'kickall', desc: 'Remove all non-admins (owner only)', category: 'group', group: true, owner: true }, async ({ conn, from, participants, reply }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ownerNum = getOwnerNum(conn); const victims = participants.filter(p => !p.admin && num(p.id) !== ownerNum).map(p => p.id); if (!victims.length) return reply(detailsBox('💥 KICKALL', [`❌ There are no non-admin members to remove`])); for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); } reply(detailsBox('💥 KICKALL DONE', [`✅ Removed ${victims.length} members`, `🛡 Admins kept: ${participants.filter(p => p.admin).length}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'add', desc: 'Add member by number - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('➕ ADD', [`❌ Usage: .add <number with country code>`, `💡 Example: .add 263776196948`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ ADDED', [`✅ Added @${n}`, `📱 Number: +${n}`, `👥 Group: ${from}`])); } catch { reply(detailsBox('❌ ADD FAILED', [`❌ Failed. Number may have privacy / not on WhatsApp`, `📱 Tried: +${n}`])); } });
gcmd({ pattern: 'ginvite', alias: ['gadd'], desc: 'Invite user by number', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('📩 GINVITE', [`❌ Usage: .ginvite <number>`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ INVITED', [`✅ Invited @${n}`, `📱 Number: +${n}`])); } catch { const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 INVITE LINK', [`🔗 Send this link: https://chat.whatsapp.com/${code}`, `📱 For: +${n}`])); } });

gcmd({ pattern: 'requests', desc: 'List pending join requests - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; try { const req = await conn.groupRequestParticipantsList(from).catch(() => []); if (!req.length) return reply(detailsBox('📩 REQUESTS', [`📩 No pending join requests`, `👥 Group: ${from}`])); reply(detailsBox(`📩 PENDING REQUESTS (${req.length})`, [...req.map(r => `› @${num(r.jid || r.id)}`), ``, `⌨️ Approve all: .approve all`, `⌨️ Reject all: .reject all`])); } catch { reply(detailsBox('❌ REQUESTS', [`❌ This group has no join approval / bot cannot see requests`])); } });
gcmd({ pattern: 'approve', desc: 'Approve join request - .approve @user / all', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'approve').catch(() => {}); return ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${req.length} requests`, `👥 Group: ${ctx.from}`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('✅ APPROVE', [`❌ Usage: .approve @user OR .approve all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'approve'); ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${list.length} request(s)`, `👤 Users: ${list.map(id => '@' + num(id)).join(', ')}`])); });
gcmd({ pattern: 'reject', desc: 'Reject join request - .reject @user / all', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'reject').catch(() => {}); return ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${req.length} requests`, `👥 Group: ${ctx.from}`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('❌ REJECT', [`❌ Usage: .reject @user OR .reject all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'reject'); ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${list.length} request(s)`, `👤 Users: ${list.map(id => '@' + num(id)).join(', ')}`])); });

gcmd({ pattern: 'glink', alias: ['grouplink2', 'getlink', 'invite'], desc: 'Get group invite link - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 GROUP LINK', [`🔗 Link: https://chat.whatsapp.com/${code}`, `👥 Group: ${from}`, `⚠️ Share carefully`])); });
gcmd({ pattern: 'revoke', desc: 'Revoke invite link - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupRevokeInvite(from); reply(detailsBox('🔗 LINK REVOKED', [`✅ Old link revoked`, `🔗 New link: https://chat.whatsapp.com/${code}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'mute', desc: 'Only admins can send - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 GROUP MUTED', [`🔇 Group muted. Only admins can send.`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'unmute', desc: 'Everyone can send - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 GROUP UNMUTED', [`🔊 Group unmuted. Everyone can send.`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 GROUP OPENED', [`🔊 Group opened`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 GROUP CLOSED', [`🔇 Group closed`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'lock', alias: ['onlyadmin', 'editinfo'], desc: 'Only admins can edit group info - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'locked'); reply(detailsBox('🔒 GROUP LOCKED', [`🔒 Group info locked. Only admins can edit name/desc/pic.`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'unlock', alias: ['everyone'], desc: 'Everyone can edit group info - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'unlocked'); reply(detailsBox('🔓 GROUP UNLOCKED', [`🔓 Group info unlocked. Everyone can edit.`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETNAME', [`❌ Usage: .setname POUNDZ GROUP`])); await conn.groupUpdateSubject(from, text); reply(detailsBox('✅ NAME CHANGED', [`✅ Group name changed to: ${text}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group description - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETDESC', [`❌ Usage: .setdesc Welcome to POUNDZ`])); await conn.groupUpdateDescription(from, text); reply(detailsBox('✅ DESC UPDATED', [`✅ Description updated`, `📝 New Desc: ${text}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'setgpp', alias: ['grouppp', 'setgrouppp'], desc: 'Change group pic - reply to image - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, quoted, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!quoted?.message?.imageMessage) return reply(detailsBox('🖼️ SETGPP', [`❌ Please reply to an image with .setgpp`, `⌨️ Usage: Reply to image + .setgpp`])); try { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const stream = await downloadContentFromMessage(quoted.message.imageMessage, 'image'); let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]); await conn.updateProfilePicture(from, b); reply(detailsBox('✅ GROUP PIC UPDATED', [`✅ Group picture updated`, `👥 Group: ${from}`])); } catch { reply(detailsBox('❌ SETGPP FAILED', [`❌ Failed to update group picture`])); } });
gcmd({ pattern: 'disappear', alias: ['disappearing'], desc: 'Disappearing msgs - .disappear 24h / off - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants, text }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const v = (text || '').toLowerCase(); const map = { '24h': 86400, '7d': 604800, '90d': 7776000, 'off': 0, '0': 0 }; if (!(v in map)) return reply(detailsBox('⏳ DISAPPEAR', [`❌ Usage: .disappear 24h / 7d / 90d / off`, `📊 Current: Unknown`])); await conn.sendMessage(from, { text: '⏳ Disappearing updated' }, { ephemeralExpiration: map[v] }).catch(() => {}); reply(detailsBox('✅ DISAPPEAR SET', [`✅ Disappearing set to: ${v}`, `⏳ Seconds: ${map[v]}`, `👥 Group: ${from}`])); });

gcmd({ pattern: 'antibadword', desc: 'Antibadword on/off/kick - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off', 'kick'].includes(v)) return reply(detailsBox('🚫 ANTIBADWORD', [`📊 Current: ${gget(from, 'antibadword') || 'off'}`, `⌨️ Usage: .antibadword on / off / kick`, `👥 Group: ${from}`])); gset(from, 'antibadword', v); reply(detailsBox('✅ ANTIBADWORD CHANGED', [`✅ Antibadword: ${v.toUpperCase()}`, `👥 Group: THIS group only`])); });
gcmd({ pattern: 'antispam', desc: 'Antispam on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(detailsBox('🛡️ ANTISPAM', [`📊 Current: ${gget(from, 'antispam') || 'off'}`, `⌨️ Usage: .antispam on / off`, `👥 Group: ${from}`])); gset(from, 'antispam', v); reply(detailsBox('✅ ANTISPAM CHANGED', [`✅ Antispam: ${v.toUpperCase()}`, `👥 Group: THIS group only`])); });
gcmd({ pattern: 'welcome', desc: 'Welcome on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(detailsBox('👋 WELCOME', [`📊 Current: ${gget(from, 'welcome') || settings.get('welcome') || 'off'}`, `⌨️ Usage: .welcome on / off`, `👥 Group: ${from}`])); gset(from, 'welcome', v); reply(detailsBox('✅ WELCOME CHANGED', [`✅ Welcome: ${v.toUpperCase()}`, `👥 Group: THIS group only`])); });
gcmd({ pattern: 'goodbye', desc: 'Goodbye on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(detailsBox('👋 GOODBYE', [`📊 Current: ${gget(from, 'goodbye') || settings.get('goodbye') || 'off'}`, `⌨️ Usage: .goodbye on / off`, `👥 Group: ${from}`])); gset(from, 'goodbye', v); reply(detailsBox('✅ GOODBYE CHANGED', [`✅ Goodbye: ${v.toUpperCase()}`, `👥 Group: THIS group only`])); });
gcmd({ pattern: 'setwelcome', desc: 'Set custom welcome message', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(detailsBox('👋 SETWELCOME', [`❌ Usage: .setwelcome Welcome @user to {group} 🎉`, `💡 Use @user = new member, {group} = group name`])); gset(from, 'welcomeMsg', text); reply(detailsBox('✅ WELCOME MSG SET', [`✅ Welcome message set:`, `${text}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'setgoodbye', desc: 'Set custom goodbye message', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(detailsBox('👋 SETGOODBYE', [`❌ Usage: .setgoodbye Bye @user, we will miss you 👋`])); gset(from, 'goodbyeMsg', text); reply(detailsBox('✅ GOODBYE MSG SET', [`✅ Goodbye message set:`, `${text}`, `👥 Group: ${from}`])); });

gcmd({ pattern: 'warn', desc: 'Warn a member - 3 warns = kick', category: 'group', group: true, admin: true }, async (ctx) => {
  const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('⚠️ WARN', [`❌ Mention or reply to someone`, `⌨️ Usage: .warn @user`]));
  if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(detailsBox('❌ CANNOT WARN', [`❌ Cannot warn owner`]));
  const warns = getWarns(); warns[t] = (warns[t] || 0) + 1; saveWarns(warns);
  if (warns[t] >= 3) {
    if (await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) { await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove').catch(() => {}); }
    warns[t] = 0; saveWarns(warns);
    return ctx.reply(detailsBox('👢 KICKED - 3 WARNS', [`👢 @${num(t)} kicked - 3 warns`, `📱 Number: +${num(t)}`, `⚠️ Warns: 3/3`])); 
  }
  await sendTag(ctx, detailsBox('⚠️ WARNED', [`⚠️ @${num(t)} warned`, `⚠️ Warns: ${warns[t]}/3`, `📱 Number: +${num(t)}`, `⚠️ Next: ${warns[t] >= 2 ? '1 more = KICK' : 'Behave!'}`]), t);
});
gcmd({ pattern: 'unwarn', desc: 'Remove 1 warn', category: 'group', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('✅ UNWARN', [`❌ Mention or reply`, `⌨️ Usage: .unwarn @user`])); const warns = getWarns(); warns[t] = Math.max(0, (warns[t] || 0) - 1); saveWarns(warns); await sendTag(ctx, detailsBox('✅ UNWARNED', [`✅ @${num(t)} unwarned`, `⚠️ Now: ${warns[t]}/3`, `📱 Number: +${num(t)}`]), t); });
gcmd({ pattern: 'getwarns', desc: 'Show warns for user', category: 'group', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx) || ctx.sender; const warns = getWarns(); await sendTag(ctx, detailsBox('⚠️ WARNS', [`⚠️ @${num(t)} has ${warns[t] || 0}/3 warns`, `📱 Number: +${num(t)}`, `👥 Group: ${ctx.from}`]), t); });
gcmd({ pattern: 'resetwarns', desc: 'Reset all warns in group', category: 'group', group: true, admin: true }, async ({ reply }) => { saveWarns({}); reply(detailsBox('🧹 WARNS RESET', [`🧹 All warns reset`, `✅ Everyone now 0/3`])); });

gcmd({ pattern: 'rules', desc: 'Show group rules', category: 'group', group: true }, async ({ from, reply }) => { const r = gget(from, 'rules'); if (!r) return reply(detailsBox('📜 GROUP RULES', [`📜 No rules set yet.`, `⌨️ Admin: .setrules No spam, no links, respect everyone`])); reply(detailsBox('📜 GROUP RULES', [`${r}`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'setrules', desc: 'Set group rules', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(detailsBox('📜 SETRULES', [`❌ Usage: .setrules No spam, no links`])); gset(from, 'rules', text); reply(detailsBox('✅ RULES SET', [`✅ Rules set:`, `${text}`, `👥 Group: ${from}`])); });

gcmd({ pattern: 'poll', desc: 'Create poll - .poll Question | Opt1 | Opt2', category: 'group', group: true, admin: true }, async ({ conn, from, mek, text, reply }) => { if (!text) return reply(detailsBox('📊 POLL', [`❌ Usage: .poll Best player? | Winky D | Jah Prayzah`])); const parts = text.split('|').map(s => s.trim()).filter(Boolean); if (parts.length < 3) return reply(detailsBox('📊 POLL', [`❌ Need question + at least 2 options`, `⌨️ .poll Q | A | B`])); try { await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek }); } catch { reply(detailsBox('❌ POLL FAILED', [`❌ Poll failed - update Baileys`])); } });
gcmd({ pattern: 'delete', alias: ['del'], desc: 'Delete replied message (bot admin)', category: 'group', group: true, admin: true }, async ({ conn, from, quoted, mek, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo; if (!ctxInfo?.quotedMessage) return reply(detailsBox('🗑️ DELETE', [`❌ Reply to a message with .delete`])); await conn.sendMessage(from, { delete: { remoteJid: from, fromMe: ctxInfo.participant === conn.user.id, id: ctxInfo.stanzaId, participant: ctxInfo.participant } }).catch(() => {}); reply(detailsBox('🗑️ DELETED', [`✅ Message deleted`, `👥 Group: ${from}`])); });
gcmd({ pattern: 'kickme', desc: 'Remove yourself', category: 'group', group: true }, async ({ conn, from, sender, reply }) => { await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => reply(detailsBox('❌ KICKME', [`❌ Failed`]))); });

onGroupUpdate(async (conn, update) => {
  try {
    const { id, participants, action } = update;
    if (action !== 'add' && action !== 'remove') return;
    for (const p of participants) {
      const jid = typeof p === 'string' ? p : p.id;
      if (num(jid) === getBotNum(conn)) continue;
      if (action === 'add') {
        const on = gget(id, 'welcome') || settings.get('welcome');
        if (!on || on === 'off') continue;
        const custom = gget(id, 'welcomeMsg');
        const meta = await conn.groupMetadata(id).catch(() => null);
        const msg = (custom || `👋 Welcome @${num(jid)} to {group} 🎉\n\n📜 Read rules: .rules`).replace(/@user/g, `@${num(jid)}`).replace(/{group}/g, meta?.subject || 'Group');
        await conn.sendMessage(id, { text: detailsBox('👋 WELCOME', [msg, `👤 New Member: +${num(jid)}`, `👥 Group: ${meta?.subject || 'Group'}`]), mentions: [jid] }).catch(() => {});
      }
      if (action === 'remove') {
        const on = gget(id, 'goodbye') || settings.get('goodbye');
        if (!on || on === 'off') continue;
        const custom = gget(id, 'goodbyeMsg');
        const meta = await conn.groupMetadata(id).catch(() => null);
        const msg = (custom || `👋 Bye @${num(jid)}, we will miss you 😢`).replace(/@user/g, `@${num(jid)}`).replace(/{group}/g, meta?.subject || 'Group');
        await conn.sendMessage(id, { text: detailsBox('👋 GOODBYE', [msg, `👤 Left: +${num(jid)}`, `👥 Group: ${meta?.subject || 'Group'}`]), mentions: [jid] }).catch(() => {});
      }
    }
  } catch (e) { console.log('[POUNDZ] welcome/goodbye failed:', e.message); }
});

console.log('[POUNDZ] plugins/group.js loaded - FINAL - FIXED userinfo + admins BLUE tag - welcome/goodbye per-group - NEW Footer + MORE DETAILS');
