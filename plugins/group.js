const fs = require('fs');
const path = require('path');
const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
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
    try { await fn(ctx); } catch (e) { console.log('[POUNDZ] group cmd failed:', e.message); try { await ctx.reply('❌ Command failed' + FOOT); } catch {} }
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
  if (!isBotAdminHere(conn, list)) { await reply(`⚠️ Make me a group admin first.\n📱 Bot Number: +${getBotNum(conn)}${FOOT}`); return false; }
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

// --- INFO ---
gcmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber', 'myid'], desc: 'Show bot number', category: 'group', group: true }, async ({ conn, reply }) => reply(`🤖 *BOT NUMBER*\n\n📱 Bot Number: +${getBotNum(conn)}\n👑 Owner Number: +${getOwnerNum(conn)}\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\n\nBot is connected ✅${FOOT}`));
gcmd({ pattern: 'checkadmin', desc: 'Check if bot is admin', category: 'group', group: true }, async ({ conn, from, participants, reply }) => { const meta = await conn.groupMetadata(from).catch(() => null); const list = meta?.participants || participants || []; const botNum = getBotNum(conn); const botEntry = list.find(p => [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum)); reply(`🤖 BOT ADMIN CHECK\n\n📱 Bot: +${botNum}\n👑 Owner: +${getOwnerNum(conn)}\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\nFound: ${botEntry ? 'YES' : 'NO'}\nAdmin: ${botEntry?.admin ? 'YES ✅' : 'NO ❌'}${FOOT}`); });
gcmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info - REAL', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); if (!meta) return reply(`❌ Failed to load group info${FOOT}`); const admins = participants.filter(p => p.admin).length; reply(`GROUP INFO\n\n📛 Name: ${meta.subject}\n🆔 ID: ${meta.id}\n👥 Members: ${participants.length}\n🛡 Admins: ${admins}\n👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}\n📝 Description: ${meta.desc || 'No description'}\n🔒 Only admins can send: ${meta.announce ? 'YES' : 'NO'}\n✏️ Only admins can edit info: ${meta.restrict ? 'YES' : 'NO'}\n⏳ Disappearing: ${meta.ephemeralDuration ? meta.ephemeralDuration + 's' : 'OFF'}${FOOT}`); });
// ✅ FIXED 1: .userinfo - was text: '' (always failed on reply), now passes real text
gcmd({ pattern: 'userinfo', alias: ['whois'], desc: 'User info - mention/reply', category: 'group', group: true }, async ({ conn, from, reply, participants, mek, text }) => { const t = targetOne({ message: mek.message, mek, text }); if (!t) return reply(`Mention or reply to someone: .userinfo @user${FOOT}`); const p = participants.find(x => num(x.id) === num(t)); const warns = getWarns(); reply(`👤 *USER INFO*\n\n📱 Number: +${num(t)}\n🆔 JID: ${t}\n🛡 Admin: ${p?.admin ? 'YES ✅' : 'NO'}\n⚠️ Warns: ${warns[t] || 0}/3\n📅 Joined: Unknown (WhatsApp does not expose)${FOOT}`); });
// ✅ FIXED 2: .admins - now sends mentions:[], tags turn BLUE
gcmd({ pattern: 'admins', desc: 'List admins - REAL', category: 'group', group: true }, async ({ conn, from, mek, reply, participants }) => { const a = participants.filter(p => p.admin); const ids = a.map(p => p.id); const lines = a.map(p => `› @${num(p.id)} ${p.admin === 'superadmin' ? '(Owner)' : ''}`).join('\n'); await conn.sendMessage(from, { text: `🛡 *ADMINS (${a.length})*\n\n${lines}${FOOT}`, mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'members', desc: 'Members count + list', category: 'group', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); reply(`👥 *${meta?.subject || 'Group'}*\n\nMembers: ${participants.length}\nAdmins: ${participants.filter(p => p.admin).length}\nNon-admins: ${participants.filter(p => !p.admin).length}${FOOT}`); });

// --- TAGGING ---
gcmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { const ids = participants.map(p => p.id); const lines = ids.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: `📣 *${text || 'Attention everyone'}*\n\n${lines}${FOOT}`, mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'hidetag', desc: 'Silently tag all', category: 'group', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { if (!text) return; await conn.sendMessage(from, { text: text + FOOT, mentions: participants.map(p => p.id) }, { quoted: mek }); });
gcmd({ pattern: 'tagadmins', desc: 'Mention admins', category: 'group', group: true }, async ({ conn, from, mek, participants, text }) => { const admins = participants.filter(p => p.admin).map(p => p.id); const lines = admins.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: `🛡 *${text || 'Admins'}*\n\n${lines}${FOOT}`, mentions: admins }, { quoted: mek }); });

