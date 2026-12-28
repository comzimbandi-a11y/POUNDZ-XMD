// lib/utils.js - POUNDZ-MD - FINAL FIXED - unwrap all + body all + quoted all
const num = (j) => String(j || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '');

function unwrap(m) {
  if (!m || typeof m !== 'object') return {};
  if (m.ephemeralMessage) return unwrap(m.ephemeralMessage.message);
  if (m.viewOnceMessage) return unwrap(m.viewOnceMessage.message);
  if (m.viewOnceMessageV2) return unwrap(m.viewOnceMessageV2.message);
  if (m.viewOnceMessageV2Extension) return unwrap(m.viewOnceMessageV2Extension.message);
  if (m.documentWithCaptionMessage) return unwrap(m.documentWithCaptionMessage.message);
  if (m.editedMessage) return unwrap(m.editedMessage.message);
  if (m.pollCreationMessage) return m; // keep poll as-is, body handles it
  return m;
}

function getBody(m) {
  m = unwrap(m);
  if (!m) return '';
  return m.conversation
    || m.extendedTextMessage?.text
    || m.imageMessage?.caption
    || m.videoMessage?.caption
    || m.documentMessage?.caption
    || m.documentWithCaptionMessage?.message?.documentMessage?.caption
    || m.pollCreationMessage?.name
    || m.pollCreationMessageV3?.name
    || m.stickerMessage?.caption
    || m.audioMessage?.caption
    || m.contactMessage?.vcard
    || m.locationMessage?.comment
    || '';
}

function getQuoted(mek, msg) {
  // msg can be full mek.message OR unwrapped message - handle both
  const raw = msg || mek?.message || {};
  const m = unwrap(raw);
  // contextInfo lives on ANY message type - search all, don't hardcode 4
  let ctx = null;
  for (const k of Object.keys(m)) {
    const v = m[k];
    if (v && typeof v === 'object' && v.contextInfo?.quotedMessage) { ctx = v.contextInfo; break; }
  }
  // Fallback: direct extendedTextMessage style
  if (!ctx) ctx = m.extendedTextMessage?.contextInfo || null;
  if (!ctx?.quotedMessage) return null;
  return {
    message: unwrap(ctx.quotedMessage),
    rawMessage: ctx.quotedMessage,
    participant: ctx.participant,
    stanzaId: ctx.stanzaId,
    mentionedJid: ctx.mentionedJid || [],
    quoted: ctx.quotedMessage
  };
}

function getSender(mek, isGroup) {
  if (!mek) return '';
  if (mek.key?.fromMe) return mek.key?.participant || '';
  return isGroup ? (mek.key?.participant || mek.participant || '') : (mek.key?.remoteJid || '');
}

function getMentions(mek, msg) {
  const m = unwrap(msg || mek?.message || {});
  let ctx = null;
  for (const k of Object.keys(m)) {
    const v = m[k];
    if (v && typeof v === 'object' && v.contextInfo) { ctx = v.contextInfo; break; }
  }
  return ctx?.mentionedJid || [];
}

const runtime = () => {
  const s = Math.floor(process.uptime());
  const h = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h) return `${h}h ${min}m ${sec}s`;
  if (min) return `${min}m ${sec}s`;
  return `${sec}s`;
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

module.exports = { num, unwrap, getBody, getQuoted, getSender, getMentions, runtime, sleep };
console.log('[POUNDZ] lib/utils.js loaded - FINAL FIXED');
