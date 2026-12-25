const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { cmd, onMessage, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { num, LINK_RE } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const isOwnerCtx = (ctx) => ctx.isOwner === true || ctx.mek?.key?.fromMe;

// ✅ MISSING COMMANDS - added here, protection owns its switches - NO duplicate in group.js / settings.js
cmd({ pattern: 'antilink', desc: 'Antilink on/warn/kick/off - per-group', category: 'group', group: true, admin: true }, async ({ from, args, reply, isOwner }) => {
  if (!isOwner && !args) {}
  const v = (args[0] || '').toLowerCase();
  if (!['on', 'warn', 'kick', 'off'].includes(v)) return reply(`Usage: .antilink on / warn / kick / off\nCurrent: ${settings.get(`antilink_${from}`) || settings.get('antilink') || 'off'}${FOOT}`);
  settings.set(`antilink_${from}`, v === 'on' ? 'delete' : v);
  return reply(`✅ Antilink *${v}* for THIS group${FOOT}`);
});
cmd({ pattern: 'antibug', desc: 'Antibug on/warn/kick/block/off', category: 'settings' }, async ({ reply, isOwner, text }) => {
  if (!isOwner) return reply(`❌ Owner only!${FOOT}`);
  const v = (text || '').toLowerCase();
  if (!['on', 'warn', 'kick', 'block', 'off'].includes(v)) return reply(`Usage: .antibug on / warn / kick / block / off\nCurrent: ${settings.get('antibug') || 'off'}${FOOT}`);
  settings.set('antibug', v === 'on' ? 'warn' : v);
  return reply(`✅ Antibug *${v}*${FOOT}`);
});
cmd({ pattern: 'antiforeign', desc: 'Antiforeign on/kick/off', category: 'settings' }, async ({ reply, isOwner, text }) => {
  if (!isOwner) return reply(`❌ Owner only!${FOOT}`);
  const v = (text || '').toLowerCase();
  if (!['on', 'kick', 'off'].includes(v)) return reply(`Usage: .antiforeign on / kick / off\nCurrent: ${settings.get('antiforeign') || 'off'}${FOOT}`);
  settings.set('antiforeign', v === 'on' ? 'warn' : v);
  return reply(`✅ Antiforeign *${v}*${FOOT}`);
});

// ---------- anti-link - STRONG: per-group + global ----------
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner) return;
  if (!isBotAdmin) return;
  const mode = settings.get(`antilink_${from}`) || settings.get('antilink');
  if (!mode || mode === 'off') return;
  if (!LINK_RE.test(body || '')) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: `🚫 @${num(sender)} was removed for sending a link.${FOOT}`, mentions: [sender] });
  } else if (mode === 'warn') {
    await conn.sendMessage(from, { text: `⚠️ @${num(sender)}, links are not allowed here.${FOOT}`, mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: `🚫 @${num(sender)}, link deleted - antilink is ON.${FOOT}`, mentions: [sender] });
  }
});

// ---------- anti-tag ----------
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender, message }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  if (!settings.get('antitag')) return;
  const mentioned = message?.extendedTextMessage?.contextInfo?.mentionedJid || [];
  if (mentioned.length >= 10) {
    await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
    await conn.sendMessage(from, { text: `🏷️ @${num(sender)} mass-tag blocked - antitag ON.${FOOT}`, mentions: [sender] });
  }
});

// ---------- anti-badword ----------
const BAD = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'dick', 'pussy', 'fuck you', 'motherfucker'];
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const mode = settings.get(`antibadword_${from}`) || settings.get('antibadword');
  if (!mode || mode === 'off' || mode === false) return;
  const low = (body || '').toLowerCase();
  if (!BAD.some(w => low.includes(w))) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: `🤬 @${num(sender)} removed - bad word.${FOOT}`, mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: `🤬 @${num(sender)} bad word deleted.${FOOT}`, mentions: [sender] });
  }
});

