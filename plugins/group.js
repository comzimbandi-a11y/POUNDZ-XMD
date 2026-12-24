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

// ✅ FIXED: Bot = Owner = Connected number - +254, +263, +27, any code - NO 0, NO hardcoded
function getBotNum(conn) { return num(conn?.user?.id || ''); }
function getOwnerNum(conn) { return getBotNum(conn); }
// ❌ fmtLocal DELETED
// ❌ config import DELETED - no old number from config

// ✅ LID FIX - match bot by NUMBER, not @lid / @s.whatsapp.net
function isBotAdminHere(conn, participants) {
  const botNum = getBotNum(conn);
  if (!botNum) return false;
  return (participants || []).some(p => {
    if (!p.admin) return false;
    return [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum);
  });
}
async function needBotAdmin(conn, from, participants, reply) {
  let list = participants || [];
  if (!isBotAdminHere(conn, list)) {
    const meta = await conn.groupMetadata(from).catch(() => null);
    if (meta?.participants) list = meta.participants;
  }
  if (!isBotAdminHere(conn, list)) {
    await reply(`⚠️ Make me a group admin first.\n📱 Bot Number: +${getBotNum(conn)}${FOOT}`);
    return false;
  }
  return true;
}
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
async function sendTag(ctx, text, t) {
  await ctx.conn.sendMessage(ctx.from, { text, mentions: [t] }, { quoted: ctx.mek }).catch(() => ctx.reply(text));
}

cmd({ pattern: 'botnumber', alias: ['botnum', 'mynumber', 'myid'], desc: 'Show bot number', category: 'group', group: true },
  async ({ conn, reply }) => {
    const botNum = getBotNum(conn);
    const ownerNum = getOwnerNum(conn);
    reply(`🤖 *BOT NUMBER*\n\n📱 Bot Number: +${botNum}\n👑 Owner Number: +${ownerNum}\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\n\nBot is connected ✅${FOOT}`);
  });

cmd({ pattern: 'checkadmin', desc: 'Check if bot is admin (LID debug)', category: 'group', group: true },
  async ({ conn, from, participants, reply }) => {
    const meta = await conn.groupMetadata(from).catch(() => null);
    const list = meta?.participants || participants || [];
    const botNum = getBotNum(conn);
    const botEntry = list.find(p => [p.id, p.lid, p.phoneNumber].map(x => num(x || '')).includes(botNum));
    reply(`🤖 BOT ADMIN CHECK\n\n📱 Bot Number: +${botNum} (auto-detected)\n👑 Owner Number: +${getOwnerNum(conn)} (auto-detected)\n🆔 JID: ${conn.user.id}\n🆔 LID: ${conn.user.lid || 'none'}\nFound in group: ${botEntry ? 'YES' : 'NO'}\nAdmin: ${botEntry?.admin ? 'YES ✅' : 'NO ❌'}${FOOT}`);
  });

cmd({ pattern: 'tagall', desc: 'Mention everyone', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    const ids = participants.map((p) => p.id);
    const lines = ids.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: `📣 *${text || 'Attention everyone'}*\n\n${lines}${FOOT}`, mentions: ids }, { quoted: mek });
  });

cmd({ pattern: 'hidetag', desc: 'Send a message that silently tags all', category: 'group', group: true, admin: true },
  async ({ conn, from, mek, participants, text }) => {
    if (!text) return;
    await conn.sendMessage(from, { text: text + FOOT, mentions: participants.map((p) => p.id) }, { quoted: mek });
  });

cmd({ pattern: 'tagadmins', desc: 'Mention the group admins', category: 'group', group: true },
  async ({ conn, from, mek, participants, text }) => {
    const admins = participants.filter((p) => p.admin).map((p) => p.id);
    const lines = admins.map((id) => `› @${num(id)}`).join('\n');
    await conn.sendMessage(from, { text: `🛡 *${text || 'Admins'}*\n\n${lines}${FOOT}`, mentions: admins }, { quoted: mek });
  });

for (const [pattern, action, verb] of [
  ['kick', 'remove', 'removed'],
  ['promote', 'promote', 'promoted'],
  ['demote', 'demote', 'demoted'],
]) {
  cmd({ pattern, desc: `${pattern} a member (mention or reply)`, category: 'group', group: true, admin: true },
    async (ctx) => {
      if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
      const list = targets(ctx);
      if (!list.length) return ctx.reply(`Please mention or reply to someone to ${pattern}.${FOOT}`);
      if (pattern === 'remove' && list.some(id => num(id) === getOwnerNum(ctx.conn))) return ctx.reply(`❌ The owner cannot be removed${FOOT}`);
      await ctx.conn.groupParticipantsUpdate(ctx.from, list, action);
      ctx.reply(`✅ ${list.length} member(s) ${verb}.${FOOT}`);
    });
}

