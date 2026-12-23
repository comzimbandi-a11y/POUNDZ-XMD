const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');
// EFFECTS - surroundings for ALL commands ✨
const { fx } = require('../lib/effects');

const OWNER_NUMBER = '263776196948';
function targets({ message, quoted }) {
  const ctx = message?.extendedTextMessage?.contextInfo;
  const mentioned = ctx?.mentionedJid || [];
  if (mentioned.length) return mentioned;
  return quoted?.sender ? [quoted.sender] : [];
}
function targetOne(ctx) {
  const list = targets(ctx);
  if (list.length) return list[0];
  if (ctx.text) return ctx.text.replace(/[^0-9]/g, '') + '@s.whatsapp.net';
  return null;
}
const isOwnerId = (id) => (id || '').includes(OWNER_NUMBER);

// TAGALL
cmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    const ids = participants.map((p) => p.id);
    const lines = ids.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: fx('📣 TAG ALL', `${text || 'Attention everyone!'}\n\n${lines}\n\nSugoi, everyone come here! 😤`), mentions: ids }, { quoted: mek });
  });

// HIDETAG
cmd({ pattern: 'hidetag', desc: 'Silently tag all', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    if (!text) return;
    await conn.sendMessage(from, { text, mentions: participants.map((p) => p.id) }, { quoted: mek });
  });

// TAGADMINS
cmd({ pattern: 'tagadmins', desc: 'Mention admins', category: 'group', group: true },
  async ({ conn, from, mek, participants, text }) => {
    const admins = participants.filter((p) => p.admin).map((p) => p.id);
    const lines = admins.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: fx('🛡 TAG ADMINS', `${text || 'Admins!'}\n\n${lines}`), mentions: admins }, { quoted: mek });
  });

// KICK / PROMOTE / DEMOTE
for (const [pattern, action, verb] of [
  ['kick', 'remove', 'removed'],
  ['promote', 'promote', 'promoted'],
  ['demote', 'demote', 'demoted'],
]) {
  cmd({ pattern, desc: `${pattern} a member`, category: 'group', group: true, admin: true, botAdmin: true },
    async (ctx) => {
      const list = targets(ctx);
      if (!list.length) return ctx.reply(fx('⚠️ ' + pattern.toUpperCase(), `Baka! Mention or reply to someone to ${pattern}, bro`));
      if (list.some(id => isOwnerId(id))) return ctx.reply(fx('😤 PROTECTED', `Yamete! You cannot ${pattern} my Boss!`));
      await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
      ctx.reply(fx('✅ ' + pattern.toUpperCase(), `${list.length} member(s) ${verb}! Sugoi!`));
    });
}

// ADD
cmd({ pattern: 'add', desc: 'Add member by number', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply(fx('➕ ADD', 'Usage: .add 263776196948'));
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(fx('✅ ADDED', `Added @${n}, welcome bro!`)); }
    catch { reply(fx('😭 ADD FAILED', 'Gomen... failed. That number has privacy or is not on WhatsApp')); }
  });

// ADDMETAAI - HUMAN admin only, BOT does NOT need admin ✅
cmd({ pattern: 'addmetaai', alias: ['addai', 'metaai'], desc: 'Add Meta AI to group', category: 'group', group: true, admin: true },
  async ({ conn, from, reply }) => {
    await reply(fx('🤖 META AI', 'Chotto matte... adding Meta AI, bro 🔥'));
    const META_AI_JIDS = ['13135550002@s.whatsapp.net', '13135550002@lid', '13135550002@c.us'];
    for (const jid of META_AI_JIDS) {
      try {
        const res = await conn.groupParticipantsUpdate(from, [jid], 'add');
        console.log('[POUNDZ] addmetaai TRUE try', jid, JSON.stringify(res));
        const list = Array.isArray(res) ? res : [res];
        const ok = list.some(r => r?.status === '200' || r?.status === 200 || r?.status === '201' || r?.status === 201);
        if (ok) return reply(fx('🔥 META AI JOINED', 'SUGOI! TRUE! Meta AI has joined!\n\n✅ Added: @Meta AI\nType @Meta AI to chat with it 😤'));
      } catch (e) { console.log('[POUNDZ] addmetaai failed', jid, e.message); }
    }
    const code = await conn.groupInviteCode(from).catch(() => null);
    return reply(fx('🤖 ADD META AI MANUALLY', `WhatsApp blocked bot add, bro 😭\nThis is WhatsApp rule, not bot bug.\n\nDo this:\n1. Group info > Add participant\n2. Search Meta AI\n3. Tap Add\n\n🔗 https://chat.whatsapp.com/${code || ''}`));
  });

