// plugins/group/protection.js - FIXED - antilink + antibug + antiforeign + antidelete BOTH + antispam
const { downloadMediaMessage } = require('@whiskeysockets/baileys');
const { cmd, onMessage, onGroupUpdate } = require('../lib/registry');
const settings = require('../lib/settings');
const config = require('../config');
const { num, LINK_RE } = require('../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const isOwnerCtx = (ctx) => ctx.isOwner === true || ctx.mek?.key?.fromMe;
// ✅ FIXED - Fresh regex each time, no lastIndex bug
const hasLink = (s) => { const re = new RegExp(LINK_RE.source, LINK_RE.flags.replace('g','')); return re.test(s || ''); };
// ✅ FIXED - Mode normalizer: true / 'on' / 'delete' all = delete mode
const normMode = (m) => { if (m === true || m === 'on' || m === 'true' || m === 1) return 'delete'; if (!m || m === 'off' || m === false || m === 'false') return null; return String(m).toLowerCase(); };

cmd({ pattern: 'antilink', desc: 'Antilink on/warn/kick/off - per-group', category: 'group', group: true, admin: true }, async ({ from, args, reply, isOwner }) => {
  const v = (args[0] || '').toLowerCase();
  if (!['on', 'warn', 'kick', 'off'].includes(v)) return reply(detailsBox('🔗 ANTILINK', [`📊 Current: ${settings.get(`antilink_${from}`) || settings.get('antilink') || 'off'}`, `⌨️ Usage: .antilink on / warn / kick / off`, `👥 Group ID: ${from}`]));
  settings.set(`antilink_${from}`, v === 'on' ? 'delete' : v);
  return reply(detailsBox('🔗 ANTILINK CHANGED', [`✅ Mode: ${v.toUpperCase()}`, `👥 Group: THIS group only`, `🛡️ Links will be ${v === 'kick' ? 'deleted + user kicked' : v === 'warn' ? 'warned' : v === 'off' ? 'allowed' : 'deleted'}`]));
});
cmd({ pattern: 'antibug', desc: 'Antibug on/warn/kick/block/off', category: 'settings' }, async ({ reply, isOwner, text }) => {
  if (!isOwner) return reply(detailsBox('📛 OWNER ONLY', [`📛 I only listen to my Boss - Dev Poundz 🦋`]));
  const v = (text || '').toLowerCase();
  if (!['on', 'warn', 'kick', 'block', 'off'].includes(v)) return reply(detailsBox('🐛 ANTIBUG', [`📊 Current: ${settings.get('antibug') || 'off'}`, `⌨️ Usage: .antibug on / warn / kick / block / off`]));
  settings.set('antibug', v === 'on' ? 'warn' : v);
  return reply(detailsBox('🐛 ANTIBUG CHANGED', [`✅ Mode: ${v.toUpperCase()}`, `🛡️ Bug / crash messages will be blocked`]));
});
cmd({ pattern: 'antiforeign', desc: 'Antiforeign on/kick/off', category: 'settings' }, async ({ reply, isOwner, text }) => {
  if (!isOwner) return reply(detailsBox('📛 OWNER ONLY', [`📛 I only listen to my Boss - Dev Poundz 🦋`]));
  const v = (text || '').toLowerCase();
  if (!['on', 'kick', 'off'].includes(v)) return reply(detailsBox('🌍 ANTIFOREIGN', [`📊 Current: ${settings.get('antiforeign') || 'off'}`, `⌨️ Usage: .antiforeign on / kick / off`, `✅ Allowed: 263, 27, 260, 267, 258, 254, 255, 256, 234, 91, 1, 44`]));
  settings.set('antiforeign', v === 'on' ? 'warn' : v);
  return reply(detailsBox('🌍 ANTIFOREIGN CHANGED', [`✅ Mode: ${v.toUpperCase()}`, `🌍 Foreign numbers will be ${v === 'kick' ? 'removed' : v === 'off' ? 'allowed' : 'warned'}`]));
});

// ---------- anti-link ----------
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner) return;
  if (!isBotAdmin) return;
  const mode = normMode(settings.get(`antilink_${from}`) || settings.get('antilink'));
  if (!mode) return;
  if (!hasLink(body)) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: detailsBox('🚫 ANTILINK - KICKED', [`🚫 User: @${num(sender)}`, `📱 Number: +${num(sender)}`, `❌ Reason: Sent a link`, `🛡️ Action: Removed from group`]), mentions: [sender] });
  } else if (mode === 'warn') {
    await conn.sendMessage(from, { text: detailsBox('⚠️ ANTILINK - WARNING', [`⚠️ User: @${num(sender)}`, `❌ Reason: Links are not allowed here`, `🛡️ Action: Warning - next = kick`]), mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: detailsBox('🚫 ANTILINK - DELETED', [`🚫 User: @${num(sender)}`, `❌ Reason: Link deleted`, `🛡️ Action: Message deleted - antilink ON`]), mentions: [sender] });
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
    await conn.sendMessage(from, { text: detailsBox('🏷️ ANTITAG - BLOCKED', [`🏷️ User: @${num(sender)}`, `📊 Tagged: ${mentioned.length} people`, `❌ Reason: Mass-tag blocked`, `🛡️ Action: Message deleted`]), mentions: [sender] });
  }
});