// --- KICK / PROMOTE / DEMOTE ---
for (const [pattern, action, verb] of [['kick', 'remove', 'removed'], ['promote', 'promote', 'promoted'], ['demote', 'demote', 'demoted']]) {
  gcmd({ pattern, desc: `${pattern} a member (mention or reply)`, category: 'group', group: true, admin: true }, async (ctx) => {
    if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
    const list = targets(ctx);
    if (!list.length) return ctx.reply(`Please mention or reply to someone to ${pattern}.${FOOT}`);
    if (pattern === 'kick' && list.some(id => num(id) === getOwnerNum(ctx.conn))) return ctx.reply(`❌ The owner cannot be removed${FOOT}`);
    await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
    ctx.reply(`✅ ${list.length} member(s) ${verb}.${FOOT}`);
  });
}
gcmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; const t = targetOne(ctx); if (!t) return ctx.reply(`Please mention, reply, or send number. Usage: .remove @user${FOOT}`); if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(`❌ The owner cannot be removed${FOOT}`); await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove'); await sendTag(ctx, `✅ Removed @${num(t)}${FOOT}`, t); });
gcmd({ pattern: 'kickall', desc: 'Remove all non-admins (owner only)', category: 'group', group: true, owner: true }, async ({ conn, from, participants, reply }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ownerNum = getOwnerNum(conn); const victims = participants.filter(p => !p.admin && num(p.id) !== ownerNum).map(p => p.id); if (!victims.length) return reply(`There are no non-admin members to remove${FOOT}`); for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); } reply(`✅ Removed ${victims.length} members${FOOT}`); });
gcmd({ pattern: 'add', desc: 'Add member by number - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(`Usage: .add <number with country code>${FOOT}`); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`✅ Added @${n}${FOOT}`); } catch { reply(`❌ Failed. Number may have privacy / not on WhatsApp${FOOT}`); } });
gcmd({ pattern: 'ginvite', alias: ['gadd'], desc: 'Invite user by number', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(`Usage: .ginvite <number>${FOOT}`); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`✅ Invited @${n}${FOOT}`); } catch { const code = await conn.groupInviteCode(from); reply(`🔗 Send this link: https://chat.whatsapp.com/${code}${FOOT}`); } });

// --- JOIN REQUESTS ---
gcmd({ pattern: 'requests', desc: 'List pending join requests - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; try { const req = await conn.groupRequestParticipantsList(from).catch(() => []); if (!req.length) return reply(`📩 No pending join requests${FOOT}`); reply(`📩 *PENDING REQUESTS (${req.length})*\n\n${req.map(r => `› @${num(r.jid || r.id)}`).join('\n')}\n\nApprove all: .approve all\nReject all: .reject all${FOOT}`); } catch { reply(`❌ This group has no join approval / bot cannot see requests${FOOT}`); } });
gcmd({ pattern: 'approve', desc: 'Approve join request - .approve @user / all', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'approve').catch(() => {}); return ctx.reply(`✅ Approved ${req.length} requests${FOOT}`); } const list = targets(ctx); if (!list.length) return ctx.reply(`Usage: .approve @user OR .approve all${FOOT}`); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'approve'); ctx.reply(`✅ Approved ${list.length} request(s)${FOOT}`); });
gcmd({ pattern: 'reject', desc: 'Reject join request - .reject @user / all', category: 'group', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'reject').catch(() => {}); return ctx.reply(`❌ Rejected ${req.length} requests${FOOT}`); } const list = targets(ctx); if (!list.length) return ctx.reply(`Usage: .reject @user OR .reject all${FOOT}`); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'reject'); ctx.reply(`❌ Rejected ${list.length} request(s)${FOOT}`); });

