const { cmd, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const { num } = require('../lib/utils');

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
    await conn.sendMessage(from, { text: `*POUNDZ-MD* ✨🔥\n📣 *${text || 'Attention everyone, minna-san!'}*\n\n${lines}\n\nSugoi, everyone come here! 😤`, mentions: ids }, { quoted: mek });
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
    await conn.sendMessage(from, { text: `*POUNDZ-MD* ✨\n🛡 *${text || 'Admins, senpai!'}*\n\n${lines}`, mentions: admins }, { quoted: mek });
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
      if (!list.length) return ctx.reply(`*POUNDZ-MD* ✨\n\nBaka! Mention or reply to someone to ${pattern}, senpai`);
      if (list.some(id => isOwnerId(id))) return ctx.reply(`*POUNDZ-MD* 😤\n\nYamete! You cannot ${pattern} my Sensei!`);
      await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
      ctx.reply(`*POUNDZ-MD* ✨\n\n✅ ${list.length} member(s) ${verb}, senpai! Sugoi!`);
    });
}

// ADD
cmd({ pattern: 'add', desc: 'Add member by number', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply('*POUNDZ-MD* ✨\n\nUsage: .add 263776196948');
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`*POUNDZ-MD* ✨\n\n✅ Added @${n}, yokoso senpai!`); }
    catch { reply('*POUNDZ-MD* 😭\n\nGomen... failed. That number has privacy or is not on WhatsApp'); }
  });

// ADDMETAAI - TRUE - botAdmin: true
cmd({ pattern: 'addmetaai', alias: ['addai', 'metaai'], desc: 'Add Meta AI to group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply, participants }) => {
    const META_AI_JIDS = ['13135550002@s.whatsapp.net', '13135550002@lid', '13135550002@c.us'];
    const myNum = (conn.user?.id || '').split(':')[0].split('@')[0];
    const bot = participants.find(p => p.id.includes(myNum) || p.id === conn.user?.id);
    if (!bot?.admin) return reply(`*POUNDZ-MD* 😤\n\nBaka! Make me admin first, senpai!\n\nGroup info > Make me admin > Then try .addmetaai again`);
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... adding Meta AI, senpai 🔥`);
    for (const jid of META_AI_JIDS) {
      try {
        const res = await conn.groupParticipantsUpdate(from, [jid], 'add');
        console.log('[POUNDZ] addmetaai TRUE try', jid, JSON.stringify(res));
        const list = Array.isArray(res) ? res : [res];
        const ok = list.some(r => r?.status === '200' || r?.status === 200 || r?.status === '201' || r?.status === 201);
        if (ok) return reply(`*POUNDZ-MD* ✨🔥\n\n*SUGOI! TRUE! Meta AI has joined!*\n\n✅ Added: @Meta AI\nType @Meta AI to chat with it 😤`);
      } catch (e) { console.log('[POUNDZ] addmetaai failed', jid, e.message); }
    }
    const code = await conn.groupInviteCode(from).catch(() => null);
    return reply(`*POUNDZ-MD* ✨\n🤖 *ADD META AI MANUALLY*\n\nWhatsApp blocked bot add, senpai 😭\nThis is WhatsApp rule, not bot bug.\n\nDo this:\n1. Group info > Add participant\n2. Search Meta AI\n3. Tap Add\n\n🔗 https://chat.whatsapp.com/${code || ''}`);
  });

// REMOVEMETAAI
cmd({ pattern: 'removemetaai', alias: ['removeai'], desc: 'Remove Meta AI', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, participants, reply }) => {
    const meta = participants.find(p => p.id.includes('13135550002') || p.id.includes('meta'));
    if (!meta) return reply('*POUNDZ-MD* ✨\n\nMeta AI is not in this group, senpai');
    await conn.groupParticipantsUpdate(from, [meta.id], 'remove');
    reply('*POUNDZ-MD* ✨\n\n✅ Meta AI removed, sayonara!');
  });

// REMOVE
cmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true, botAdmin: true },
  async (ctx) => {
    const t = targetOne(ctx);
    if (!t) return ctx.reply('*POUNDZ-MD* ✨\n\nUsage: .remove @user');
    if (isOwnerId(t)) return ctx.reply('*POUNDZ-MD* 😤\n\nYamete! You cannot remove my Sensei!');
    await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove');
    ctx.reply(`*POUNDZ-MD* ✨\n\n✅ Removed @${num(t)}, baka!`);
  });