// ---------- anti-delete ----------
const cache = new Map();
const MAX_CACHE = 500;
onMessage(async ({ conn, mek, message, from, sender, isGroup }) => {
  const mode = settings.get('antidelete');
  const proto = mek?.message?.protocolMessage || message?.protocolMessage;
  if (proto && proto.type === 0) {
    if (!mode || mode === 'off') return;
    const old = cache.get(proto.key?.id);
    if (!old) return;
    cache.delete(proto.key.id);
    const target = mode === 'dm' ? `${num(conn.user.id)}@s.whatsapp.net` : from;
    const header = `🛡 *Deleted message*\n👤 @${num(old.sender)}\n💬 ${isGroup ? 'Group' : 'Private chat'}\n\n`;
    const m = old.message;
    const mentions = [old.sender];
    try {
      const text = m.conversation || m.extendedTextMessage?.text;
      if (text) return void (await conn.sendMessage(target, { text: header + text, mentions }));
      const kind = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage'].find((k) => m[k]);
      if (!kind) return;
      const buffer = await downloadMediaMessage({ key: old.key, message: m }, 'buffer', {});
      const field = kind.replace('Message', '');
      const payload = { [field]: buffer, mentions };
      if (['image', 'video', 'document'].includes(field)) payload.caption = header + (m[kind].caption || '');
      if (field === 'document') { payload.mimetype = m[kind].mimetype; payload.fileName = m[kind].fileName; }
      if (field === 'audio') payload.mimetype = m[kind].mimetype || 'audio/mp4';
      await conn.sendMessage(target, payload);
      if (field === 'audio' || field === 'sticker') await conn.sendMessage(target, { text: header, mentions });
    } catch (e) { console.error(`[${config.BOT_NAME}] antidelete recovery failed:`, e.message); }
    return;
  }
  if (mek.key.fromMe) return;
  const b = message?.conversation || message?.extendedTextMessage?.text || '';
  if (b.includes('Powered by') && b.includes('POUNDZ-MD')) return;
  cache.set(mek.key.id, { key: mek.key, message, from, sender });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
});

// ---------- antibug ----------
const bugCache = new Map();
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender, message }) => {
  const mode = settings.get('antibug');
  if (!mode || mode === 'off') return;
  if (mek.key.fromMe) return;
  if (isOwner || isAdmin) return;
  const text = body || '';
  const raw = JSON.stringify(message || '');
  const isBug = text.length > 5000 || raw.length > 50000 || /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]{20,}/.test(text) || /(.)\1{500,}/.test(text) || text.split('\n').length > 500 || /ꦾ|ꦿ|𓂀|𓆏|𓆑|𓆣|𓆤/.test(text) || (message?.extendedTextMessage?.contextInfo?.mentionedJid || []).length > 30 || (message?.viewOnceMessageV2?.message?.imageMessage?.caption || '').length > 5000;
  if (!isBug) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  const key = sender + ':' + from;
  const count = (bugCache.get(key) || 0) + 1;
  bugCache.set(key, count);
  if (isGroup) {
    if (mode === 'kick' && isBotAdmin) {
      await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
      await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed - bug / crash message${FOOT}`, mentions: [sender] });
    } else if (mode === 'warn') {
      await conn.sendMessage(from, { text: `⚠️ @${num(sender)} bug message deleted (${count})${FOOT}`, mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: `🛡 Bug message deleted - @${num(sender)}${FOOT}`, mentions: [sender] });
    }
  } else {
    await conn.sendMessage(from, { text: '🛡 Bug message blocked' }).catch(() => {});
    if (count >= 3 && mode === 'block') await conn.updateBlockStatus(sender, 'block').catch(() => {});
  }
});

// ---------- antiforeign ----------
const ALLOWED_CODES = ['263', '27', '260', '267', '258', '254', '255', '256', '234', '91', '1', '44'];
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  const mode = settings.get('antiforeign');
  if (!mode || mode === 'off') return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const number = num(sender);
  const isAllowed = ALLOWED_CODES.some(c => number.startsWith(c));
  if (isAllowed) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: `🌍 @${num(sender)} removed - foreign number not allowed${FOOT}`, mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: `🌍 @${num(sender)} foreign numbers not allowed here${FOOT}`, mentions: [sender] });
  }
});
onGroupUpdate(async (conn, { id, participants, action }) => {
  const mode = settings.get('antiforeign');
  if (!mode || mode === 'off') return;
  if (action !== 'add') return;
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const number = num(jid);
    const isAllowed = ALLOWED_CODES.some(c => number.startsWith(c));
    if (isAllowed) continue;
    await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
    await conn.sendMessage(id, { text: `🌍 Foreign number removed on join: @${number}${FOOT}`, mentions: [jid] }).catch(() => {});
  }
});

// ---------- antispam ----------
// ✅ FIXED: true (from settings.js) = warn/delete, 'kick' = kick - both work now
const spamCache = new Map();
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  const mode = settings.get('antispam');
  if (!mode || mode === 'off' || mode === false) return;
  if (mek.key.fromMe) return;
  if (isOwner || isAdmin) return;
  const now = Date.now();
  const key = sender + ':' + from;
  const list = (spamCache.get(key) || []).filter(t => now - t < 10000);
  list.push(now);
  spamCache.set(key, list);
  if (list.length >= 6) {
    spamCache.set(key, []);
    await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
    if (isGroup && mode === 'kick' && isBotAdmin) {
      await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
      await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed - spamming${FOOT}`, mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: `⚠️ @${num(sender)} stop spamming${FOOT}`, mentions: [sender] });
    }
  }
});

// ---------- anticall - handled in index.js call event, not here ----------
console.log('[POUNDZ] plugins/protection.js loaded - STRONG - antilink + antibug + antiforeign commands ADDED - antispam true/kick fixed');