cmd({ pattern: 'add', desc: 'Add member by number', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply(`Usage: .add <number with country code>${FOOT}`);
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`✅ Added @${n}${FOOT}`); }
    catch { reply(`❌ Failed. The number may have privacy settings or may not be on WhatsApp${FOOT}`); }
  });

cmd({ pattern: 'addmetaai', alias: ['addai', 'metaai'], desc: 'Add Meta AI to group', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const META_AI_JIDS = ['13135550002@s.whatsapp.net', '13135550002@lid'];
    let added = false;
    for (const jid of META_AI_JIDS) {
      try {
        const res = await conn.groupParticipantsUpdate(from, [jid], 'add');
        const status = res?.[0]?.status || res?.[jid]?.status || '';
        if (status === '200' || status === 200) { added = true; break; }
      } catch {}
    }
    if (added) return reply(`✅ Meta AI has been added to the group\nType @Meta AI to chat with it${FOOT}`);
    const code = await conn.groupInviteCode(from).catch(() => null);
    return reply(`🤖 ADD META AI MANUALLY\n\nWhatsApp does not allow bots to add Meta AI directly.\n\nSteps:\n1. Open group info\n2. Tap Add participant\n3. Search for Meta AI\n4. Tap Add\n\nOr share the link:\n🔗 https://chat.whatsapp.com/${code || ''}${FOOT}`);
  });

cmd({ pattern: 'removemetaai', alias: ['removeai'], desc: 'Remove Meta AI from group', category: 'group', group: true, admin: true },
  async ({ conn, from, participants, reply }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const meta = participants.find(p => p.id.includes('13135550002') || p.id.includes('meta'));
    if (!meta) return reply(`Meta AI is not in this group${FOOT}`);
    await conn.groupParticipantsUpdate(from, [meta.id], 'remove');
    reply(`✅ Meta AI has been removed${FOOT}`);
  });

cmd({ pattern: 'remove', alias: ['kick2'], desc: 'Remove member', category: 'group', group: true, admin: true },
  async (ctx) => {
    if (!await needBotAdmin(ctx.conn, ctx.from, ctx.participants, ctx.reply)) return;
    const t = targetOne(ctx);
    if (!t) return ctx.reply(`Please mention, reply, or send a number to remove. Usage: .remove @user${FOOT}`);
    if (num(t) === getOwnerNum(ctx.conn)) return ctx.reply(`❌ The owner cannot be removed${FOOT}`);
    await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove');
    await sendTag(ctx, `✅ Removed @${num(t)}${FOOT}`, t);
  });

cmd({ pattern: 'kickall', desc: 'Remove all non-admins (owner only)', category: 'group', group: true, owner: true },
  async ({ conn, from, participants, reply }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const ownerNum = getOwnerNum(conn);
    const victims = participants.filter(p => !p.admin && num(p.id) !== ownerNum).map(p => p.id);
    if (!victims.length) return reply(`There are no non-admin members to remove${FOOT}`);
    for (const id of victims) { await conn.groupParticipantsUpdate(from, [id], 'remove').catch(() => {}); await new Promise(r => setTimeout(r, 500)); }
    reply(`✅ Removed ${victims.length} members${FOOT}`);
  });

cmd({ pattern: 'glink', alias: ['grouplink2', 'getlink'], desc: 'Get the group invite link', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const code = await conn.groupInviteCode(from);
    reply(`🔗 https://chat.whatsapp.com/${code}${FOOT}`);
  });

cmd({ pattern: 'revoke', desc: 'Revoke invite link', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const code = await conn.groupRevokeInvite(from);
    reply(`🔗 New link: https://chat.whatsapp.com/${code}${FOOT}`);
  });

cmd({ pattern: 'mute', desc: 'Only admins can send messages', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    await conn.groupSettingUpdate(from, 'announcement');
    reply(`🔇 The group has been muted. Only admins can send messages.${FOOT}`);
  });

cmd({ pattern: 'unmute', desc: 'Let everyone send messages', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    await conn.groupSettingUpdate(from, 'not_announcement');
    reply(`🔊 The group has been unmuted.${FOOT}`);
  });

cmd({ pattern: 'open', desc: 'Open group', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'not_announcement'); reply(`🔊 The group has been opened${FOOT}`); });

cmd({ pattern: 'close', desc: 'Close group', category: 'group', group: true, admin: true },
  async ({ conn, from, reply, participants }) => { if (!await needBotAdmin(conn, from, participants, reply)) return; await conn.groupSettingUpdate(from, 'announcement'); reply(`🔇 The group has been closed${FOOT}`); });