// --- GROUP SETTINGS ---
gcmd({ pattern: 'glink', alias: ['grouplink2', 'getlink', 'invite'], desc: 'Get group invite link - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupInviteCode(from); reply(`🔗 https://chat.whatsapp.com/${code}${FOOT}`); });
gcmd({ pattern: 'revoke', desc: 'Revoke invite link - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupRevokeInvite(from); reply(`🔗 New link: https://chat.whatsapp.com/${code}${FOOT}`); });
gcmd({ pattern: 'mute', desc: 'Only admins can send - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(`🔇 Group muted. Only admins can send.${FOOT}`); });
gcmd({ pattern: 'unmute', desc: 'Everyone can send - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(`🔊 Group unmuted.${FOOT}`); });
gcmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(`🔊 Group opened${FOOT}`); });
gcmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(`🔇 Group closed${FOOT}`); });
gcmd({ pattern: 'lock', alias: ['onlyadmin', 'editinfo'], desc: 'Only admins can edit group info - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'locked'); reply(`🔒 Group info locked. Only admins can edit name/desc/pic.${FOOT}`); });
gcmd({ pattern: 'unlock', alias: ['everyone'], desc: 'Everyone can edit group info - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'unlocked'); reply(`🔓 Group info unlocked. Everyone can edit.${FOOT}`); });
gcmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(`Usage: .setname POUNDZ GROUP${FOOT}`); await conn.groupUpdateSubject(from, text); reply(`✅ Group name changed to *${text}*${FOOT}`); });
gcmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group description - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(`Usage: .setdesc Welcome to POUNDZ${FOOT}`); await conn.groupUpdateDescription(from, text); reply(`✅ Description updated${FOOT}`); });
gcmd({ pattern: 'setgpp', alias: ['grouppp', 'setgrouppp'], desc: 'Change group pic - reply to image - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, quoted, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!quoted?.message?.imageMessage) return reply(`Please reply to an image with .setgpp${FOOT}`); try { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const stream = await downloadContentFromMessage(quoted.message.imageMessage, 'image'); let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]); await conn.updateProfilePicture(from, b); reply(`✅ Group picture updated${FOOT}`); } catch { reply(`❌ Failed to update group picture${FOOT}`); } });
gcmd({ pattern: 'disappear', alias: ['disappearing'], desc: 'Disappearing msgs - .disappear 24h / off - REAL', category: 'group', group: true, admin: true }, async ({ conn, from, reply, participants, text }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const v = (text || '').toLowerCase(); const map = { '24h': 86400, '7d': 604800, '90d': 7776000, 'off': 0, '0': 0 }; if (!(v in map)) return reply(`Usage: .disappear 24h / 7d / 90d / off${FOOT}`); await conn.sendMessage(from, { text: '⏳ Disappearing updated' }, { ephemeralExpiration: map[v] }).catch(() => {}); reply(`✅ Disappearing set to ${v}${FOOT}`); });

// --- PER-GROUP SETTINGS - REAL ---
// ✅ NO .antilink here - lives ONLY in antilink.js
gcmd({ pattern: 'antibadword', desc: 'Antibadword on/off/kick - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off', 'kick'].includes(v)) return reply(`Usage: .antibadword on / off / kick\nCurrent: ${gget(from, 'antibadword') || 'off'}${FOOT}`); gset(from, 'antibadword', v); reply(`✅ Antibadword *${v}* for THIS group${FOOT}`); });
gcmd({ pattern: 'antispam', desc: 'Antispam on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(`Usage: .antispam on / off\nCurrent: ${gget(from, 'antispam') || 'off'}${FOOT}`); gset(from, 'antispam', v); reply(`✅ Antispam *${v}* for THIS group${FOOT}`); });
// ✅ KEEP THESE - per-group welcome/goodbye - DELETE them from settings-arslan.js
gcmd({ pattern: 'welcome', desc: 'Welcome on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(`Usage: .welcome on / off\nCurrent: ${gget(from, 'welcome') || settings.get('welcome') || 'off'}${FOOT}`); gset(from, 'welcome', v); reply(`✅ Welcome *${v}* for THIS group${FOOT}`); });
gcmd({ pattern: 'goodbye', desc: 'Goodbye on/off - REAL', category: 'group', group: true, admin: true }, async ({ from, args, reply }) => { const v = args[0]?.toLowerCase(); if (!['on', 'off'].includes(v)) return reply(`Usage: .goodbye on / off\nCurrent: ${gget(from, 'goodbye') || settings.get('goodbye') || 'off'}${FOOT}`); gset(from, 'goodbye', v); reply(`✅ Goodbye *${v}* for THIS group${FOOT}`); });
gcmd({ pattern: 'setwelcome', desc: 'Set custom welcome message', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(`Usage: .setwelcome Welcome @user to {group} 🎉\nUse @user = new member, {group} = group name${FOOT}`); gset(from, 'welcomeMsg', text); reply(`✅ Welcome message set:\n${text}${FOOT}`); });
gcmd({ pattern: 'setgoodbye', desc: 'Set custom goodbye message', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(`Usage: .setgoodbye Bye @user, we will miss you 👋${FOOT}`); gset(from, 'goodbyeMsg', text); reply(`✅ Goodbye message set:\n${text}${FOOT}`); });

// --- WARNS ---
gcmd({ pattern: 'warn', desc: 'Warn a member - 3 warns = kick', category: 'group', group: true, admin: true }, async (ctx) => {
  const t = targetOne(ctx); if (!t) return ctx.reply(`Mention or reply to someone: .warn @user${FOOT}`);
  if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(`❌ Cannot warn owner${FOOT}`);
  const warns = getWarns(); warns[t] = (warns[t] || 0) + 1; saveWarns(warns);
  if (warns[t] >= 3) {
    if (await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) { await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove').catch(() => {}); }
    warns[t] = 0; saveWarns(warns);
    return ctx.reply(`👢 @${num(t)} kicked - 3 warns${FOOT}`);
  }
  await sendTag(ctx, `⚠️ @${num(t)} warned - ${warns[t]}/3${FOOT}`, t);
});
gcmd({ pattern: 'unwarn', desc: 'Remove 1 warn', category: 'group', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx); if (!t) return ctx.reply(`Mention or reply: .unwarn @user${FOOT}`); const warns = getWarns(); warns[t] = Math.max(0, (warns[t] || 0) - 1); saveWarns(warns); await sendTag(ctx, `✅ @${num(t)} unwarned - now ${warns[t]}/3${FOOT}`, t); });
gcmd({ pattern: 'getwarns', desc: 'Show warns for user', category: 'group', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx) || ctx.sender; const warns = getWarns(); await sendTag(ctx, `⚠️ @${num(t)} has ${warns[t] || 0}/3 warns${FOOT}`, t); });
gcmd({ pattern: 'resetwarns', desc: 'Reset all warns in group', category: 'group', group: true, admin: true }, async ({ reply }) => { saveWarns({}); reply(`🧹 All warns reset${FOOT}`); });

// --- RULES ---
gcmd({ pattern: 'rules', desc: 'Show group rules', category: 'group', group: true }, async ({ from, reply }) => { const r = gget(from, 'rules'); if (!r) return reply(`📜 No rules set yet.\nAdmin: .setrules No spam, no links, respect everyone${FOOT}`); reply(`📜 *GROUP RULES*\n\n${r}${FOOT}`); });
gcmd({ pattern: 'setrules', desc: 'Set group rules', category: 'group', group: true, admin: true }, async ({ from, text, reply }) => { if (!text) return reply(`Usage: .setrules No spam, no links${FOOT}`); gset(from, 'rules', text); reply(`✅ Rules set:\n${text}${FOOT}`); });

// --- POLL / DELETE / KICKME ---
gcmd({ pattern: 'poll', desc: 'Create poll - .poll Question | Opt1 | Opt2', category: 'group', group: true, admin: true }, async ({ conn, from, mek, text, reply }) => { if (!text) return reply(`Usage: .poll Best player? | Winky D | Jah Prayzah${FOOT}`); const parts = text.split('|').map(s => s.trim()).filter(Boolean); if (parts.length < 3) return reply(`Need question + at least 2 options\n.poll Q | A | B${FOOT}`); try { await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek }); } catch { reply(`❌ Poll failed - update Baileys${FOOT}`); } });
gcmd({ pattern: 'delete', alias: ['del'], desc: 'Delete replied message (bot admin)', category: 'group', group: true, admin: true }, async ({ conn, from, quoted, mek, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo; if (!ctxInfo?.quotedMessage) return reply(`Reply to a message with .delete${FOOT}`); await conn.sendMessage(from, { delete: { remoteJid: from, fromMe: ctxInfo.participant === conn.user.id, id: ctxInfo.stanzaId, participant: ctxInfo.participant } }).catch(() => {}); reply(`🗑️ Deleted${FOOT}`); });
gcmd({ pattern: 'kickme', desc: 'Remove yourself', category: 'group', group: true }, async ({ conn, from, sender, reply }) => { await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => reply(`❌ Failed${FOOT}`)); });

// --- WELCOME / GOODBYE HANDLER ---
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
        await conn.sendMessage(id, { text: msg + FOOT, mentions: [jid] }).catch(() => {});
      }
      if (action === 'remove') {
        const on = gget(id, 'goodbye') || settings.get('goodbye');
        if (!on || on === 'off') continue;
        const custom = gget(id, 'goodbyeMsg');
        const meta = await conn.groupMetadata(id).catch(() => null);
        const msg = (custom || `👋 Bye @${num(jid)}, we will miss you 😢`).replace(/@user/g, `@${num(jid)}`).replace(/{group}/g, meta?.subject || 'Group');
        await conn.sendMessage(id, { text: msg + FOOT, mentions: [jid] }).catch(() => {});
      }
    }
  } catch (e) { console.log('[POUNDZ] welcome/goodbye failed:', e.message); }
});

console.log('[POUNDZ] plugins/group.js loaded - FINAL - FIXED userinfo + admins BLUE tag - welcome/goodbye per-group');
