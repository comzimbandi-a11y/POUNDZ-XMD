// lib/utils.js - POUNDZ-MD - FIXED - ALL EXPORTS REAL
const num = (j) => String(j || '').split(':')[0].split('@')[0].replace(/[^0-9]/g, '');

const LINK_RE = /(https?:\/\/[^\s]+|chat\.whatsapp\.com\/[^\s]+|wa\.me\/[^\s]+|t\.me\/[^\s]+|discord\.gg\/[^\s]+|instagram\.com\/[^\s]+|tiktok\.com\/[^\s]+)/gi;

function extractUrl(text) {
  if (!text) return null;
  const m = String(text).match(/https?:\/\/[^\s]+/i);
  return m ? m[0].replace(/[)\]\}.,]+$/, '') : null;
}

function unwrap(m) {
  if (!m || typeof m !== 'object') return {};
  if (m.ephemeralMessage) return unwrap(m.ephemeralMessage.message);
  if (m.viewOnceMessage) return unwrap(m.viewOnceMessage.message);
  if (m.viewOnceMessageV2) return unwrap(m.viewOnceMessageV2.message);
  if (m.viewOnceMessageV2Extension) return unwrap(m.viewOnceMessageV2Extension.message);
  if (m.documentWithCaptionMessage) return unwrap(m.documentWithCaptionMessage.message);
  if (m.editedMessage) return unwrap(m.editedMessage.message);
  if (m.pollCreationMessage) return m;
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
  const raw = msg || mek?.message || {};
  const m = unwrap(raw);
  let ctx = null;
  for (const k of Object.keys(m)) {
    const v = m[k];
    if (v && typeof v === 'object' && v.contextInfo?.quotedMessage) { ctx = v.contextInfo; break; }
  }
  if (!ctx) ctx = m.extendedTextMessage?.contextInfo || null;
  if (!ctx?.quotedMessage) return null;
  return {
    message: unwrap(ctx.quotedMessage),
    rawMessage: ctx.quotedMessage,
    participant: ctx.participant,
    sender: ctx.participant,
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

// FIX: Accept optional seconds - works as runtime() AND runtime(process.uptime())
const runtime = (sec) => {
  const s = Math.floor(typeof sec === 'number' ? sec : process.uptime());
  const h = Math.floor(s / 3600), min = Math.floor((s % 3600) / 60), sec2 = s % 60;
  if (h) return `${h}h ${min}m ${sec2}s`;
  if (min) return `${min}m ${sec2}s`;
  return `${sec2}s`;
};

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

module.exports = { num, unwrap, getBody, getQuoted, getSender, getMentions, runtime, sleep, LINK_RE, extractUrl };
console.log('[POUNDZ] lib/utils.js loaded - FIXED - LINK_RE + extractUrl added');
