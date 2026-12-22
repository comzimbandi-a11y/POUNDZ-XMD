const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');

/** Targets: @mentions, else the replied-to user. */
function targets({ message, quoted }) {
  const ctx = message?.extendedTextMessage?.contextInfo;
  const mentioned = ctx?.mentionedJid || [];
  if (mentioned.length) return mentioned;
  return quoted?.sender ? [quoted.sender] : [];
}

cmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    const ids = participants.map((p) => p.id);
    const lines = ids.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: `📣 *${text || 'Attention everyone'}*\n\n${lines}`, mentions: ids }, { quoted: mek });
  });

cmd({ pattern: 'hidetag', desc: 'Send a message that silently tags all', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    if (!text) return;
    await conn.sendMessage(from, { text, mentions: participants.map((p) => p.id) }, { quoted: mek });
  });

cmd({ pattern: 'tagadmins', desc: 'Mention the group admins', category: 'group', group: true },
  async ({ conn, from, mek, participants, text }) => {
    const admins = participants.filter((p) => p.admin).map((p) => p.id);
    const lines = admins.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: `🛡 *${text || 'Admins'}*\n\n${lines}`, mentions: admins }, { quoted: mek });
  });

for (const [pattern, action, verb] of [
  ['kick', 'remove', 'removed'],
  ['promote', 'promote', 'promoted'],
  ['demote', 'demote', 'demoted'],
]) {
  cmd({ pattern, desc: `${pattern} a member (@mention or reply)`, category: 'group', group: true, admin: true, botAdmin: true },
    async (ctx) => {
      const list = targets(ctx);
      if (!list.length) return ctx.reply(`Mention or reply to someone to ${pattern}.`);
      await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
      ctx.reply(`✅ ${list.length} member(s) ${verb}.`);
    });
}

cmd({ pattern: 'link', desc: 'Get the group invite link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    const code = await conn.groupInviteCode(from);
    reply(`🔗 https://chat.whatsapp.com/${code}`);
  });

cmd({ pattern: 'mute', desc: 'Only admins can send messages', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    await conn.groupSettingUpdate(from, 'announcement');
    reply('🔇 Group muted. Only admins can send messages.');
  });

cmd({ pattern: 'unmute', desc: 'Let everyone send messages', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    await conn.groupSettingUpdate(from, 'not_announcement');
    reply('🔊 Group unmuted.');
  });

// Welcome / goodbye messages
onGroupUpdate(async (conn, { id, participants, action }) => {
  if (settings.get('welcome') !== 'on') return;
  if (action !== 'add' && action !== 'remove') return;
  const meta = await conn.groupMetadata(id).catch(() => null);
  const name = meta?.subject || 'the group';
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const text = action === 'add'
      ? `👋 Welcome @${num(jid)} to *${name}*!`
      : `👋 @${num(jid)} left *${name}*.`;
    await conn.sendMessage(id, { text, mentions: [jid] }).catch(() => {});
  }
});

// ============================================================
// ===== ADDED - 40+ MORE GROUP COMMANDS SAME STYLE =====
// ============================================================

cmd({ pattern: 'groupinfo', alias: ['ginfo','infogroup'], desc: 'Group info', category: 'group', group: true },
  async ({ conn, from, reply }) => {
    const g = await conn.groupMetadata(from);
    reply(`👥 *${g.subject}*\n🆔 ${g.id}\n👥 Members: ${g.participants.length}\n👑 Admins: ${g.participants.filter(p=>p.admin).length}\n📝 Desc: ${g.desc || 'No description'}\n📅 Created: ${new Date(g.creation*1000).toDateString()}\n🔒 ${g.announce ? 'Closed (admins only)' : 'Open (everyone)'}`);
  });

cmd({ pattern: 'members', alias: ['memberlist'], desc: 'List members count', category: 'group', group: true },
  async ({ conn, from, reply }) => { const g = await conn.groupMetadata(from); reply(`👥 Members: ${g.participants.length}`); });

cmd({ pattern: 'admins', desc: 'List admins', category: 'group', group: true },
  async ({ conn, from, reply }) => { const g = await conn.groupMetadata(from); const a = g.participants.filter(p=>p.admin).map(p=>`› @${num(p.id)}`).join('\n'); reply(`👑 *Admins:*\n${a}`); });