// ---------- anti-badword ----------
const BAD = ['fuck', 'shit', 'bitch', 'porn', 'xxx', 'dick', 'pussy', 'fuck you', 'motherfucker'];
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const mode = normMode(settings.get(`antibadword_${from}`) || settings.get('antibadword'));
  if (!mode) return;
  const low = (body || '').toLowerCase();
  if (!BAD.some(w => low.includes(w))) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: detailsBox('🤬 ANTIBADWORD - KICKED', [`🤬 User: @${num(sender)}`, `❌ Reason: Bad word`, `🛡️ Action: Removed from group`]), mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: detailsBox('🤬 ANTIBADWORD - DELETED', [`🤬 User: @${num(sender)}`, `❌ Reason: Bad word`, `🛡️ Action: Message deleted`]), mentions: [sender] });
  }
});

// ---------- anti-delete ----------
const cache = new Map();
const MAX_CACHE = 500;
onMessage(async ({ conn, mek, message, from, sender, isGroup }) => {
  const modeRaw = settings.get('antidelete');
  const mode = modeRaw === true || modeRaw === 'on' ? 'both' : modeRaw;
  // ✅ FIXED - Check protocolMessage in ORIGINAL mek.message, not unwrapped ctx.message
  const proto = mek?.message?.protocolMessage || mek?.message?.ephemeralMessage?.message?.protocolMessage;
  if (proto && proto.type === 0) {
    if (!mode || mode === 'off' || mode === false) return;
    const old = cache.get(proto.key?.id);
    if (!old) return;
    cache.delete(proto.key.id);
    const targets = [];
    const ownerDM = `${num(conn.user.id)}@s.whatsapp.net`;
    if (mode === 'dm' || mode === 'both') targets.push(ownerDM);
    if (mode === 'chat' || mode === 'both') { if (from !== ownerDM) targets.push(from); }
    if (!targets.length) targets.push(from);
    const header = detailsBox('🛡 DELETED MESSAGE RECOVERED', [`👤 Sender: @${num(old.sender)}`, `📱 Number: +${num(old.sender)}`, `💬 Chat: ${isGroup ? 'Group' : 'Private chat'}`, `🛡️ Mode: ${mode}`]) + `\n\n`;
    const m = old.message;
    const mentions = [old.sender];
    try {
      const text = m.conversation || m.extendedTextMessage?.text;
      if (text) { for (const target of targets) { await conn.sendMessage(target, { text: header + text, mentions }).catch(() => {}); } return; }
      const kind = ['imageMessage', 'videoMessage', 'audioMessage', 'stickerMessage', 'documentMessage'].find((k) => m[k]);
      if (!kind) return;
      // ✅ FIXED - downloadMediaMessage needs full mek-like object
      const buffer = await downloadMediaMessage({ key: old.key, message: m }, 'buffer', {}).catch(() => null);
      if (!buffer) return;
      const field = kind.replace('Message', '');
      for (const target of targets) {
        const payload = { [field]: buffer, mentions };
        if (['image', 'video', 'document'].includes(field)) payload.caption = header + (m[kind].caption || '');
        if (field === 'document') { payload.mimetype = m[kind].mimetype; payload.fileName = m[kind].fileName; }
        if (field === 'audio') payload.mimetype = m[kind].mimetype || 'audio/mp4';
        await conn.sendMessage(target, payload).catch(() => {});
        if (field === 'audio' || field === 'sticker') await conn.sendMessage(target, { text: header, mentions }).catch(() => {});
      }
    } catch (e) { console.error(`[${config.BOT_NAME}] antidelete recovery failed:`, e.message); }
    return;
  }
  if (mek.key.fromMe) return;
  const b = message?.conversation || message?.extendedTextMessage?.text || '';
  if (b.includes('Powered by') && b.includes('POUNDZ-MD')) return;
  // ✅ FIXED - Store ORIGINAL message (mek.message) not unwrapped, so media can be downloaded later
  cache.set(mek.key.id, { key: mek.key, message: mek.message, from, sender });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
});