cmd({ pattern: 'setname', alias: ['groupname'], desc: 'Change group name', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    if (!text) return reply(`Usage: .setname POUNDZ GROUP${FOOT}`);
    await conn.groupUpdateSubject(from, text); reply(`✅ Group name changed to *${text}*${FOOT}`);
  });

cmd({ pattern: 'setdesc', alias: ['groupdesc'], desc: 'Change group description', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    if (!text) return reply(`Usage: .setdesc Welcome to POUNDZ${FOOT}`);
    await conn.groupUpdateDescription(from, text); reply(`✅ The group description has been updated${FOOT}`);
  });

cmd({ pattern: 'setgpp', alias: ['grouppp', 'setgrouppp'], desc: 'Change group picture - reply to image', category: 'group', group: true, admin: true },
  async ({ conn, from, quoted, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    if (!quoted?.message?.imageMessage) return reply(`Please reply to an image with .setgpp${FOOT}`);
    try {
      const { downloadContentFromMessage } = require('@whiskeysockets/baileys');
      const stream = await downloadContentFromMessage(quoted.message.imageMessage, 'image');
      let b = Buffer.alloc(0); for await (const c of stream) b = Buffer.concat([b, c]);
      await conn.updateProfilePicture(from, b); reply(`✅ The group picture has been updated${FOOT}`);
    } catch { reply(`❌ Failed to update the group picture${FOOT}`); }
  });

cmd({ pattern: 'ginvite', alias: ['gadd'], desc: 'Invite user by number', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, participants }) => {
    if (!await needBotAdmin(conn, from, participants, reply)) return;
    const n = text?.replace(/[^0-9]/g, '');
    if (!n) return reply(`Usage: .ginvite <number with country code>${FOOT}`);
    try { await conn.groupParticipantsUpdate(from, [n + '@s.whatsapp.net'], 'add'); reply(`✅ Invited @${n}${FOOT}`); }
    catch { const code = await conn.groupInviteCode(from); reply(`🔗 Please send this link: https://chat.whatsapp.com/${code}${FOOT}`); }
  });

cmd({ pattern: 'groupinfo', alias: ['ginfo'], desc: 'Group info', category: 'group', group: true },
  async ({ conn, from, reply, participants }) => {
    const meta = await conn.groupMetadata(from).catch(() => null);
    if (!meta) return reply(`❌ Failed to load group info${FOOT}`);
    const admins = participants.filter(p => p.admin).length;
    reply(`GROUP INFO\n\n📛 Name: ${meta.subject}\n🆔 ID: ${meta.id}\n👥 Members: ${participants.length}\n🛡 Admins: ${admins}\n👑 Owner: ${meta.owner ? '@' + num(meta.owner) : 'Unknown'}\n📝 Description: ${meta.desc || 'No description'}${FOOT}`);
  });

cmd({ pattern: 'antilink', desc: 'Antilink on, off, kick', category: 'group', group: true, admin: true },
  async ({ from, args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off', 'kick', 'delete', 'warn'].includes(v)) return reply(`Usage: .antilink on / off / kick / delete / warn\nCurrent: ${gget(from, 'antilink') || 'off'}${FOOT}`);
    gset(from, 'antilink', v); reply(`✅ Antilink is now set to *${v}* for THIS group${FOOT}`);
  });

cmd({ pattern: 'welcome', desc: 'Welcome on, off', category: 'group', group: true, admin: true },
  async ({ from, args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply(`Usage: .welcome on / off\nCurrent: ${gget(from, 'welcome') || 'off'}${FOOT}`);
    gset(from, 'welcome', v); reply(`✅ Welcome is now set to *${v}* for THIS group${FOOT}`);
  });

cmd({ pattern: 'goodbye', desc: 'Goodbye on, off', category: 'group', group: true, admin: true },
  async ({ from, args, reply }) => {
    const v = args[0]?.toLowerCase();
    if (!['on', 'off'].includes(v)) return reply(`Usage: .goodbye on / off\nCurrent: ${gget(from, 'goodbye') || 'off'}${FOOT}`);
    gset(from, 'goodbye', v); reply(`✅ Goodbye is now set to *${v}* for THIS group${FOOT}`);
  });

cmd({ pattern: 'warn', desc: 'Warn user - 3 warns means removal', category: 'group', group: true, admin: true },
  async (ctx) => {
    const t = targetOne(ctx);
    if (!t) return ctx.reply(`Please mention or reply to warn a user${FOOT}`);
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync(WARNS_FILE)); } catch { warns = {}; }
    warns[t] = (warns[t] || 0) + 1;
    fs.writeFileSync(WARNS_FILE, JSON.stringify(warns, null, 2));
    if (warns[t] >= 3) {
      delete warns[t]; fs.writeFileSync(WARNS_FILE, JSON.stringify(warns, null, 2));
      await ctx.conn.groupParticipantsUpdate(ctx.from, [t], 'remove').catch(() => {});
      return sendTag(ctx, `🚫 @${num(t)} has been removed - 3 warnings reached${FOOT}`, t);
    }
    await sendTag(ctx, `⚠️ Warning ${warns[t]}/3 - @${num(t)}${FOOT}`, t);
  });

