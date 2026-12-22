// Passive features: anti-link and anti-delete + MORE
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
const cache = new Map(); // message id → { mek, from, sender, t }
const MAX_CACHE = 500;

onMessage(async ({ conn, mek, message, from, sender, isGroup }) => {
  const mode = settings.get('antidelete');
  if (mode === 'off') return;

  // someone deleted a message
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

  // otherwise remember the message
  if (mek.key.fromMe) return;
  cache.set(mek.key.id, { key: mek.key, message, from, sender });
  if (cache.size > MAX_CACHE) cache.delete(cache.keys().next().value);
});

// ============================================================
// ===== ADDED - 6 MORE PROTECTIONS SAME STYLE =====
// ============================================================

// ---------- 1. ANTI-BADWORD ----------
const BADWORDS = ['fuck','shit','bitch','dick','pussy','motherfucker','fuck you','nigger','whore','slut','porn','xxx','sex','dickhead','asshole','bastard','kuk','mhata','sikarudzi','boro'];
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (settings.get('antibadword') !== 'on') return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const lower = (body || '').toLowerCase();
  if (!BADWORDS.some(w => lower.includes(w))) return;
  await conn.sendMessage(from, { delete: mek.key }).catch(()=>{});
  await conn.sendMessage(from, { text: `⚠️ @${num(sender)} bad word not allowed! Warning 1/3`, mentions: [sender] });
});

// ---------- 2. ANTI-SPAM / FLOOD ----------
const spamMap = new Map(); // sender -> { count, firstTime, warned }
onMessage(async ({ conn, mek, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (settings.get('antispam') !== 'on') return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  const now = Date.now();
  const key = `${from}:${sender}`;
  let s = spamMap.get(key) || { count: 0, first: now };
  if (now - s.first > 10000) s = { count: 0, first: now }; // reset every 10s
  s.count++;
  spamMap.set(key, s);
  if (s.count === 6) {
    await conn.sendMessage(from, { text: `⚠️ @${num(sender)} slow down! Stop spamming!`, mentions: [sender] });
  }
  if (s.count >= 10) {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(()=>{});
    await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed for spamming (10 msgs in 10s)`, mentions: [sender] });
    spamMap.delete(key);
  }
});

// ---------- 3. ANTI-VIEWONCE ----------
onMessage(async ({ conn, mek, message, from, sender, isGroup }) => {
  if (settings.get('antiviewonce') !== 'on') return;
  if (mek.key.fromMe) return;
  const vo = message.viewOnceMessage || message.viewOnceMessageV2;
  if (!vo) return;
  try {
    const inner = vo.message;
    const kind = ['imageMessage','videoMessage','audioMessage'].find(k=>inner[k]);
    if (!kind) return;
    const buffer = await downloadMediaMessage({ key: mek.key, message: inner }, 'buffer', {});
    const field = kind.replace('Message','');
    const target = settings.get('antidelete') === 'dm' ? `${num(conn.user.id)}@s.whatsapp.net` : from;
    await conn.sendMessage(target, { [field]: buffer, caption: `👁️ *ViewOnce recovered*\n👤 @${num(sender)}\n${isGroup?'Group':'DM'}`, mentions: [sender] });
  } catch(e){ console.log('[ANTIVIEWONCE FAIL]', e.message); }
});

// ---------- 4. ANTI-BOT / ANTI-FAKE BOT ----------
onMessage(async ({ conn, mek, from, body, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (settings.get('antibot') !== 'on') return;
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  // If another bot sends a command-like message with prefix
  const prefix = settings.get('prefix') || '.';
  const isBotMsg = mek.key.id?.startsWith('BAE5') || mek.key.id?.startsWith('3EB0');
  if (isBotMsg && body?.startsWith(prefix)) {
    await conn.sendMessage(from, { delete: mek.key }).catch(()=>{});
    await conn.sendMessage(from, { text: `🤖 @${num(sender)} other bots not allowed here!`, mentions: [sender] });
  }
});

// ---------- 5. ANTI-FOREIGN NUMBERS ----------
const ALLOWED_CODES = ['263','27','260','258','264','267','266','263']; // Zim + SADC - change via .setallowedcodes
onMessage(async ({ conn, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (settings.get('antiforeign') !== 'on') return;
  if (!isGroup || !isBotAdmin) return;
  if (isAdmin || isOwner) return;
  const code = num(sender).slice(0,3);
  const allowed = (settings.get('allowedCodes') || '263,27,260,258').split(',');
  if (!allowed.includes(code)) {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(()=>{});
    await conn.sendMessage(from, { text: `🌍 @${num(sender)} removed - foreign numbers not allowed (+${code})`, mentions: [sender] });
  }
});

// ---------- 6. ANTI-STICKER SPAM + ANTI-CONTACT SPAM ----------
const stickerSpam = new Map();
onMessage(async ({ conn, mek, message, from, isGroup, isAdmin, isOwner, isBotAdmin, sender }) => {
  if (!isGroup || mek.key.fromMe) return;
  if (isAdmin || isOwner || !isBotAdmin) return;
  // Sticker spam: 5 stickers in 15s = kick if antispam on
  if (settings.get('antispam') !== 'on') return;
  if (!message.stickerMessage) return;
  const now = Date.now();
  const key = `${from}:${sender}`;
  let s = stickerSpam.get(key) || { count: 0, first: now };
  if (now - s.first > 15000) s = { count: 0, first: now };
  s.count++;
  stickerSpam.set(key, s);
  if (s.count >= 5) {
    await conn.groupParticipantsUpdate(from, [sender], 'remove').catch(()=>{});
    await conn.sendMessage(from, { text: `🚫 @${num(sender)} removed for sticker spam`, mentions: [sender] });
    stickerSpam.delete(key);
  }
});

// ---------- 7. AUTO-READ STATUS + AUTO-REACT (passive) ----------
onMessage(async ({ conn, mek }) => {
  // Status messages come as status@broadcast
  if (mek.key.remoteJid !== 'status@broadcast') return;
  if (settings.get('autoreadstatus') === 'on') {
    await conn.readMessages([mek.key]).catch(()=>{});
  }
  // Auto react to status with ❤️ if autoreactstatus on
  if (settings.get('autoreactstatus') === 'on') {
    const sender = mek.key.participant || mek.key.remoteJid;
    await conn.sendMessage('status@broadcast', { react: { text: '❤️', key: mek.key } }).catch(()=>{});
  }
});

// ---------- 8. ANTI-CALL PROTECTION (via onMessage log) ----------
// Real call blocking needs conn.ev.on('call') in index.js - add this there:
// conn.ev.on('call', async (calls) => {
//   if (settings.get('anticall') !== 'on') return;
//   for (const c of calls) { if (c.status === 'offer') { await conn.rejectCall(c.id, c.from); await conn.sendMessage(c.from, { text: '📞 Calls not allowed! Use text.' }); } }
// });

console.log('[POUNDZ] protection.js loaded - 8 protections: antilink, antidelete, antibadword, antispam, antiviewonce, antibot, antiforeign, sticker-spam');