// KICKALL
cmd({ pattern: 'kickall', desc: 'Remove all non-admins', category: 'group', group: true, owner: true, botAdmin: true },
  async ({ conn, from, participants, reply }) => {
    const victims = participants.filter(p => !p.admin && !isOwnerId(p.id)).map(p => p.id);
    if (!victims.length) return reply('*POUNDZ-MD* ✨\n\nNo non-admin members to remove, senpai');
    for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); }
    reply(`*POUNDZ-MD* 🔥\n\n✅ Removed ${victims.length} members, sugoi purge!`);
  });

// LINK
cmd({ pattern: 'link', desc: 'Get group link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    const code = await conn.groupInviteCode(from);
    reply(`*POUNDZ-MD* ✨\n\n🔗 *GROUP LINK*\nhttps://chat.whatsapp.com/${code}\n\nShare it, senpai!`);
  });

// REVOKE
cmd({ pattern: 'revoke', desc: 'Revoke invite link', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => {
    const code = await conn.groupRevokeInvite(from);
    reply(`*POUNDZ-MD* ✨\n\n🔗 *NEW LINK*\nhttps://chat.whatsapp.com/${code}`);
  });

// MUTE / UNMUTE / OPEN / CLOSE
cmd({ pattern: 'mute', desc: 'Only admins can send', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'announcement'); reply('*POUNDZ-MD* ✨\n\n🔇 *GROUP MUTED*\nOnly admins can send, minna be quiet!'); });
cmd({ pattern: 'unmute', desc: 'Let everyone send', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'not_announcement'); reply('*POUNDZ-MD* ✨\n\n🔊 *GROUP UNMUTED*\nEveryone can talk now, sugoi!'); });
cmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'not_announcement'); reply('*POUNDZ-MD* ✨\n\n🔊 *GROUP OPENED*'); });
cmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, reply }) => { await conn.groupSettingUpdate(from, 'announcement'); reply('*POUNDZ-MD* ✨\n\n🔇 *GROUP CLOSED*'); });

// SETNAME
cmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .setname POUNDZ GROUP');
    await conn.groupUpdateSubject(from, text); reply(`*POUNDZ-MD* ✨\n\n✅ Group name changed to *${text}*`);
  });

// SETDESC
cmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group desc', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .setdesc Welcome to POUNDZ');
    await conn.groupUpdateDescription(from, text); reply('*POUNDZ-MD* ✨\n\n✅ Group description updated, sugoi!');
  });

// SETGROUPPP - renamed, so no clash with settings .setpp
cmd({ pattern: 'setgrouppp', alias: ['grouppp'], desc: 'Change group pic - reply to image', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, quoted, reply }) => {
    if (!quoted?.message?.imageMessage) return reply('*POUNDZ-MD* ✨\n\nBaka! Reply to an image with .setgrouppp');
    try {
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(quoted.message.imageMessage, 'image');
      let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
      await conn.updateProfilePicture(from, b); reply('*POUNDZ-MD* ✨\n\n✅ Group pic updated, kawaii! ✨');
    } catch { reply('*POUNDZ-MD* 😭\n\nGomen, failed to update group pic'); }
  });

// INVITE
cmd({ pattern: 'invite', desc: 'Invite user by number', category: 'group', group: true, admin: true, botAdmin: true },
  async ({ conn, from, text, reply }) => {
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply('*POUNDZ-MD* ✨\n\nUsage: .invite 263776196948');
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`*POUNDZ-MD* ✨\n\n✅ Invited @${n}, yokoso!`); }
    catch { const code = await conn.groupInviteCode(from); reply(`*POUNDZ-MD* ✨\n\n🔗 Send this link, senpai:\nhttps://chat.whatsapp.com/${code}`); }
  });

// GROUPINFO
cmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info', category: 'group', group: true },
  async ({ conn, from, reply, participants }) => {
    const meta = await conn.groupMetadata(from).catch(() => null);
    if (!meta) return reply('*POUNDZ-MD* 😭\n\nFailed to load group info');
    const admins = participants.filter(p => p.admin).length;
    reply(`*POUNDZ-MD* ✨\n*GROUP INFO*\n\n📛 Name: ${meta.subject}\n🆔 ID: ${meta.id}\n👥 Members: ${participants.length}\n🛡 Admins: ${admins}\n👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}\n📝 Desc: ${meta.desc || 'No description'}`);
  });

