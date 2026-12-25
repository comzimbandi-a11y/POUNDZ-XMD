// lib/utils.js - FINAL - STRONG - Handles VV / Poll / LID / Channel
const { getContentType } = require('@whiskeysockets/baileys');

const num = (jid) => {
  if (!jid) return '';
  // ✅ FIX - Handles LID: 26377...:12@lid -> 26377...
  return String(jid).split('@')[0].split(':')[0].replace(/\D/g, '');
};

/** Strip wrappers (ephemeral, view-once, document-with-caption) to get the real message. */
function unwrap(message) {
  let m = message;
  for (let i = 0; i < 6 && m; i++) {
    const inner =
      m.ephemeralMessage?.message ||
      m.viewOnceMessage?.message ||
      m.viewOnceMessageV2?.message ||
      m.viewOnceMessageV2Extension?.message ||
      m.documentWithCaptionMessage?.message ||
      m.editMessage?.message ||
      m.viewOnceMessageV2Extension?.message?.ephemeralMessage?.message;
    if (!inner) break;
    m = inner;
  }
  return m || {};
}

function getBody(message) {
  if (!message) return '';
  const m = unwrap(message);
  return (
    m.conversation ||
    m.extendedTextMessage?.text ||
    m.imageMessage?.caption ||
    m.videoMessage?.caption ||
    m.documentMessage?.caption ||
    m.buttonsResponseMessage?.selectedButtonId ||
    m.listResponseMessage?.singleSelectReply?.selectedRowId ||
    m.pollUpdateMessage?.metadata?.pollUpdateMessage?.name ||
    m.pollCreationMessage?.name ||
    m.stickerMessage?.caption ||
    ''
  );
}

/** The message the user replied to, shaped so downloadMediaMessage can use it. */
function getQuoted(mek, message) {
  try {
    const m = unwrap(message);
    const type = getContentType(m);
    const ctx = m?.[type]?.contextInfo;
    if (!ctx?.quotedMessage) return null;
    return {
      key: {
        remoteJid: mek.key.remoteJid,
        id: ctx.stanzaId,
        participant: ctx.participant,
        fromMe: ctx.participant ? num(ctx.participant) === num(mek.key?.remoteJid) : false,
      },
      message: unwrap(ctx.quotedMessage),
      sender: ctx.participant,
    };
  } catch { return null; }
}

function runtime(seconds) {
  seconds = Math.floor(seconds || 0);
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [d && `${d}d`, h && `${h}h`, m && `${m}m`, `${s}s`].filter(Boolean).join(' ') || '0s';
}

const LINK_RE = /(https?:\/\/|www\.|chat\.whatsapp\.com\/)\S+/i;

module.exports = { num, unwrap, getBody, getQuoted, runtime, LINK_RE };