cmd({ pattern: 'unwarn', desc: 'Remove warn', category: 'group', group: true, admin: true },
  async (ctx) => {
    const t = targetOne(ctx);
    if (!t) return ctx.reply(`Please mention or reply to remove a warning${FOOT}`);
    let warns = {};
    try { warns = JSON.parse(fs.readFileSync(WARNS_FILE)); } catch { warns = {}; }
    delete warns[t]; fs.writeFileSync(WARNS_FILE, JSON.stringify(warns, null, 2));
    await sendTag(ctx, `✅ Warning removed for @${num(t)}${FOOT}`, t);
  });

cmd({ pattern: 'poll', desc: 'Create poll', category: 'group', group: true, admin: true },
  async ({ conn, from, text, reply, mek }) => {
    if (!text) return reply(`Usage: .poll Question | Option1 | Option2${FOOT}`);
    const parts = text.split('|').map(s => s.trim()).filter(Boolean);
    if (parts.length < 3) return reply(`Usage: .poll Question | Yes | No${FOOT}`);
    await conn.sendMessage(from, { poll: { name: parts[0], values: parts.slice(1), selectableCount: 1 } }, { quoted: mek });
  });

cmd({ pattern: 'delete', alias: ['del'], desc: 'Delete bot or quoted message', category: 'group', group: true, admin: true },
  async ({ conn, mek, reply }) => {
    const ctx = mek.message?.extendedTextMessage?.contextInfo;
    if (!ctx?.stanzaId) return reply(`Please reply to a message with .delete${FOOT}`);
    const isBotMsg = ctx.participant ? num(ctx.participant) === getBotNum(conn) : false;
    try {
      await conn.sendMessage(mek.key.remoteJid, { delete: { remoteJid: mek.key.remoteJid, fromMe: isBotMsg, id: ctx.stanzaId, participant: ctx.participant } });
    } catch {
      await conn.sendMessage(mek.key.remoteJid, { delete: { remoteJid: mek.key.remoteJid, fromMe: false, id: ctx.stanzaId, participant: ctx.participant } }).catch(() => reply(`❌ Could not delete - bot must be admin${FOOT}`));
    }
  });

onGroupUpdate(async (conn, { id, participants, action }) => {
  if (action === 'add') {
    const botNum = getBotNum(conn);
    const botJoined = (participants || []).some(p => num(typeof p === 'string' ? p : (p.id || p.lid || '')) === botNum);
    if (botJoined) {
      const meta = await conn.groupMetadata(id).catch(() => null);
      await conn.sendMessage(id, { text: `✅ *POUNDZ-MD CONNECTED!*\n\n🤖 Bot: POUNDZ-MD\n📱 *Bot Number: +${botNum}*\n👑 Owner Number: +${getOwnerNum(conn)}\n👥 Group: ${meta?.subject || 'this group'}\n\nType .menu to see commands\nType .botnumber to see my number again${FOOT}` }).catch(() => {});
      return;
    }
  }
  const welcomeOn = gget(id, 'welcome') === 'on' || gget(id, 'welcome') === true;
  const goodbyeOn = gget(id, 'goodbye') === 'on' || gget(id, 'goodbye') === true;
  if (action === 'add' && !welcomeOn) return;
  if (action === 'remove' && !goodbyeOn) return;
  if (action !== 'add' && action !== 'remove') return;
  const meta = await conn.groupMetadata(id).catch(() => null);
  const name = meta?.subject || 'the group';
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const text = action === 'add'
      ? `👋 Welcome @${num(jid)} to *${name}*!\n📜 Please read the rules and respect the admins\n🦋 POUNDZ MD${FOOT}`
      : `👋 @${num(jid)} has left *${name}*.${FOOT}`;
    await conn.sendMessage(id, { text, mentions: [jid] }).catch(() => {});
  }
});

console.log('[POUNDZ] plugins/group.js loaded - FINAL FIXED - Bot=Owner=Connected Number - NO 0 - NO HARDCODED');