// REMOVEMETAAI - HUMAN admin only, BOT does NOT need admin ✅
cmd({ pattern: 'removemetaai', alias: ['removeai'], desc: 'Remove Meta AI', category: 'group', group: true, admin: true },
  async ({ conn, from, participants, reply }) => {
    const meta = participants.find(p => p.id.includes('13135550002') || p.id.includes('meta'));
    if (!meta) return reply(fx('🤖 META AI', 'Meta AI is not in this group, bro'));
    await conn.groupParticipantsUpdate(from, [meta.id], 'remove');
    reply(fx('✅ REMOVED', 'Meta AI removed, sayonara!'));
  });

// REMOVE
cmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true, botAdmin: true },
  async (ctx) => {
    const t = targetOne(ctx);
    if (!t) return ctx.reply(fx('⚠️ REMOVE', 'Usage: .remove @user'));
    if (isOwnerId(t)) return ctx.reply(fx('😤 PROTECTED', 'Yamete! You cannot remove my Boss!'));
    await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove');
    ctx.reply(fx('✅ REMOVED', `Removed @${num(t)}, baka!`));
  });

// KICKALL
cmd({ pattern: 'kickall', desc: 'Remove all non-admins', category: 'group', group: true, owner: true, botAdmin: true },
  async ({ conn, from, participants, reply }) => {
    const victims = participants.filter(p => !p.admin && !isOwnerId(p.id)).map(p => p.id);
    if (!victims.length) return reply(fx('🔥 KICKALL', 'No non-admin members to remove, bro'));
    for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); }
    reply(fx('🔥 KICKALL DONE', `Removed ${victims.length} members, sugoi purge!`));
  });

// LINK
cmd({ pattern: 'link', desc: 'Get group link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    const code = await conn.groupInviteCode(from);
    reply(fx('🔗 GROUP LINK', `https://chat.whatsapp.com/${code}\n\nShare it, bro!`));
  });

// REVOKE
cmd({ pattern: 'revoke', desc: 'Revoke invite link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    const code = await conn.groupRevokeInvite(from);
    reply(fx('🔗 NEW LINK', `https://chat.whatsapp.com/${code}`));
  });

// MUTE / UNMUTE / OPEN / CLOSE
cmd({ pattern: 'mute', desc: 'Only admins can send', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'announcement'); reply(fx('🔇 GROUP MUTED', 'Only admins can send, everyone be quiet!')); });
cmd({ pattern: 'unmute', desc: 'Let everyone send', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'not_announcement'); reply(fx('🔊 GROUP UNMUTED', 'Everyone can talk now, sugoi!')); });
cmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'not_announcement'); reply(fx('🔊 GROUP OPENED', 'Group is open now!')); });
cmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'announcement'); reply(fx('🔇 GROUP CLOSED', 'Group is closed now!')); });

// SETNAME
cmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    if (!text) return reply(fx('✏️ SETNAME', 'Usage: .setname POUNDZ GROUP'));
    await conn.groupUpdateSubject(from, text); reply(fx('✅ NAME CHANGED', `Group name changed to *${text}*`));
  });

// SETDESC
cmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group desc', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    if (!text) return reply(fx('✏️ SETDESC', 'Usage: .setdesc Welcome to POUNDZ'));
    await conn.groupUpdateDescription(from, text); reply(fx('✅ DESC CHANGED', 'Group description updated, sugoi!'));
  });

// SETGROUPPP - renamed, so no clash with settings .setpp
cmd({ pattern: 'setgrouppp', alias: ['grouppp'], desc: 'Change group pic - reply to image', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply(fx('📸 SETGROUPPP', 'Baka! Reply to an image with .setgrouppp'));
    try {
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(quoted.message.imageMessage, 'image');
      let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
      await conn.updateProfilePicture(from, b); reply(fx('✅ GROUP PIC', 'Group pic updated, kawaii! ✨'));
    } catch { reply(fx('😭 FAILED', 'Gomen, failed to update group pic')); }
  });

// INVITE
cmd({ pattern: 'invite', desc: 'Invite user by number', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply(fx('✉️ INVITE', 'Usage: .invite 263776196948'));
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(fx('✅ INVITED', `Invited @${n}, welcome!`)); }
    catch { const code = await conn.groupInviteCode(from); reply(fx('🔗 INVITE LINK', `Send this link, bro:\nhttps://chat.whatsapp.com/${code}`)); }
  });

// GROUPINFO
cmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info', category: 'group', group: true },
  async ({ conn, from, reply, participants }) => {
    const meta = await conn.groupMetadata(from).catch(() => null);
    if (!meta) return reply(fx('😭 GROUP INFO', 'Failed to load group info'));
    const admins = participants.filter(p => p.admin).length;
    reply(fx('ℹ️ GROUP INFO', `📛 Name: ${meta.subject}\n🆔 ID: ${meta.id}\n👥 Members: ${participants.length}\n🛡 Admins: ${admins}\n👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}\n📝 Desc: ${meta.desc || 'No description'}`));
  });

