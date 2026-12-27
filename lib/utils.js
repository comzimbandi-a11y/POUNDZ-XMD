// lib/utils.js - POUNDZ-MD - FINAL - ALL HELPERS - FIXED
const LINK_RE = /(https?:\/\/[^\s]+|www\.[^\s]+|chat\.whatsapp\.com\/[^\s]+|t\.me\/[^\s]+|wa\.me\/[^\s]+|xvideos\.com\/[^\s]+|xnxx\.com\/[^\s]+)/i;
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
    // Also check config owner
    try { const cfg = require('../config'); if (cfg.OWNER_NUMBER && s === num(cfg.OWNER_NUMBER)) return true; } catch {}
    return false;
  } catch { return false; }
}
function getJid(ctx) { return ctx?.from || ctx?.mek?.key?.remoteJid || ''; }
function getSender(ctx) { return ctx?.sender || ctx?.mek?.key?.participant || ctx?.mek?.key?.remoteJid || ''; }
function extractUrl(s) {
  const m = String(s || '').match(/https?:\/\/[^\s]+/i);
  return m ? m[0].replace(/[),.]+$/, '') : '';
}
function extractUrls(s) {
  const m = String(s || '').match(/https?:\/\/[^\s]+/gi) || [];
  return m.map(u => u.replace(/[),.]+$/, ''));
}
function isUrl(s) { return /^https?:\/\//i.test(String(s || '').trim()); }
function parsePhone(s) {
  let n = String(s || '').replace(/[^0-9]/g, '');
  if (n.startsWith('+')) n = n.slice(1);
  if (n.startsWith('0') && n.length === 10) return '263' + n.slice(1);
  if (n.startsWith('0') && n.length === 9) return '263' + n.slice(1);
  if (n.length === 9 && n.startsWith('7')) return '263' + n;
  return n;
}
// --- XNXX / XVIDEO ---
function isXvideoUrl(s) { return /xvideos\.com/i.test(String(s || '')); }
function isXnxxUrl(s) { return /xnxx\.com/i.test(String(s || '')); }
function isAdultUrl(s) { return isXvideoUrl(s) || isXnxxUrl(s); }
function adultType(s) { if (isXvideoUrl(s)) return 'xvideo'; if (isXnxxUrl(s)) return 'xnxx'; return null; }
function extractAdultUrl(s) {
  const m = String(s || '').match(/https?:\/\/(?:www\.)?(?:xvideos\.com|xnxx\.com)\/[^\s]+/i);
  return m ? m[0].replace(/[),.]+$/, '') : '';
}
function cleanAdultQuery(s) { return String(s || '').replace(/https?:\/\/[^\s]+/gi, '').trim(); }
// --- YOUTUBE / TIKTOK / FB / IG / X ---
function isYoutubeUrl(s) { return /(youtube\.com|youtu\.be)/i.test(String(s || '')); }
function isTiktokUrl(s) { return /tiktok\.com/i.test(String(s || '')); }
function isFacebookUrl(s) { return /(facebook\.com|fb\.watch)/i.test(String(s || '')); }
function isInstagramUrl(s) { return /instagram\.com/i.test(String(s || '')); }
function isTwitterUrl(s) { return /(twitter\.com|x\.com)/i.test(String(s || '')); }
// --- MESSAGE ---
function unwrap(msg) {
  if (!msg) return null;
  if (msg.ephemeralMessage) return unwrap(msg.ephemeralMessage.message);
  if (msg.viewOnceMessage) return msg.viewOnceMessage.message;
  if (msg.viewOnceMessageV2) return msg.viewOnceMessageV2.message;
  if (msg.viewOnceMessageV2Extension) return msg.viewOnceMessageV2Extension.message;
  if (msg.documentWithCaptionMessage) return msg.documentWithCaptionMessage.message;
  if (msg.editedMessage) return unwrap(msg.editedMessage.message);
  return msg;
}
function getBody(msg) {
  if (!msg) return '';
  const m = unwrap(msg);
  return m?.conversation || m?.extendedTextMessage?.text || m?.imageMessage?.caption || m?.videoMessage?.caption || m?.documentMessage?.caption || m?.stickerMessage?.caption || m?.editedMessage?.message?.extendedTextMessage?.text || '';
}
function getQuoted(mek, message) {
  try {
    const m = unwrap(message) || unwrap(mek?.message) || {};
    let ctx = null;
    for (const k of Object.keys(m)) {
      if (m[k] && typeof m[k] === 'object' && m[k].contextInfo?.quotedMessage) { ctx = m[k].contextInfo; break; }
    }
    if (!ctx?.quotedMessage) return null;
    // FIX: don't guess fromMe - use participant presence + stanzaId
    const participant = ctx.participant || ctx.mentionedJid?.[0] || null;
    return {
      key: { remoteJid: mek.key.remoteJid, id: ctx.stanzaId, participant: participant || mek.key.remoteJid, fromMe: false },
      message: unwrap(ctx.quotedMessage),
      contextInfo: ctx
    };
  } catch { return null; }
}
function isGroupJid(jid) { return String(jid || '').endsWith('@g.us'); }
function isStatusJid(jid) { return String(jid || '') === 'status@broadcast'; }
module.exports = {
  num, runtime, LINK_RE,
  formatBytes, formatSize: formatBytes, fmtSize: formatBytes,
  formatDuration, fmtDur: formatDuration,
  sleep, cleanFileName, clean: cleanFileName,
  isOwnerNum, getJid, getSender, extractUrl, extractUrls, isUrl, parsePhone,
  unwrap, getBody, getQuoted,
  isXvideoUrl, isXnxxUrl, isAdultUrl, adultType, extractAdultUrl, cleanAdultQuery,
  isYoutubeUrl, isTiktokUrl, isFacebookUrl, isInstagramUrl, isTwitterUrl,
  isGroupJid, isStatusJid,
};
