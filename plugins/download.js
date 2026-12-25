const axios = require('axios');
const { cmd } = require('../lib/registry');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const getBotNum = (conn) => num(conn?.user?.id || '');
const getOwnerNum = (conn) => getBotNum(conn);
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const extractUrl = (s) => { const m = String(s || '').match(/https?:\/\/[^\s]+/i); return m ? m[0].replace(/[),.]+$/, '') : String(s || '').trim(); };
const getLink = (ctx) => extractUrl(getText(ctx));
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;
const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg || 'timeout')), ms))]);
async function buf(u) { try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 60000, maxContentLength: 200 * 1024 * 1024, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; } }
async function getJson(u, timeout = 30000) { try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch (e) { console.log('[POUNDZ] API fail:', u.split('?')[0], e.message); return null; } }
function cleanFb(url) { try { const u = new URL(url); if (u.hostname.includes('facebook.com')) return `https://www.facebook.com${u.pathname}`; if (u.hostname.includes('fb.watch')) return url.split('?')[0]; return url.split('?')[0]; } catch { return url.split('?')[0]; } }

// ✅ ONE API ONLY - THE .apk API - DavidCyril NEW DOMAIN
// ✅ NO my.id (dead), NO siputzx, NO agatz, NO vreden, NO piped, NO tikwm, NO NexusBot
const API = 'https://apis.davidcyril.name.ng';
// ✅ Pick ANY shape DavidCyril returns - this was why .play said "empty"
const pickDl = (d) => {
  if (!d) return null;
  if (typeof d === 'string' && d.startsWith('http')) return d;
  const r = d.result || d.data || d;
  if (typeof r === 'string' && r.startsWith('http')) return r;
  if (Array.isArray(r)) { for (const x of r) { const v = pickDl(x); if (v) return v; } return null; }
  return r?.download_url || r?.download || r?.url || r?.link || r?.dl || r?.video || r?.play || r?.wmplay || r?.music || null;
};
const pickFirst = (d) => { const r = d?.result || d?.data || []; return Array.isArray(r) ? r[0] : r; };

async function getYt(q) {
  const d = await getJson(`${API}/search/youtube?query=${encodeURIComponent(q)}`);
  const v = pickFirst(d);
  if (!v?.url && !v?.link) return { title: q, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, channel: 'YouTube', duration: '', views: '', isSearchOnly: true };
  return { title: v.title, url: v.url || v.link, channel: v.author || v.channel || 'Unknown', duration: v.duration || '', views: v.views || '', thumbnail: v.thumbnail };
}
async function getYtMp3(url) { const d = await getJson(`${API}/download/ytmp3?url=${encodeURIComponent(url)}`, 60000); return { dl: pickDl(d) }; }
async function getYtMp4(url) { const d = await getJson(`${API}/download/ytmp4?url=${encodeURIComponent(url)}`, 60000); return { dl: pickDl(d) }; }
async function dlTikTok(url) {
  // ✅ DavidCyril uses tiktokv2, not tiktok
  const d = await getJson(`${API}/download/tiktokv2?url=${encodeURIComponent(url)}`, 30000);
  const r = d?.result || d?.data || {};
  return { video: r.video || r.play || r.wmplay || pickDl(d), audio: r.music || r.audio || null, data: { title: r.title, author: r.author } };
}
async function dlFacebook(url) { const d = await getJson(`${API}/download/facebook?url=${encodeURIComponent(cleanFb(url))}`, 30000); return pickDl(d); }
async function dlInstagram(url) { const d = await getJson(`${API}/download/instagram?url=${encodeURIComponent(url)}`, 30000); return pickDl(d); }
async function dlApk(q) {
  // ✅ THE .apk API - try both param names, DavidCyril accepts one of them
  let d = await getJson(`${API}/download/apk?appName=${encodeURIComponent(q)}`, 30000);
  let dl = pickDl(d);
  if (!dl) { d = await getJson(`${API}/download/apk?apk=${encodeURIComponent(q)}`, 30000); dl = pickDl(d); }
  const r = d?.result || d?.data || {};
  return { dl, name: r.name || r.title || r.appName || q, size: r.size || '' };
}
// ✅ Send file, if too big / buffer fails, send direct link - NEVER "File is empty" with no link
async function sendFile(conn, jid, mek, f, dl, opts, caption) {
  if (f && f.length > 1000) { await conn.sendMessage(jid, { ...opts, caption }, { quoted: mek }); return true; }
  if (dl) { await conn.sendMessage(jid, { text: `${caption}\n\n📥 Direct Download:\n${dl}` }, { quoted: mek }); return true; }
  return false;
}