// ---------- antibug ----------
const bugCache = new Map();
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender, message }) => {
  const mode = normMode(settings.get('antibug')) || settings.get('antibug');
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
      await conn.sendMessage(from, { text: detailsBox('🚫 ANTIBUG - KICKED', [`🚫 User: @${num(sender)}`, `❌ Reason: Bug / crash message`, `📊 Count: ${count}`, `🛡️ Action: Removed`]), mentions: [sender] });
    } else if (mode === 'warn') {
      await conn.sendMessage(from, { text: detailsBox('⚠️ ANTIBUG - WARNING', [`⚠️ User: @${num(sender)}`, `❌ Reason: Bug message deleted`, `📊 Count: ${count}`, `🛡️ Action: Warning`]), mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: detailsBox('🛡 ANTIBUG - DELETED', [`🛡 User: @${num(sender)}`, `❌ Reason: Bug message`, `📊 Count: ${count}`, `🛡️ Action: Deleted`]), mentions: [sender] });
    }
  } else {
    await conn.sendMessage(from, { text: '🛡 Bug message blocked' }).catch(() => {});
    if (count >= 3 && mode === 'block') await conn.updateBlockStatus(sender, 'block').catch(() => {});
  }
});

// ---------- antiforeign ----------
const ALLOWED_CODES = ['263', '27', '260', '267', '258', '254', '255', '256', '234', '91', '44', '1'];
const isAllowedNumber = (number) => {
  // ✅ FIXED - Longest code first, and '1' must be exactly 11 digits (USA 1 + 10)
  for (const c of ALLOWED_CODES) {
    if (c === '1') { if (number.startsWith('1') && number.length === 11) return true; continue; }
    if (number.startsWith(c)) return true;
  }
  return false;
};
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  const mode = normMode(settings.get('antiforeign')) || settings.get('antiforeign');
  if (!mode || mode === 'off') return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const number = num(sender);
  if (isAllowedNumber(number)) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(() => {});
  if (mode === 'kick') {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
    await conn.sendMessage(from, { text: detailsBox('🌍 ANTIFOREIGN - KICKED', [`🌍 User: @${num(sender)}`, `📱 Number: +${num(sender)}`, `❌ Reason: Foreign number not allowed`, `🛡️ Action: Removed`]), mentions: [sender] });
  } else {
    await conn.sendMessage(from, { text: detailsBox('🌍 ANTIFOREIGN - WARNING', [`🌍 User: @${num(sender)}`, `📱 Number: +${num(sender)}`, `❌ Reason: Foreign numbers not allowed here`, `🛡️ Action: Warning`]), mentions: [sender] });
  }
});
onGroupUpdate(async (conn, { id, participants, action }) => {
  const mode = settings.get('antiforeign');
  if (!mode || mode === 'off') return;
  if (action !== 'add') return;
  for (const p of participants) {
    const jid = typeof p === 'string' ? p : p.id;
    const number = num(jid);
    if (isAllowedNumber(number)) continue;
    await conn.groupParticipantsUpdate(id, [jid], 'remove').catch(() => {});
    await conn.sendMessage(id, { text: detailsBox('🌍 ANTIFOREIGN - REMOVED ON JOIN', [`🌍 User: @${number}`, `📱 Number: +${number}`, `❌ Reason: Foreign number`, `🛡️ Action: Removed on join`]), mentions: [jid] }).catch(() => {});
  }
});

// ---------- antispam ----------
const spamCache = new Map();
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  const rawMode = settings.get('antispam');
  const mode = normMode(rawMode);
  // ✅ FIXED - .antispam on saves true, treat true as 'warn' (delete + warn), not off
  if (!rawMode || rawMode === 'off' || rawMode === false) return;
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
    if (isGroup && (mode === 'kick' || rawMode === 'kick') && isBotAdmin) {
      await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(() => {});
      await conn.sendMessage(from, { text: detailsBox('🚫 ANTISPAM - KICKED', [`🚫 User: @${num(sender)}`, `❌ Reason: Spamming (6+ msgs in 10s)`, `🛡️ Action: Removed`]), mentions: [sender] });
    } else {
      await conn.sendMessage(from, { text: detailsBox('⚠️ ANTISPAM - WARNING', [`⚠️ User: @${num(sender)}`, `❌ Reason: Stop spamming (6+ msgs in 10s)`, `🛡️ Action: Message deleted`]), mentions: [sender] });
    }
  }
});
console.log('[POUNDZ] plugins/group/protection.js loaded - FIXED - antilink regex + antispam boolean + antidelete cache + antiforeign 1');
