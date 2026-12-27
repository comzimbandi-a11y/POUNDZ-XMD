const fs = require('fs');
const path = require('path');
const registry = require('../../lib/registry');
const settings = require('../../lib/settings');
const { num } = require('../../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const WARNS_FILE = path.join(__dirname, '..', '..', 'data', 'warns.json');
const gkey = (from, k) => `${k}_${from}`;
const gget = (from, k) => settings.get(gkey(from, k));
const gset = (from, k, v) => settings.set(gkey(from, k), v);
function getBotNum(conn) { return num(conn?.user?.id || ''); }
function getOwnerNum(conn) { if (settings.get('ownerNumber')) return num(settings.get('ownerNumber')); return getBotNum(conn); }
const GROUP_REACTS = { tagall: '📢', hidetag: '👻', tagadmins: '🛡', kick: '🚫', remove: '🚫', kickall: '💥', promote: '⬆️', demote: '⬇️', add: '➕', glink: '🔗', revoke: '🔗', mute: '🔇', unmute: '🔊', open: '🔊', close: '🔇', setname: '✏️', setdesc: '✏️', setgpp: '🖼️', ginvite: '📩', groupinfo: 'ℹ️', welcome: '👋', goodbye: '👋', warn: '⚠️', unwarn: '✅', poll: '📊', delete: '🗑️', botnumber: '📱', checkadmin: '🛡', setwelcome: '👋', setgoodbye: '👋', antibadword: '🚫', antispam: '🛡️', approve: '✅', reject: '❌', requests: '📩', lock: '🔒', unlock: '🔓', getwarns: '⚠️', resetwarns: '🧹', userinfo: '👤', admins: '🛡', members: '👥', rules: '📜', setrules: '📜', invite: '🔗', kickme: '😂', disappear: '⏳' };
function cmd(opts, fn) { registry.command({ name: opts.pattern, aliases: opts.alias || [], desc: opts.desc || '', owner: opts.owner || false, group: opts.group || false, admin: opts.admin || false, category: 'group', run: fn }); }
function gcmd(opts, fn) {
  return cmd(opts, async (ctx) => {
    try { await ctx.conn.sendMessage(ctx.from, { react: { text: GROUP_REACTS[(ctx.name || opts.pattern || '').toLowerCase()] || '👥', key: ctx.mek.key } }).catch(() => {}); } catch {}
    try { await fn(ctx); } catch (e) { console.log('[GROUP] failed:', e.message); try { await ctx.reply(detailsBox('❌ FAILED', [`❌ ${e.message}`])); } catch {} }
  });
}
function isBotAdminHere(conn, participants) { const botNum = getBotNum(conn); if (!botNum) return false; return (participants || []).some(p => { if (!p.admin) return false; return [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum); }); }
async function needBotAdmin(conn, from, participants, reply) {
  let list = participants || [];
  if (!isBotAdminHere(conn, list)) { const meta = await conn.groupMetadata(from).catch(() => null); if (meta?.participants) list = meta.participants; }
  if (!isBotAdminHere(conn, list)) { await reply(detailsBox('⚠️ BOT NOT ADMIN', [`⚠️ Make me admin first.`, `📱 Bot: +${getBotNum(conn)}`])); return false; }
  return true;
}
function targets(ctx) { const ctxInfo = ctx.mek?.message?.extendedTextMessage?.contextInfo || ctx.message?.extendedTextMessage?.contextInfo; const mentioned = ctxInfo?.mentionedJid || []; if (mentioned.length) return mentioned; if (ctxInfo?.participant) return [ctxInfo.participant]; return []; }
function targetOne(ctx) { const list = targets(ctx); if (list.length) return list[0]; if (ctx.text) { const n = ctx.text.replace(/[^0-9]/g, ''); if (n) return n + '@s.whatsapp.net'; } return null; }
async function sendTag(ctx, text, t) { await ctx.conn.sendMessage(ctx.from, { text, mentions: [t] }, { quoted: ctx.mek }).catch(() => ctx.reply(text)); }
function getWarns() { try { if (!fs.existsSync(WARNS_FILE)) return {}; return JSON.parse(fs.readFileSync(WARNS_FILE, 'utf8')) || {}; } catch { return {}; } }
function saveWarns(w) { try { fs.mkdirSync(path.dirname(WARNS_FILE), { recursive: true }); fs.writeFileSync(WARNS_FILE, JSON.stringify(w, null, 2)); } catch {} }
const BADWORDS = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'sex', 'dick', 'pussy', 'motherfucker', 'mf', 'hure', 'mbwa'];
const warnKey = (from, jid) => `${from}::${jid}`;
// ===== REAL ANTI HOOK - actually deletes =====
const spamMap = new Map();
registry.onMessage(async (ctx) => {
  try {
    if (!ctx.isGroup || ctx.isOwner || ctx.mek.key.fromMe) return;
    const from = ctx.from;
    const body = (ctx.body || '').toLowerCase();
    const isAdmin = ctx.isAdmin;
    if (isAdmin) return;
    // ANTILINK
    if (gget(from, 'antilink') === 'on' && /(https?:\/\/|chat\.whatsapp\.com|wa\.me\/|t\.me\/|bit\.ly)/i.test(ctx.body || '')) {
      await ctx.conn.sendMessage(from, { delete: ctx.mek.key }).catch(() => {});
      await ctx.conn.sendMessage(from, { text: detailsBox('🔗 ANTILINK', [`⚠️ @${ctx.senderNum} links not allowed!`]), mentions: [ctx.sender] }).catch(() => {});
      return;
    }
    // ANTIBADWORD
    if (gget(from, 'antibadword') === 'on' && BADWORDS.some(w => body.includes(w))) {
      await ctx.conn.sendMessage(from, { delete: ctx.mek.key }).catch(() => {});
      await ctx.conn.sendMessage(from, { text: detailsBox('🚫 BAD WORD', [`⚠️ @${ctx.senderNum} watch your language!`]), mentions: [ctx.sender] }).catch(() => {});
      return;
    }
    // ANTISPAM - 5 msgs in 5s
    if (gget(from, 'antispam') === 'on') {
      const key = from + ctx.sender;
      const now = Date.now();
      const arr = (spamMap.get(key) || []).filter(t => now - t < 5000);
      arr.push(now); spamMap.set(key, arr);
      if (arr.length >= 5) {
        await ctx.conn.sendMessage(from, { delete: ctx.mek.key }).catch(() => {});
        spamMap.set(key, []);
        await ctx.conn.sendMessage(from, { text: detailsBox('🛡️ ANTISPAM', [`⚠️ @${ctx.senderNum} slow down!`]), mentions: [ctx.sender] }).catch(() => {});
      }
    }
    // ANTITAG - >5 mentions
    if (gget(from, 'antitag') === 'on') {
      const mentioned = ctx.mek?.message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
      if (mentioned.length >= 5) { await ctx.conn.sendMessage(from, { delete: ctx.mek.key }).catch(() => {}); }
    }
  } catch {}
});
// ===== GROUP HANDLER - WELCOME / GOODBYE REAL =====
registry.onGroupUpdate(async (conn, update) => {
  try {
    if (!update || !update.id || !update.participants) return;
    const from = update.id;
    for (const p of update.participants) {
      if (update.action === 'add' && gget(from, 'welcome') === 'on') {
        const txt = (gget(from, 'welcomeText') || 'Welcome @user to the group! 🎉').replace(/@user/g, '@' + num(p));
        await conn.sendMessage(from, { text: detailsBox('👋 WELCOME', [txt]), mentions: [p] }).catch(() => {});
      }
      if ((update.action === 'remove' || update.action === 'leave') && gget(from, 'goodbye') === 'on') {
        const txt = (gget(from, 'goodbyeText') || 'Bye @user 👋').replace(/@user/g, '@' + num(p));
        await conn.sendMessage(from, { text: detailsBox('👋 GOODBYE', [txt]), mentions: [p] }).catch(() => {});
      }
    }
  } catch {}
});
// ---------- INFO 6 ----------
gcmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber', 'myid'], desc: 'Bot number', group: true }, async ({ conn, reply }) => reply(detailsBox('🤖 BOT NUMBER', [`📱 Bot: +${getBotNum(conn)}`, `👑 Owner: +${getOwnerNum(conn)}`, `🆔 JID: ${conn.user.id}`])));
gcmd({ pattern: 'checkadmin', desc: 'Check bot admin', group: true }, async ({ conn, from, participants, reply }) => { const meta = await conn.groupMetadata(from).catch(() => null); const list = meta?.participants || participants || []; const botNum = getBotNum(conn); const botEntry = list.find(p => [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum)); reply(detailsBox('🤖 BOT ADMIN CHECK', [`📱 Bot: +${botNum}`, `🛡 Admin: ${botEntry?.admin ? 'YES ✅' : 'NO ❌'}`, `👥 Group: ${meta?.subject || 'Unknown'}`])); });
gcmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info', group: true }, async ({ conn, from, reply, participants }) => { const meta = await conn.groupMetadata(from).catch(() => null); if (!meta) return reply(detailsBox('❌ GROUP INFO', [`❌ Failed`])); reply(detailsBox('ℹ️ GROUP INFO', [`📛 Name: ${meta.subject}`, `🆔 ID: ${meta.id}`, `👥 Members: ${participants.length}`, `🛡 Admins: ${participants.filter(p => p.admin).length}`, `👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}`, `📝 Desc: ${meta.desc || 'None'}`, `🔒 Only admins send: ${meta.announce ? 'YES' : 'NO'}`])); });
gcmd({ pattern: 'userinfo', alias: ['whois'], desc: 'User info', group: true }, async ({ from, reply, participants, mek, text }) => { const t = targetOne({ message: mek.message, mek, text }); if (!t) return reply(detailsBox('👤 USER INFO', [`❌ Mention or reply to someone`])); const p = participants.find(x => num(x.id) === num(t)); const warns = getWarns(); reply(detailsBox('👤 USER INFO', [`📱 +${num(t)}`, `🛡 Admin: ${p?.admin ? 'YES ✅' : 'NO'}`, `⚠️ Warns: ${warns[warnKey(from, t)] || 0}/3`])); });
gcmd({ pattern: 'admins', desc: 'List admins', group: true }, async ({ conn, from, mek, reply, participants }) => { const a = participants.filter(p => p.admin); const ids = a.map(p => p.id); const lines = a.map(p => `› @${num(p.id)} ${p.admin === 'superadmin' ? '(Owner)' : ''}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ADMINS (${a.length})`, [lines]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'members', desc: 'Members', group: true }, async ({ from, reply, participants }) => reply(detailsBox('👥 MEMBERS', [`👥 Members: ${participants.length}`, `🛡 Admins: ${participants.filter(p => p.admin).length}`])));
// ---------- TAG 3 ----------
gcmd({ pattern: 'tagall', desc: 'Mention all', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { const ids = participants.map(p => p.id); const lines = ids.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`📣 ${text || 'Attention'}`, [lines, `👥 Tagged: ${ids.length}`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'hidetag', desc: 'Silent tag', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { if (!text) return; await conn.sendMessage(from, { text: text + FOOT, mentions: participants.map(p => p.id) }, { quoted: mek }); });
gcmd({ pattern: 'tagadmins', desc: 'Tag admins', group: true }, async ({ conn, from, mek, participants, text }) => { const admins = participants.filter(p => p.admin).map(p => p.id); const lines = admins.map(id => `› @${num(id)}`).join('\n'); await conn.sendMessage(from, { text: detailsBox(`🛡 ${text || 'Admins'}`, [lines]), mentions: admins }, { quoted: mek }); });
// ---------- ADMIN 8 ----------
for (const [pattern, action, verb] of [['kick', 'remove', 'removed'], ['promote', 'promote', 'promoted'], ['demote', 'demote', 'demoted']]) {
  gcmd({ pattern, desc: `${pattern} member`, group: true, admin: true }, async (ctx) => {
    if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
    const list = targets(ctx);
    if (!list.length) return ctx.reply(detailsBox(`🚫 ${pattern.toUpperCase()}`, [`❌ Mention or reply to someone`]));
    await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
    ctx.reply(detailsBox(`✅ ${pattern.toUpperCase()} DONE`, [`✅ ${list.length} member(s) ${verb}.`]));
  });
}
gcmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('🚫 REMOVE', [`❌ Mention / reply / number`])); await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove'); await sendTag(ctx, detailsBox('✅ REMOVED', [`✅ Removed @${num(t)}`]), t); });
gcmd({ pattern: 'kickall', desc: 'Kick all non-admins', group: true, owner: true }, async ({ conn, from, participants, reply }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const ownerNum = getOwnerNum(conn); const botNum = getBotNum(conn); const victims = participants.filter(p => !p.admin && num(p.id) !== ownerNum && num(p.id) !== botNum).map(p => p.id); if (!victims.length) return reply(detailsBox('💥 KICKALL', [`❌ No non-admins`])); for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); } reply(detailsBox('💥 KICKALL DONE', [`✅ Removed ${victims.length}`])); });
gcmd({ pattern: 'add', desc: 'Add by number', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('➕ ADD', [`❌ Usage: .add 263...`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ ADDED', [`✅ Added @${n}`])); } catch { reply(detailsBox('❌ ADD FAILED', [`❌ Privacy / not on WhatsApp`])); } });
gcmd({ pattern: 'ginvite', alias: ['gadd'], desc: 'Invite', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const n = text?.replace(/[^0-9]/g, ''); if (!n) return reply(detailsBox('📩 GINVITE', [`❌ Usage: .ginvite <number>`])); try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(detailsBox('✅ INVITED', [`✅ Invited @${n}`])); } catch { const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 INVITE LINK', [`🔗 https://chat.whatsapp.com/${code}`])); } });
gcmd({ pattern: 'kickme', desc: 'Kick yourself', group: true }, async ({ conn, from, sender }) => { await conn.groupParticipantsUpdate(from, [sender], 'remove'); });
// ---------- REQUESTS 3 ----------
gcmd({ pattern: 'requests', desc: 'Pending requests', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; try { const req = await conn.groupRequestParticipantsList(from).catch(() => []); if (!req.length) return reply(detailsBox('📩 REQUESTS', [`📩 No pending`])); reply(detailsBox(`📩 PENDING (${req.length})`, [...req.map(r => `› @${num(r.jid || r.id)}`), ``, `⌨️ .approve all`, `⌨️ .reject all`])); } catch { reply(detailsBox('❌ REQUESTS', [`❌ No join approval`])); } });
gcmd({ pattern: 'approve', desc: 'Approve request', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'approve').catch(() => {}); return ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${req.length}`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('✅ APPROVE', [`❌ .approve @user OR .approve all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'approve'); ctx.reply(detailsBox('✅ APPROVED', [`✅ Approved ${list.length}`])); });
gcmd({ pattern: 'reject', desc: 'Reject request', group: true, admin: true }, async (ctx) => { if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return; if ((ctx.text || '').toLowerCase().includes('all')) { const req = await ctx.conn.groupRequestParticipantsList(ctx.from).catch(() => []); for (const r of req) await ctx.conn.groupRequestParticipantsUpdate(ctx.from, [r.jid || r.id], 'reject').catch(() => {}); return ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${req.length}`])); } const list = targets(ctx); if (!list.length) return ctx.reply(detailsBox('❌ REJECT', [`❌ .reject @user OR .reject all`])); await ctx.conn.groupRequestParticipantsUpdate(ctx.from, list, 'reject'); ctx.reply(detailsBox('❌ REJECTED', [`❌ Rejected ${list.length}`])); });
// ---------- LINK / SETTINGS 11 ----------
gcmd({ pattern: 'glink', alias: ['grouplink2', 'getlink', 'invite'], desc: 'Group link', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupInviteCode(from); reply(detailsBox('🔗 GROUP LINK', [`🔗 https://chat.whatsapp.com/${code}`])); });
gcmd({ pattern: 'revoke', desc: 'Revoke link', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const code = await conn.groupRevokeInvite(from); reply(detailsBox('🔗 REVOKED', [`🔗 New: https://chat.whatsapp.com/${code}`])); });
gcmd({ pattern: 'mute', desc: 'Mute group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 MUTED', [`🔇 Only admins can send`])); });
gcmd({ pattern: 'unmute', desc: 'Unmute', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 UNMUTED', [`🔊 Everyone can send`])); });
gcmd({ pattern: 'open', desc: 'Open group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(detailsBox('🔊 OPENED', [`🔊 Group opened`])); });
gcmd({ pattern: 'close', desc: 'Close group', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(detailsBox('🔇 CLOSED', [`🔇 Group closed`])); });
gcmd({ pattern: 'lock', alias: ['onlyadmin'], desc: 'Lock info', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'locked'); reply(detailsBox('🔒 LOCKED', [`🔒 Only admins can edit`])); });
gcmd({ pattern: 'unlock', alias: ['everyone'], desc: 'Unlock info', group: true, admin: true }, async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'unlocked'); reply(detailsBox('🔓 UNLOCKED', [`🔓 Everyone can edit`])); });
gcmd({ pattern: 'setname', alias: ['groupname'], desc: 'Set name', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETNAME', [`❌ .setname NAME`])); await conn.groupUpdateSubject(from, text); reply(detailsBox('✅ NAME', [`✅ ${text}`])); });
gcmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Set desc', group: true, admin: true }, async ({ conn, from, text, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; if (!text) return reply(detailsBox('✏️ SETDESC', [`❌ .setdesc TEXT`])); await conn.groupUpdateDescription(from, text); reply(detailsBox('✅ DESC', [`✅ ${text}`])); });
gcmd({ pattern: 'setgpp', alias: ['grouppp'], desc: 'Set group pic', group: true, admin: true }, async ({ conn, from, quoted, reply, participants, mek }) => {
  if (!await needBotAdmin(conn, from, participants, reply)) return;
  const imgMsg = quoted?.message?.imageMessage || mek?.message?.extendedTextMessage?.contextInfo?.quotedMessage?.imageMessage;
  if (!imgMsg) return reply(detailsBox('🖼️ SETGPP', [`❌ Reply to image + .setgpp`]));
  try { const { downloadContentFromMessage } = require('@whiskeysockets/baileys'); const stream = await downloadContentFromMessage(imgMsg, 'image'); let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]); await conn.updateProfilePicture(from, b); reply(detailsBox('🖼️ PIC CHANGED', [`✅ Updated`])); } catch (e) { reply(detailsBox('❌ FAILED', [`❌ ${e.message}`])); }
});
// ---------- WELCOME / RULES / WARN / ANTI / POLL / DELETE - 25 ----------
gcmd({ pattern: 'welcome', desc: 'Welcome on/off', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'welcome', v); return reply(detailsBox(`👋 WELCOME ${v.toUpperCase()}`, [`👋 ${v === 'on' ? 'ON ✅' : 'OFF ❌'}`])); } return reply(detailsBox(`👋 WELCOME: ${gget(from, 'welcome') || 'off'}`, [`⌨️ .welcome on`, `⌨️ .welcome off`])); });
gcmd({ pattern: 'goodbye', desc: 'Goodbye on/off', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'goodbye', v); return reply(detailsBox(`👋 GOODBYE ${v.toUpperCase()}`, [`👋 ${v === 'on' ? 'ON ✅' : 'OFF ❌'}`])); } return reply(detailsBox(`👋 GOODBYE: ${gget(from, 'goodbye') || 'off'}`, [`⌨️ .goodbye on`, `⌨️ .goodbye off`])); });
gcmd({ pattern: 'setwelcome', desc: 'Set welcome', group: true, admin: true }, async ({ from, reply, text }) => { if (!text) return reply(detailsBox('👋 SETWELCOME', [`❌ .setwelcome Welcome @user`])); gset(from, 'welcomeText', text); return reply(detailsBox('✅ WELCOME SET', [text])); });
gcmd({ pattern: 'setgoodbye', desc: 'Set goodbye', group: true, admin: true }, async ({ from, reply, text }) => { if (!text) return reply(detailsBox('👋 SETGOODBYE', [`❌ .setgoodbye Bye @user`])); gset(from, 'goodbyeText', text); return reply(detailsBox('✅ GOODBYE SET', [text])); });
gcmd({ pattern: 'rules', desc: 'Show rules', group: true }, async ({ from, reply }) => { const r = gget(from, 'rules') || '1. No spam\n2. No links\n3. Respect admins\n4. No porn'; return reply(detailsBox('📜 RULES', [r])); });
gcmd({ pattern: 'setrules', desc: 'Set rules', group: true, admin: true }, async ({ from, reply, text }) => { if (!text) return reply(detailsBox('📜 SETRULES', [`❌ .setrules No spam`])); gset(from, 'rules', text); return reply(detailsBox('✅ RULES SET', [text])); });
gcmd({ pattern: 'warn', desc: 'Warn user', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('⚠️ WARN', [`❌ Mention / reply to user`])); const w = getWarns(); const k = warnKey(ctx.from, t); w[k] = (w[k] || 0) + 1; saveWarns(w); if (w[k] >= 3) { await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove').catch(() => {}); delete w[k]; saveWarns(w); return ctx.reply(detailsBox('⚠️ WARN 3/3 - KICKED', [`⚠️ @${num(t)} kicked for 3 warns`])); } return ctx.reply(detailsBox(`⚠️ WARN ${w[k]}/3`, [`⚠️ @${num(t)} warned`])); });
gcmd({ pattern: 'unwarn', desc: 'Remove warn', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('✅ UNWARN', [`❌ Mention user`])); const w = getWarns(); const k = warnKey(ctx.from, t); w[k] = Math.max(0, (w[k] || 0) - 1); saveWarns(w); return ctx.reply(detailsBox('✅ UNWARN', [`✅ @${num(t)} now ${w[k]}/3`])); });
gcmd({ pattern: 'getwarns', desc: 'Check warns', group: true }, async (ctx) => { const t = targetOne(ctx) || ctx.sender; const w = getWarns(); return ctx.reply(detailsBox('⚠️ WARNS', [`⚠️ @${num(t)}: ${w[warnKey(ctx.from, t)] || 0}/3`])); });
gcmd({ pattern: 'resetwarns', desc: 'Reset warns', group: true, admin: true }, async (ctx) => { const t = targetOne(ctx); if (!t) return ctx.reply(detailsBox('🧹 RESETWARNS', [`❌ Mention user`])); const w = getWarns(); delete w[warnKey(ctx.from, t)]; saveWarns(w); return ctx.reply(detailsBox('✅ RESET', [`✅ @${num(t)} warns cleared`])); });
gcmd({ pattern: 'antilink', desc: 'Antilink', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antilink', v); return reply(detailsBox(`🔗 ANTILINK ${v.toUpperCase()}`, [`🔗 Links will ${v === 'on' ? 'be deleted ✅' : 'NOT be deleted ❌'}`])); } return reply(detailsBox(`🔗 ANTILINK: ${gget(from, 'antilink') || 'off'}`, [`⌨️ .antilink on`, `⌨️ .antilink off`])); });
gcmd({ pattern: 'antibadword', desc: 'Antibadword', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antibadword', v); return reply(detailsBox(`🚫 ANTIBADWORD ${v.toUpperCase()}`, [`🚫 Bad words will ${v === 'on' ? 'be deleted ✅' : 'NOT be deleted ❌'}`])); } return reply(detailsBox(`🚫 ANTIBADWORD: ${gget(from, 'antibadword') || 'off'}`, [`⌨️ .antibadword on`, `⌨️ .antibadword off`])); });
gcmd({ pattern: 'antispam', desc: 'Antispam', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antispam', v); return reply(detailsBox(`🛡️ ANTISPAM ${v.toUpperCase()}`, [`🛡️ Spam will ${v === 'on' ? 'be deleted ✅' : 'NOT be deleted ❌'}`])); } return reply(detailsBox(`🛡️ ANTISPAM: ${gget(from, 'antispam') || 'off'}`, [`⌨️ .antispam on`, `⌨️ .antispam off`])); });
gcmd({ pattern: 'antitag', desc: 'Antitag', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antitag', v); return reply(detailsBox(`🏷️ ANTITAG ${v.toUpperCase()}`, [`🏷️ Mass tags will ${v === 'on' ? 'be deleted ✅' : 'NOT be deleted ❌'}`])); } return reply(detailsBox(`🏷️ ANTITAG: ${gget(from, 'antitag') || 'off'}`, [`⌨️ .antitag on`, `⌨️ .antitag off`])); });
gcmd({ pattern: 'antibot', desc: 'Antibot', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antibot', v); return reply(detailsBox(`🤖 ANTIBOT ${v.toUpperCase()}`, [`🤖 Other bots ${v === 'on' ? 'will be kicked ✅' : 'NOT kicked ❌'}`])); } return reply(detailsBox(`🤖 ANTIBOT: ${gget(from, 'antibot') || 'off'}`, [`⌨️ .antibot on`, `⌨️ .antibot off`])); });
gcmd({ pattern: 'poll', desc: 'Poll', group: true }, async ({ conn, from, mek, reply, text }) => { if (!text || !text.includes('|')) return reply(detailsBox('📊 POLL', [`❌ .poll Question | Opt1 | Opt2`])); const [q, ...opts] = text.split('|').map(s => s.trim()).filter(Boolean); if (!q || opts.length < 2) return reply(detailsBox('📊 POLL', [`❌ Need 2+ options`])); try { await conn.sendMessage(from, { poll: { name: q, values: opts, selectableCount: 1 } }, { quoted: mek }); } catch (e) { reply(detailsBox('❌ POLL FAILED', [`❌ ${e.message}`])); } });
gcmd({ pattern: 'delete', alias: ['del'], desc: 'Delete quoted msg', group: true, admin: true }, async ({ conn, from, mek, reply }) => { const ctxInfo = mek?.message?.extendedTextMessage?.contextInfo; if (!ctxInfo?.stanzaId) return reply(detailsBox('🗑️ DELETE', [`❌ Reply to a message with .delete`])); try { await conn.sendMessage(from, { delete: { remoteJid: from, fromMe: ctxInfo.participant ? false : true, id: ctxInfo.stanzaId, participant: ctxInfo.participant } }); } catch (e) { await conn.sendMessage(from, { delete: mek.key }).catch(() => reply(detailsBox('❌ DELETE FAILED', [`❌ ${e.message} - Bot must be admin`]))); } });
gcmd({ pattern: 'disappear', desc: 'Disappearing msgs', group: true, admin: true }, async ({ conn, from, reply, text }) => { const map = { 'off': 0, '1d': 86400, '7d': 604800, '90d': 7776000 }; const v = (text || '').toLowerCase().trim(); if (!(v in map)) return reply(detailsBox('⏳ DISAPPEAR', [`⌨️ .disappear off / 1d / 7d / 90d`])); try { await conn.sendMessage(from, { disappearingMessagesInChat: map[v] }); reply(detailsBox('⏳ DISAPPEAR', [`⏳ Set to ${v}`])); } catch (e) { reply(detailsBox('❌ FAILED', [`❌ ${e.message}`])); } });
gcmd({ pattern: 'editinfo', desc: 'Edit info toggle', group: true, admin: true }, async ({ conn, from, reply, participants, text }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; const v = (text || '').toLowerCase().trim(); if (v === 'on') { await conn.groupSettingUpdate(from, 'unlocked'); return reply(detailsBox('✏️ EDITINFO ON', [`✏️ Everyone can edit`])); } if (v === 'off') { await conn.groupSettingUpdate(from, 'locked'); return reply(detailsBox('✏️ EDITINFO OFF', [`✏️ Only admins can edit`])); } return reply(detailsBox('✏️ EDITINFO', [`⌨️ .editinfo on / off`])); });
gcmd({ pattern: 'getpp', alias: ['grouppp2'], desc: 'Group pic', group: true }, async ({ conn, from, mek, reply }) => { try { const url = await conn.profilePictureUrl(from, 'image'); await conn.sendMessage(from, { image: { url }, caption: detailsBox('🖼️ GROUP PIC', [`🖼️ Group picture`]) }, { quoted: mek }); } catch { reply(detailsBox('❌ NO PIC', [`❌ Group has no pic`])); } });
gcmd({ pattern: 'hidetag2', alias: ['htag'], desc: 'Hidden tag 2', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { await conn.sendMessage(from, { text: (text || '📢') + FOOT, mentions: participants.map(p => p.id) }, { quoted: mek }); });
gcmd({ pattern: 'tagall2', alias: ['everyone2'], desc: 'Tag all 2', group: true, admin: true }, async ({ conn, from, mek, participants, text }) => { const ids = participants.map(p => p.id); await conn.sendMessage(from, { text: detailsBox(`📣 ${text || 'Everyone'}`, [`👥 ${ids.length} members`]), mentions: ids }, { quoted: mek }); });
gcmd({ pattern: 'antilink2', alias: ['antilinkall'], desc: 'Antilink strict', group: true, admin: true }, async ({ from, reply, text }) => { const v = (text || '').toLowerCase().trim(); if (v === 'on' || v === 'off') { gset(from, 'antilink', v); gset(from, 'antitag', v); return reply(detailsBox(`🔗 ANTILINK+ANTITAG ${v.toUpperCase()}`, [`🔗 Both ${v}`])); } return reply(detailsBox('🔗 ANTILINK2', [`⌨️ .antilink2 on / off`])); });
gcmd({ pattern: 'clearwarns', alias: ['clearwarn'], desc: 'Clear all warns', group: true, admin: true }, async ({ from, reply }) => { const w = getWarns(); Object.keys(w).filter(k => k.startsWith(from + '::')).forEach(k => delete w[k]); saveWarns(w); return reply(detailsBox('🧹 WARNS CLEARED', [`🧹 All warns in this group cleared`])); });
module.exports = {};
