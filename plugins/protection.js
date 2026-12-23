const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { onMessage } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { num, LINK_RE } = require('../lib/utils');

// ---------- anti-link ----------
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  const mode = settings.get('antilink');
  if (mode === 'off' || !isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  if (!LINK_RE.test(body)) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: `🚫 @${num(sender)} was removed for sending a link.`, mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: `⚠️ @${num(sender)}, links are not allowed here.`, mentions: [sender] });
  }
});

// ---------- anti-delete ----------
const cache = new Map();
const MAX_CACHE = 500;
onMessage(async ({ conn, mek, message, from, sender, isGroup }) => {
  const mode = settings.get('antidelete');
  if (mode === 'off') return;
  const proto = message.protocolMessage;
  if (proto && proto.type === 0) {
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
    } catch (e) {
      console.error(`[${config.BOT_NAME}] antidelete recovery failed:`, e.message);
    }
    return;
  }
  if (mek.key.fromMe) return;
  cache.set(mek.key.id, { key: mek.key, message, from, sender });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
});

// ---------- antibug ----------
const bugCache = new Map();
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, sender, message }) => {
  const mode = settings.get('antibug');
  if (mode === 'off' || mode === undefined) return;
  if (mek.key.fromMe) return;
  if (isOwner || isAdmin) return;
  const text = body || '';
  const raw = JSON.stringify(message || '');
  const isBug =
    text.length > 5000 ||
    raw.length > 50000 ||
    /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]{20,}/.test(text) ||
    /(.)\1{500,}/.test(text) ||
    text.split('\n').length > 500 ||
    /ꦾ|ꦿ|𓂀|𓆏|𓆑|𓆣|𓆤/.test(text) ||
    (message?.extendedTextMessage?.contextInfo?.mentionedJid || []).length > 30 ||
    (message?.viewOnceMessageV2?.message?.imageMessage?.caption || '').length > 5000;
  if (!isBug) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  const key = sender + ':' + from;
  const count = (bugCache.get(key) || 0) + 1;
  bugCache.set(key, count);
  if (isGroup) {
    const botAdmin = settings.get('botAdmin');
    if (mode === 'kick') {
      await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
      await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed - bug / crash message`, mentions: [sender] });
    } else if (mode === 'warn') {
      await conn.sendMessage(from, { text: `⚠️ @${num(sender)} bug message deleted (${count})`, mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: `🛡 Bug message deleted - @${num(sender)}`, mentions: [sender] });
    }
  } else {
    await conn.sendMessage(from, { text: '🛡 Bug message blocked' }).catch(() => {});
    if (count >= 3 && mode === 'block') await conn.updateBlockStatus(sender, 'block').catch(() => {});
  }
});

// ---------- antiforeign ----------
const ALLOWED_CODES = ['263', '27', '260', '267', '258', '254', '255', '256', '234', '91', '1', '44'];
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, sender }) => {
  const mode = settings.get('antiforeign');
  if (mode === 'off' || mode === undefined) return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner) return;
  const number = num(sender);
  const isAllowed = ALLOWED_CODES.some(c => number.startsWith(c));
  if (isAllowed) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: `🌍 @${num(sender)} removed - foreign number not allowed`, mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: `🌍 @${num(sender)} foreign numbers not allowed here`, mentions: [sender] });
  }
});

// ---------- antiforeign on join ----------
const { onGroupUpdate } = require('../lib/registry');
onGroupUpdate(async (conn, { id, participants, action }) => {
  const mode = settings.get('antiforeign');
  if (mode === 'off' || mode === undefined) return;
  if (action !== 'add') return;
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const number = num(jid);
    const isAllowed = ALLOWED_CODES.some(c => number.startsWith(c));
    if (!isAllowed) {
      await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
      await conn.sendMessage(id, { text: `🌍 Foreign number removed on join: @${number}`, mentions: [jid] }).catch(() => {});
    }
  }
});

// ---------- antispam ----------
const spamCache = new Map();
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, sender }) => {
  const mode = settings.get('antispam');
  if (mode === 'off' || mode === undefined) return;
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
    if (isGroup && mode === 'kick') {
      await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
      await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed - spamming`, mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: `⚠️ @${num(sender)} stop spamming`, mentions: [sender] });
    }
  }
});

// ---------- anticall ----------
onMessage(async ({ conn, mek }) => {
  if (settings.get('anticall') !== 'on') return;
});

console.log('[POUNDZ] plugins/protection.js loaded');
