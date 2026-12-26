// lib/utils.js - POUNDZ-MD - Utils - FINAL - FIXED - Added unwrap/getBody/getQuoted
const LINK_RE = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[^\s]+|t\.me\/[^\s]+|wa\.me\/[^\s]+)/i;

function num(jid) {
  if (!jid) return '';
  let s = String(jid);
  s = s.split(':')[0];
  s = s.split('@')[0];
  return s.replace(/[^0-9]/g, '');
}

function runtime(seconds) {
  seconds = Math.floor(Number(seconds) || 0);
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (d > 0) return `${d}d ${h}h ${m}m ${s}s`;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatBytes(b) {
  if (!b || b <= 0) return 'N/A';
  if (b > 1048576) return (b / 1048576).toFixed(1) + ' MB';
  if (b > 1024) return (b / 1024).toFixed(0) + ' KB';
  return b + ' B';
}

function formatDuration(s) {
  if (!s) return 'N/A';
  s = Number(s);
  if (isNaN(s)) return String(s);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

function cleanFileName(s, max = 60) {
  return String(s || 'file').replace(/[\\/:*?"<>|]/g, '').trim().slice(0, max) || 'file';
}

function isOwnerNum(sender, conn, settings) {
  try {
    const s = num(sender);
    if (!s) return false;
    const botNum = num(conn?.user?.id || '');
    if (s === botNum) return true;
    const extra = settings?.get ? settings.get('ownerNumber') : null;
    if (extra && s === num(extra)) return true;
    return false;
  } catch { return false; }
}

function getJid(ctx) {
  return ctx?.from || ctx?.mek?.key?.remoteJid || '';
}

function getSender(ctx) {
  return ctx?.sender || ctx?.mek?.key?.participant || ctx?.mek?.key?.remoteJid || '';
}

function extractUrl(s) {
  const m = String(s || '').match(/https?:\/\/[^\s]+/i);
  return m ? m[0].replace(/[),.]+$/, '') : '';
}

function parsePhone(s) {
  const n = String(s || '').replace(/[^0-9]/g, '');
  if (n.startsWith('0') && n.length === 10) return '263' + n.slice(1);
  return n;
}

// ✅ FIX - These 3 were MISSING - index.js needs them
function unwrap(msg) {
  if (!msg) return null;
  if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message);
  if (msg.viewOnceMessage) return msg.viewOnceMessage.message;
  if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message;
  if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message;
  if (msg.documentWithCaptionMessage) return msg.documentWithCaptionMessage.message;
  return msg;
}

function getBody(msg) {
  if (!msg) return '';
  const m = unwrap(msg);
  return m?.conversation || m?.extendedTextMessage?.text || m?.imageMessage?.caption || m?.videoMessage?.caption || m?.documentMessage?.caption || m?.stickerMessage?.caption || '';
}

function getQuoted(mek, message) {
  try {
    const ctx = message?.extendedTextMessage?.contextInfo || mek?.message?.extendedTextMessage?.contextInfo;
    if (!ctx?.quotedMessage) return null;
    return { key: { remoteJid: mek.key.remoteJid, id: ctx.stanzaId, participant: ctx.participant, fromMe: ctx.participant ? false : true }, message: unwrap(ctx.quotedMessage) };
  } catch { return null; }
}

module.exports = {
  num,
  runtime,
  LINK_RE,
  formatBytes,
  formatSize: formatBytes,
  formatDuration,
  fmtDur: formatDuration,
  fmtSize: formatBytes,
  sleep,
  cleanFileName,
  clean: cleanFileName,
  isOwnerNum,
  getJid,
  getSender,
  extractUrl,
  parsePhone,
  // ✅ FIX - Export the 3 missing ones
  unwrap,
  getBody,
  getQuoted,
};