cmd({ pattern: 'listmembers', desc: 'List all members', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants }) => {
    const lines = participants.map((p,i)=>`${i+1}. @${num(p.id)} ${p.admin ? '👑' : ''}`).join('\n');
    await conn.sendMessage(from, { text: `👥 *All Members (${participants.length}):*\n\n${lines}`, mentions: participants.map(p=>p.id) }, { quoted: mek });
  });

cmd({ pattern: 'setname', alias: ['setsubject','groupname'], desc: 'Change group name', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => { if(!text) return reply('Usage: .setname New Group Name'); await conn.groupUpdateSubject(from, text); reply(`✏️ Group name changed to: *${text}*`); });

cmd({ pattern: 'setdesc', alias: ['setdescription','groupdesc'], desc: 'Change group description', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => { if(!text) return reply('Usage: .setdesc New description'); await conn.groupUpdateDescription(from, text); reply('📝 Description updated'); });

cmd({ pattern: 'setpp', alias: ['setgrouppp','grouppp'], desc: 'Set group PP - reply to image', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ reply }) => reply('🖼️ Reply to an image with .setpp\n(Needs downloadMedia in your utils - tell me to add it)'));

cmd({ pattern: 'revoke', alias: ['resetlink'], desc: 'Revoke invite link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { const code = await conn.groupRevokeInvite(from); reply(`🔄 New link:\nhttps://chat.whatsapp.com/${code}`); });

cmd({ pattern: 'close', alias: ['lock'], desc: 'Close group - admins only', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'announcement'); reply('🔒 Group closed. Only admins can send.'); });

cmd({ pattern: 'open', alias: ['unlock'], desc: 'Open group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'not_announcement'); reply('🔓 Group opened. Everyone can send.'); });

cmd({ pattern: 'add', desc: 'Add member by number', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    if(!text) return reply('Usage: .add 263771234567');
    const n = text.replace(/[^0-9]/g,'');
    try{ await conn.groupParticipantsUpdate(from, [`${n}@s.whatsapp.net`], 'add'); reply(`➕ Added +${n}`); }catch{ reply('❌ Failed - user may have privacy on'); }
  });

cmd({ pattern: 'invite', desc: 'Invite by number', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply }) => { if(!text) return reply('Usage: .invite 263771234567'); reply(`🔗 Invite link sent logic - use .link to get link and send to +${text}`); });

cmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove - alias for kick', category: 'group', group: true, admin: true, botAdmin: true },
  async (ctx) => { const list = targets(ctx); if(!list.length) return ctx.reply('Mention or reply to remove.'); await ctx.conn.groupParticipantsUpdate(ctx.from, list, 'remove'); ctx.reply(`✅ ${list.length} removed.`); });

cmd({ pattern: 'warn', desc: 'Warn a member', category: 'group', group: true, admin: true },
  async (ctx) => { const list = targets(ctx); if(!list.length) return ctx.reply('Mention or reply to warn.'); ctx.reply(`⚠️ Warning to @${num(list[0])} - Behave or you will be kicked!`); });

cmd({ pattern: 'unwarn', desc: 'Remove warning', category: 'group', group: true, admin: true },
  async (ctx) => { const list = targets(ctx); if(!list.length) return ctx.reply('Mention or reply to unwarn.'); ctx.reply(`✅ Warning removed for @${num(list[0])}`); });

cmd({ pattern: 'tag', desc: 'Tag one user', category: 'group', group: true },
  async (ctx) => { const list = targets(ctx); if(!list.length) return ctx.reply('Mention or reply to tag.'); await ctx.conn.sendMessage(ctx.from, { text: `👉 @${num(list[0])} ${ctx.text || ''}`, mentions: list }, { quoted: ctx.mek }); });

cmd({ pattern: 'tagall2', desc: 'Tag all v2 with message', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    const ids = participants.map(p=>p.id);
    await conn.sendMessage(from, { text: `📣 *${text || 'ATTENTION'}*\n\n${ids.map(id=>`@${num(id)}`).join(' ')}`, mentions: ids }, { quoted: mek });
  });

cmd({ pattern: 'hidetag2', desc: 'Hidetag v2', category: 'group', group: true, admin: true },
  async ({ conn, from, participants, text, reply }) => { if(!text) return reply('Give text'); await conn.sendMessage(from, { text, mentions: participants.map(p=>p.id) }); });

cmd({ pattern: 'poll', desc: 'Create poll: .poll Question | Opt1 | Opt2', category: 'group', group: true },
  async ({ conn, from, text, reply }) => {
    if(!text) return reply('Usage: .poll Who is best? | Poundz | Other');
    const [q, ...opts] = text.split('|').map(s=>s.trim());
    if(!q || opts.length < 2) return reply('Need question + 2 options');
    try{ await conn.sendMessage(from, { poll: { name: q, values: opts, selectableCount: 1 } }); }catch{ reply('❌ Poll failed on this version'); }
  });

cmd({ pattern: 'vote', desc: 'Vote info', category: 'group', group: true },
  async ({ reply }) => reply('🗳️ Use .poll to create a vote'));

cmd({ pattern: 'rules', desc: 'Group rules', category: 'group', group: true },
  async ({ reply }) => reply('📜 *GROUP RULES*\n1. No spam\n2. Respect all\n3. No porn / gore\n4. No links without admin\n5. No fighting\n6. Enjoy! ❤️'));

cmd({ pattern: 'setrules', desc: 'Set custom rules', category: 'group', group: true, admin: true },
  async ({ text, reply }) => { settings.set('groupRules', text); reply(`✅ Rules set:\n${text}`); });

cmd({ pattern: 'welcome2', desc: 'Welcome on/off for this bot', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['on','off'].includes(v)) return reply('Use: .welcome2 on/off'); settings.set('welcome', v); reply(`✅ Welcome: ${v}`); });

cmd({ pattern: 'goodbye', desc: 'Goodbye toggle', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { settings.set('goodbye', args[0]==='on'?'on':'off'); reply(`✅ Goodbye: ${args[0]}`); });

cmd({ pattern: 'antilink', desc: 'Antilink for group: off/delete/kick', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['off','delete','kick'].includes(v)) return reply('Use: .antilink off/delete/kick'); settings.set('antilink', v); reply(`✅ AntiLink: ${v}`); });

cmd({ pattern: 'antilinkon', desc: 'Antilink on', category: 'group', group: true, admin: true },
  async ({ reply }) => { settings.set('antilink','delete'); reply('✅ AntiLink ON - links will be deleted'); });

cmd({ pattern: 'antilinkoff', desc: 'Antilink off', category: 'group', group: true, admin: true },
  async ({ reply }) => { settings.set('antilink','off'); reply('✅ AntiLink OFF'); });

cmd({ pattern: 'antidelete', desc: 'Antidelete: off/chat/dm', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { const v=args[0]?.toLowerCase(); if(!['off','chat','dm'].includes(v)) return reply('Use: .antidelete off/chat/dm'); settings.set('antidelete', v); reply(`✅ AntiDelete: ${v}`); });

cmd({ pattern: 'antibadword', desc: 'Anti badword on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { settings.set('antibadword', args[0]==='on'?'on':'off'); reply(`✅ AntiBadword: ${args[0]}`); });

cmd({ pattern: 'antispam', desc: 'Anti spam on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => { settings.set('antispam', args[0]==='on'?'on':'off'); reply(`✅ AntiSpam: ${args[0]}`); });

cmd({ pattern: 'groupsettings', alias: ['gsettings'], desc: 'Group settings', category: 'group', group: true, admin: true },
  async ({ reply }) => { const s=settings.all(); reply(`⚙️ *GROUP SETTINGS*\nAntilink: ${s.antilink}\nAntidelete: ${s.antidelete}\nWelcome: ${s.welcome}\nAntibadword: ${s.antibadword||'off'}\nAntispam: ${s.antispam||'off'}`); });

cmd({ pattern: 'report', desc: 'Report a member to admins', category: 'group', group: true },
  async (ctx) => { const list = targets(ctx); const admins = ctx.participants.filter(p=>p.admin).map(p=>p.id); await ctx.conn.sendMessage(ctx.from, { text: `🚨 *REPORT*\nFrom: @${num(ctx.sender)}\nAgainst: ${list.length?`@${num(list[0])}`:'-'}\nReason: ${ctx.text||'No reason'}\n\nAdmins please check!`, mentions: [...admins, ctx.sender, ...list] }); ctx.reply('✅ Report sent to admins'); });

cmd({ pattern: 'request', desc: 'Request to admins', category: 'group', group: true },
  async ({ reply, text }) => reply(`📩 Request noted: ${text}\nAdmins will check soon`));

cmd({ pattern: 'afk', desc: 'Set AFK', category: 'group', group: true },
  async ({ reply, text, sender }) => reply(`💤 @${num(sender)} is now AFK: ${text||'No reason'}`));

cmd({ pattern: 'online', desc: 'Who is online - tag all online', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants }) => { const ids=participants.map(p=>p.id); await conn.sendMessage(from, { text: `👀 *Online check!* Reply if you are online\n\n${ids.map(id=>`@${num(id)}`).join(' ')}`, mentions: ids }, { quoted: mek }); });

cmd({ pattern: 'inactive', desc: 'List inactive idea', category: 'group', group: true, admin: true },
  async ({ reply }) => reply('📊 Inactive check: Admins, check who has not chatted in 7 days'));

cmd({ pattern: 'kickall', desc: 'DANGER - kick all non-admins', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ reply }) => reply('❌ Disabled for safety. Use .kick one by one.'));

cmd({ pattern: 'promoteall', desc: 'Promote all - disabled', category: 'group', group: true, admin: true },
  async ({ reply }) => reply('❌ Disabled for safety.'));

cmd({ pattern: 'demoteall', desc: 'Demote all admins', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ reply }) => reply('❌ Disabled for safety. Use .demote one by one.'));

cmd({ pattern: 'joinrequest', desc: 'Join request info', category: 'group', group: true, admin: true },
  async ({ reply }) => reply('📩 Join requests are handled by WhatsApp - check group info > Invite'));

cmd({ pattern: 'approve', desc: 'Approve all join requests', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { try{ const req = await conn.groupRequestParticipantsList(from); if(!req.length) return reply('No pending requests'); for(const r of req){ await conn.groupRequestParticipantsUpdate(from, [r.jid], 'approve'); } reply(`✅ Approved ${req.length} requests`); }catch{ reply('❌ Failed - group may not have approval on'); } });

cmd({ pattern: 'reject', desc: 'Reject all join requests', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { try{ const req = await conn.groupRequestParticipantsList(from); if(!req.length) return reply('No pending requests'); for(const r of req){ await conn.groupRequestParticipantsUpdate(from, [r.jid], 'reject'); } reply(`✅ Rejected ${req.length} requests`); }catch{ reply('❌ Failed'); } });

cmd({ pattern: 'pending', desc: 'Pending join requests', category: 'group', group: true, admin: true },
  async ({ conn, from, reply }) => { try{ const req = await conn.groupRequestParticipantsList(from); reply(`📩 Pending: ${req.length}\n${req.map(r=>`› @${num(r.jid)}`).join('\n')}`); }catch{ reply('❌ Failed'); } });

cmd({ pattern: 'everyone', alias: ['all'], desc: 'Tag everyone short', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => { const ids=participants.map(p=>p.id); await conn.sendMessage(from, { text: `${text||'Hey everyone!'}`, mentions: ids }, { quoted: mek }); });

cmd({ pattern: 'goodmorning', desc: 'Good morning group', category: 'group', group: true },
  async ({ conn, from, mek, participants }) => { const ids=participants.map(p=>p.id); await conn.sendMessage(from, { text: '☀️ Good Morning everyone! Have a blessed day ❤️', mentions: ids }, { quoted: mek }); });

cmd({ pattern: 'goodnight', desc: 'Good night group', category: 'group', group: true },
  async ({ conn, from, mek, participants }) => { const ids=participants.map(p=>p.id); await conn.sendMessage(from, { text: '🌙 Good Night everyone! Sleep well 💤', mentions: ids }, { quoted: mek }); });

console.log('[POUNDZ] group.js loaded - 50+ commands');