// ANTILINK
cmd({ pattern: 'antilink', desc: 'Antilink on/off/kick', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off', 'kick', 'delete', 'warn'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .antilink on / off / kick / delete / warn');
    settings.set('antilink', v); reply(`*POUNDZ-MD* ✨\n\n✅ Antilink is now *${v}*, senpai!`);
  });

// ANTIDELETE
cmd({ pattern: 'antidelete', desc: 'Antidelete on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off', 'chat', 'dm'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .antidelete on / off / chat / dm');
    settings.set('antidelete', v); reply(`*POUNDZ-MD* ✨\n\n✅ Antidelete is now *${v}*`);
  });

// WELCOME
cmd({ pattern: 'welcome', desc: 'Welcome on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .welcome on / off');
    settings.set('welcome', v); reply(`*POUNDZ-MD* ✨\n\n✅ Welcome is now *${v}*, yokoso!`);
  });

// GOODBYE
cmd({ pattern: 'goodbye', desc: 'Goodbye on/off', category: 'group', group: true, admin: true },
  async ({ args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply('*POUNDZ-MD* ✨\n\nUsage: .goodbye on / off');
    settings.set('goodbye', v); reply(`*POUNDZ-MD* ✨\n\n✅ Goodbye is now *${v}*, sayonara!`);
  });

// WARN / UNWARN
cmd({ pattern: 'warn', desc: 'Warn user - 3 warns = kick', category: 'group', group: true, admin: true },
  async (ctx) => {
    const fs = require('fs');
    const t = targetOne(ctx);
    if (!t) return ctx.reply('*POUNDZ-MD* ✨\n\nMention or reply to warn, senpai');
    if (isOwnerId(t)) return ctx.reply('*POUNDZ-MD* 😤\n\nYamete! Cannot warn my Sensei!');
    const path = './warns.json';
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync(path)); } catch { warns = {}; }
    warns[t] = (warns[t] || 0) + 1;
    fs.writeFileSync(path, JSON.stringify(warns, null, 2));
    if (warns[t] >= 3) {
      delete warns[t]; fs.writeFileSync(path, JSON.stringify(warns, null, 2));
      await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove');
      return ctx.reply(`*POUNDZ-MD* 🔥\n\n🚫 @${num(t)} removed - 3 warnings, baka!`);
    }
    ctx.reply(`*POUNDZ-MD* ✨\n\n⚠️ Warning ${warns[t]}/3 - @${num(t)}`);
  });
cmd({ pattern: 'unwarn', desc: 'Remove warn', category: 'group', group: true, admin: true },
  async (ctx) => {
    const fs = require('fs');
    const t = targetOne(ctx);
    if (!t) return ctx.reply('*POUNDZ-MD* ✨\n\nMention or reply to unwarn');
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync('./warns.json')); } catch { warns = {}; }
    delete warns[t]; fs.writeFileSync('./warns.json', JSON.stringify(warns, null, 2));
    ctx.reply(`*POUNDZ-MD* ✨\n\n✅ Warning removed for @${num(t)}`);
  });

// POLL
cmd({ pattern: 'poll', desc: 'Create poll', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, mek }) => {
    if (!text) return reply('*POUNDZ-MD* ✨\n\nUsage: .poll Question | Option1 | Option2');
    const parts = text.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length < 3) return reply('*POUNDZ-MD* ✨\n\nUsage: .poll Question | Yes | No');
    await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek });
  });

// DELETE
cmd({ pattern: 'delete', alias: ['del'], desc: 'Delete quoted message', category: 'group', group: true, admin: true },
  async ({ conn, mek, reply }) => {
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if (!ctx?.stanzaId) return reply('*POUNDZ-MD* ✨\n\nReply to a message with .delete, senpai');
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
      ? `*POUNDZ-MD* ✨\n👋 Yokoso @${num(jid)} to *${name}*!\n📜 Read rules, respect admins\n🦋 POUNDZ-MD`
      : `*POUNDZ-MD* ✨\n👋 @${num(jid)} left *${name}*. Sayonara!`;
    await conn.sendMessage(id, { text, mentions: [jid] }).catch(() => {});
  }
});

console.log('[POUNDZ] plugins/group.js loaded - ADDMETAAI TRUE - ANIME MODE');