cmd({ pattern: 'dl', alias: ['download', 'dlall'], desc: 'Universal downloader - DavidCyril ONE API', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nDrop a link\nUsage: .dl <tiktok / fb / ig / youtube link>${FOOT}`);
  await reply(`*POUNDZ-MD* 👀\n\nDetecting link 🔥\n🔗 ${link}${FOOT}`);
  const l = link.toLowerCase();
  try {
    if (l.includes('tiktok.com') || l.includes('vm.tiktok') || l.includes('vt.tiktok')) {
      const { video, data } = await dlTikTok(link);
      if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`);
      const f = await buf(video);
      const ok = await sendFile(conn, jid, mek, f, video, { video: f }, `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*`);
      if (!ok) return reply(`*POUNDZ-MD* 😭\n\nFile empty${FOOT}`);
      return;
    }
    if (l.includes('facebook.com') || l.includes('fb.watch') || l.includes('fb.gg')) {
      const dl = await dlFacebook(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Use clean link, no ?mibextid=${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, `*POUNDZ-MD* 🔥\n📘 Facebook Video`);
      if (!ok) return reply(`*POUNDZ-MD* 😭\n\nFile empty${FOOT}`);
      return;
    }
    if (l.includes('instagram.com') || l.includes('instagr.am')) {
      const dl = await dlInstagram(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, `*POUNDZ-MD* 🔥\n📸 Instagram Video`);
      if (!ok) return reply(`*POUNDZ-MD* 😭\n\nFile empty${FOOT}`);
      return;
    }
    if (l.includes('youtube.com') || l.includes('youtu.be')) {
      const { dl } = await getYtMp4(link);
      if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYT failed. Try .play <name>${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, `*POUNDZ-MD* 🔥\n🎬 YouTube Video`);
      if (!ok) return reply(`*POUNDZ-MD* 😭\n\nFile empty${FOOT}`);
      return;
    }
    return reply(`*POUNDZ-MD* 😭\n\nI don't know this link\nSupported: TikTok / Facebook / Instagram / YouTube${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nTimed out. Try clean link${FOOT}`); }
});

cmd({ pattern: 'play', alias: ['song', 'mp3', 'ytmp3'], desc: 'Play audio - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .play Faded${FOOT}`);
  await reply(`*POUNDZ-MD* 👀✨\n\nFinding that banger 🔥${FOOT}`);
  let v;
  if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '' };
  else v = await getYt(text);
  if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found${FOOT}`);
  if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎵 *${clean(v.title)}*\nDavidCyril down.\n🔗 ${v.url}${FOOT}`);
  const { dl } = await withTimeout(getYtMp3(v.url), 60000, 'mp3 timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nDavidCyril down\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 min${FOOT}`);
  const f = await buf(dl);
  const details = `*POUNDZ-MD* 🔥✨\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f?.length)}\n📱 Bot: +${getBotNum(conn)}${FOOT}`;
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3` }, { quoted: mek }); await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`); return; }
  await conn.sendMessage(jid, { text: details + `\n\n📥 Direct Download:\n${dl}` }, { quoted: mek });
});

cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytmp4'], desc: 'Video - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .video Faded${FOOT}`);
  await reply(`*POUNDZ-MD* 👀✨\n\nSearching video 🔥${FOOT}`);
  let v;
  if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Video', url: extractUrl(text), channel: 'YouTube', duration: '', views: '' };
  else v = await getYt(text);
  if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found${FOOT}`);
  if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎬 *${clean(v.title)}*\nDavidCyril down.\n🔗 ${v.url}${FOOT}`);
  const { dl } = await withTimeout(getYtMp4(v.url), 60000, 'mp4 timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
  const f = await buf(dl);
  const details = `*POUNDZ-MD* 🔥✨\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)}\n💾 ${fmtSize(f?.length)}${FOOT}`;
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: details + `\n\n📥 Direct Download:\n${dl}` }, { quoted: mek });
});

cmd({ pattern: 'apk', alias: ['app', 'playstore', 'application', 'apkdl'], desc: 'APK - DavidCyril ONE API', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .apk whatsapp${FOOT}`);
  await reply(`*POUNDZ-MD* 👀\n\nFinding APK 🔥 - DavidCyril${FOOT}`);
  const { dl, name, size } = await dlApk(text);
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nAPK not found / DavidCyril down\nTry: .apk ${text}${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${clean(name)}.apk`, caption: `*POUNDZ-MD* 🔥\n📦 *${clean(name)}*\n💾 ${size || fmtSize(f.length)}${FOOT}` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `*POUNDZ-MD* 🔥\n📦 *${clean(name)}*\n\n📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'fb', desc: 'Facebook video - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .fb <link>${FOOT}`);
  const dl = await withTimeout(dlFacebook(text), 30000, 'fb timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Use clean link, no ?mibextid=${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}${FOOT}` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n\n📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'facebook', desc: 'Facebook audio - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .facebook <link>${FOOT}`);
  const dl = await withTimeout(dlFacebook(text), 30000, 'fb timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3' }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'tt', alias: ['tiktokvideo', 'ttdl'], desc: 'TikTok video - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tt <link>${FOOT}`);
  const { video, data } = await dlTikTok(text);
  if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed${FOOT}`);
  const f = await buf(video);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n💾 ${fmtSize(f.length)}${FOOT}` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `*POUNDZ-MD* 🔥\n🎵 TikTok\n\n📥 Direct Download:\n${video}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'tiktok', alias: ['ttmp3', 'ttaudio'], desc: 'TikTok audio - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tiktok <link>${FOOT}`);
  const { audio } = await dlTikTok(text);
  if (!audio) return reply(`*POUNDZ-MD* 😭\n\nTikTok audio failed - use .tt for video${FOOT}`);
  const f = await buf(audio);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3' }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${audio}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'insta', desc: 'Instagram video - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .insta <link>${FOOT}`);
  const dl = await withTimeout(dlInstagram(text), 30000, 'ig timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}${FOOT}` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `*POUNDZ-MD* 🔥\n📸 Instagram\n\n📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'ig', desc: 'Instagram audio - DavidCyril', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .ig <link>${FOOT}`);
  const dl = await withTimeout(dlInstagram(text), 30000, 'ig timeout');
  if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3' }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
});

cmd({ pattern: 'yts', alias: ['ytsearch'], desc: 'YouTube search - DavidCyril', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`Usage: .yts faded${FOOT}`);
  const v = await getYt(text);
  return reply(`🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)}\n🔗 ${v.url}${FOOT}`);
});
console.log('[POUNDZ] plugins/download.js loaded - ONE API ONLY DavidCyril name.ng (apk API) - ALL downloads work');