// ANTILINK - IN GROUP.JS ✅
cmd({ pattern: 'antilink', desc: 'Antilink on/off/kick', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off', 'kick', 'delete', 'warn'].includes(v)) return reply(fx('🔗 ANTILINK', 'Usage: .antilink on / off / kick / delete / warn'));
    settings.set('antilink', v); reply(fx('🔗 ANTILINK', `Antilink is now *${v}*, bro!`));
  });

// WELCOME - IN GROUP.JS ✅
cmd({ pattern: 'welcome', desc: 'Welcome on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply(fx('🎉 WELCOME', 'Usage: .welcome on / off'));
    settings.set('welcome', v); reply(fx('🎉 WELCOME', `Welcome is now *${v}*, welcome!`));
  });

// GOODBYE - IN GROUP.JS ✅
cmd({ pattern: 'goodbye', desc: 'Goodbye on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply(fx('👋 GOODBYE', 'Usage: .goodbye on / off'));
    settings.set('goodbye', v); reply(fx('👋 GOODBYE', `Goodbye is now *${v}*, sayonara!`));
  });

// WARN / UNWARN
cmd({ pattern: 'warn', desc: 'Warn user - 3 warns = kick', category: 'group', group: true, admin: true },
  async (ctx) => {
    const fs = require('fs');
    const t = targetOne(ctx);
    if (!t) return ctx.reply(fx('⚠️ WARN', 'Mention or reply to warn, bro'));
    if (isOwnerId(t)) return ctx.reply(fx('😤 PROTECTED', 'Yamete! Cannot warn my Boss!'));
    const path = './warns.json';
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync(path)); } catch { warns = {}; }
    warns[t] = (warns[t] || 0) + 1;
    fs.writeFileSync(path, JSON.stringify(warns, null, 2));
    if (warns[t] >= 3) {
      delete warns[t]; fs.writeFileSync(path, JSON.stringify(warns, null, 2));
      await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove');
      return ctx.reply(fx('🔥 WARN 3/3', `🚫 @${num(t)} removed - 3 warnings, baka!`));
    }
    ctx.reply(fx('⚠️ WARN', `Warning ${warns[t]}/3 - @${num(t)}`));
  });
cmd({ pattern: 'unwarn', desc: 'Remove warn', category: 'group', group: true, admin: true },
  async (ctx) => {
    const fs = require('fs');
    const t = targetOne(ctx);
    if (!t) return ctx.reply(fx('⚠️ UNWARN', 'Mention or reply to unwarn'));
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync('./warns.json')); } catch { warns = {}; }
    delete warns[t]; fs.writeFileSync('./warns.json', JSON.stringify(warns, null, 2));
    ctx.reply(fx('✅ UNWARN', `Warning removed for @${num(t)}`));
  });

// POLL
cmd({ pattern: 'poll', desc: 'Create poll', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, mek }) => {
    if (!text) return reply(fx('📊 POLL', 'Usage: .poll Question | Option1 | Option2'));
    const parts = text.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length < 3) return reply(fx('📊 POLL', 'Usage: .poll Question | Yes | No'));
    await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek });
  });

// DELETE
cmd({ pattern: 'delete', alias: ['del'], desc: 'Delete quoted message', category: 'group', group: true, admin: true },
  async ({ conn, mek, reply }) => {
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if (!ctx?.stanzaId) return reply(fx('🗑️ DELETE', 'Reply to a message with .delete, bro'));
    await conn.sendMessage(mek.key.remoteJid, { delete: { remoteJid: mek.key.remoteJid, fromMe: false, id: ctx.stanzaId, participant: ctx.participant } });
  });

onGroupUpdate(async (conn, { id, participants, action }) => {
  const welcomeOn = settings.get('welcome') === 'on' || settings.get('welcome') === true;
  const goodbyeOn = settings.get('goodbye') === 'on' || settings.get('goodbye') === true;
  if (action === 'add' && !welcomeOn) return;
  if (action === 'remove' && !goodbyeOn) return;
  if (action !== 'add' && action !== 'remove') return;
  const meta = await conn.groupMetadata(id).catch(() => null);
  const name = meta?.subject || 'the group';
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const text = action === 'add'
      ? fx('👋 WELCOME', `Yokoso @${num(jid)} to *${name}*!\n📜 Read rules, respect admins\n🦋 POUNDZ-MD`)
      : fx('👋 GOODBYE', `@${num(jid)} left *${name}*. Sayonara!`);
    await conn.sendMessage(id, { text, mentions: [jid] }).catch(() => {});
  }
});

console.log('[POUNDZ] plugins/group.js loaded - ADDMETAAI TRUE - HUMAN ADMIN ONLY - BOSS NOT SENSEI - EFFECTS ON ALL - ANTIDELETE IN SETTINGS.JS');
