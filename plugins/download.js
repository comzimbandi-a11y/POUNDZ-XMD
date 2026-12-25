const axios = require('axios');
const { cmd } = require('../lib/registry');
const { num } = require('../lib/utils');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const getBotNum = (conn) => num(conn?.user?.id || '');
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
const API = 'https://apis.davidcyril.name.ng';
const pickDl = (d) => {
  if (!d) return null;
  if (typeof d === 'string' && d.startsWith('http')) return d;
  const r = d.result || d.data || d;
  if (typeof r === 'string' && r.startsWith('http')) return r;
  if (Array.isArray(r)) { for (const x of r) { const v = pickDl(x); if (v) return v; } return null; }
  return r?.download_url || r?.download || r?.url || r?.link || r?.dl || r?.video || r?.play || r?.wmplay || r?.music || r?.audio || null;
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
  const d = await getJson(`${API}/download/tiktokv2?url=${encodeURIComponent(url)}`, 30000);
  const r = d?.result || d?.data || {};
  return { video: r.video || r.play || r.wmplay || r.no_watermark || pickDl(d), audio: r.music || r.audio || null, data: { title: r.title, author: r.author } };
}
async function dlFacebook(url) { const d = await getJson(`${API}/download/facebook?url=${encodeURIComponent(cleanFb(url))}`, 30000); return pickDl(d); }
async function dlInstagram(url) { const d = await getJson(`${API}/download/instagram?url=${encodeURIComponent(url)}`, 30000); return pickDl(d); }
async function dlApk(q) {
  let d = await getJson(`${API}/download/apk?appName=${encodeURIComponent(q)}`, 30000);
  let dl = pickDl(d);
  if (!dl) { d = await getJson(`${API}/download/apk?apk=${encodeURIComponent(q)}`, 30000); dl = pickDl(d); }
  const r = d?.result || d?.data || {};
  return { dl, name: r.name || r.title || r.appName || q, size: r.size || '' };
}
async function sendFile(conn, jid, mek, f, dl, opts, caption) {
  if (f && f.length > 1000) { await conn.sendMessage(jid, { ...opts, caption }, { quoted: mek }); return true; }
  if (dl) { await conn.sendMessage(jid, { text: `${caption}\n\n📥 Direct Download:\n${dl}` }, { quoted: mek }); return true; }
  return false;
}
const detailsBox = (title, lines) => `╭━━━〔 ${title} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
// ✅ FIX - safe wrapper - If 1 download crashes, bot stays online + user gets error box, not silent fail
const safeDl = (fn) => async (ctx) => { try { await fn(ctx); } catch (e) { console.log('[POUNDZ] download failed:', e.message); try { await ctx.reply(detailsBox('❌ DOWNLOAD FAILED', [`❌ Error: ${e.message}`, `⚠️ API may be down - Try .apistatus`, `🔁 Try again in 1 min`])); } catch {} } };

cmd({ pattern: 'dl', alias: ['download', 'dlall'], desc: 'Universal downloader', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nDrop a link\nUsage: .dl <tiktok / fb / ig / youtube link>${FOOT}`);
  await reply(`⏳ Detecting link...\n🔗 ${link}${FOOT}`);
  const l = link.toLowerCase();
  try {
    if (l.includes('tiktok.com') || l.includes('vm.tiktok') || l.includes('vt.tiktok')) {
      const { video, data } = await dlTikTok(link);
      if (!video) return reply(`TikTok failed. Link must be public${FOOT}`);
      const f = await buf(video);
      const ok = await sendFile(conn, jid, mek, f, video, { video: f }, detailsBox('🎥 TIKTOK DETAILS', [`🎵 Title: ${clean(data.title || 'TikTok Video')}`, `👤 Author: ${data.author || 'Unknown'}`, `💾 Size: ${fmtSize(f?.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${link}`]));
      if (!ok) return reply(`File empty${FOOT}`);
      return;
    }
    if (l.includes('facebook.com') || l.includes('fb.watch') || l.includes('fb.gg')) {
      const dl = await dlFacebook(link);
      if (!dl) return reply(`FB failed. Use clean link${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, detailsBox('📘 FACEBOOK DETAILS', [`📘 Facebook Video`, `💾 Size: ${fmtSize(f?.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${link}`]));
      if (!ok) return reply(`File empty${FOOT}`);
      return;
    }
    if (l.includes('instagram.com') || l.includes('instagr.am')) {
      const dl = await dlInstagram(link);
      if (!dl) return reply(`IG failed. Account must be public${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, detailsBox('📸 INSTAGRAM DETAILS', [`📸 Instagram Video`, `💾 Size: ${fmtSize(f?.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${link}`]));
      if (!ok) return reply(`File empty${FOOT}`);
      return;
    }
    if (l.includes('youtube.com') || l.includes('youtu.be')) {
      const { dl } = await getYtMp4(link);
      if (!dl) return reply(`YT failed. Try .play <name>${FOOT}`);
      const f = await buf(dl);
      const ok = await sendFile(conn, jid, mek, f, dl, { video: f }, detailsBox('🎬 YOUTUBE DETAILS', [`🎬 YouTube Video`, `💾 Size: ${fmtSize(f?.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${link}`]));
      if (!ok) return reply(`File empty${FOOT}`);
      return;
    }
    return reply(`I don't know this link\nSupported: TikTok / Facebook / Instagram / YouTube${FOOT}`);
  } catch { reply(`Timed out. Try clean link${FOOT}`); }
}));

cmd({ pattern: 'play', alias: ['mp3', 'ytmp3'], desc: 'Play audio doc', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`Usage: .play Faded${FOOT}`);
  await reply(`⏳ *Searching:* ${text}\n⏳ *Downloading audio doc...*${FOOT}`);
  let v;
  if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '' };
  else v = await getYt(text);
  if (!v?.url) return reply(`Not found${FOOT}`);
  if (v.isSearchOnly) return reply(detailsBox('🎵 DOWNLOAD DETAILS', [`🎵 Title: ${clean(v.title)}`, `⚠️ DavidCyril down`, `🔗 ${v.url}`]));
  const { dl } = await withTimeout(getYtMp3(v.url), 60000, 'mp3 timeout');
  if (!dl) return reply(`DavidCyril down\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 min${FOOT}`);
  const f = await buf(dl);
  const cap = detailsBox('🎵 DOWNLOAD DETAILS', [`🎵 Title: ${clean(v.title)}`, `👤 Author: ${v.channel}`, `⏱ Duration: ${fmtDur(v.duration)}`, `👁 Views: ${v.views || 'N/A'}`, `💾 Size: ${fmtSize(f?.length)}`, `🎧 Quality: HD`, `📄 Type: Audio Document (.mp3)`, `🔍 Searched: ${text}`, `🔗 Link: ${v.url}`]);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: cap }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: cap + `\n\n📥 Direct Download:\n${dl}` }, { quoted: mek });
}));

cmd({ pattern: 'song', alias: ['songaudio'], desc: 'Song audio', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`Usage: .song Faded${FOOT}`);
  await reply(`⏳ *Searching:* ${text}\n⏳ *Downloading audio...*${FOOT}`);
  let v;
  if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '' };
  else v = await getYt(text);
  if (!v?.url) return reply(`Not found${FOOT}`);
  if (v.isSearchOnly) return reply(detailsBox('🎵 DOWNLOAD DETAILS', [`🎵 Title: ${clean(v.title)}`, `⚠️ DavidCyril down`, `🔗 ${v.url}`]));
  const { dl } = await withTimeout(getYtMp3(v.url), 60000, 'mp3 timeout');
  if (!dl) return reply(`DavidCyril down\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mp4', fileName: `${clean(v.title)}.mp3` }, { quoted: mek }); await reply(detailsBox('🎵 DOWNLOAD DETAILS', [`🎵 Title: ${clean(v.title)}`, `👤 Author: ${v.channel}`, `⏱ Duration: ${fmtDur(v.duration)}`, `👁 Views: ${v.views || 'N/A'}`, `💾 Size: ${fmtSize(f?.length)}`, `🎧 Quality: HD`, `🎧 Type: Audio (.mp3)`, `🔍 Searched: ${text}`, `🔗 Link: ${v.url}`])); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytmp4'], desc: 'Video', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`Usage: .video Faded${FOOT}`);
  await reply(`⏳ *Searching:* ${text}\n⏳ *Downloading video...*${FOOT}`);
  let v;
  if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Video', url: extractUrl(text), channel: 'YouTube', duration: '', views: '' };
  else v = await getYt(text);
  if (!v?.url) return reply(`Not found${FOOT}`);
  if (v.isSearchOnly) return reply(detailsBox('🎬 DOWNLOAD DETAILS', [`🎬 Title: ${clean(v.title)}`, `⚠️ DavidCyril down`, `🔗 ${v.url}`]));
  const { dl } = await withTimeout(getYtMp4(v.url), 60000, 'mp4 timeout');
  if (!dl) return reply(`Video failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
  const f = await buf(dl);
  const cap = detailsBox('🎥 DOWNLOAD DETAILS', [`🎥 Title: ${clean(v.title)}`, `👤 Author: ${v.channel}`, `⏱ Duration: ${fmtDur(v.duration)}`, `👁 Views: ${v.views || 'N/A'}`, `💾 Size: ${fmtSize(f?.length)}`, `🎞️ Quality: HD`, `📄 Type: Video (.mp4)`, `🔍 Searched: ${text}`, `🔗 Link: ${v.url}`]);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: cap, fileName: `${clean(v.title)}.mp4` }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: cap + `\n\n📥 Direct Download:\n${dl}` }, { quoted: mek });
}));

cmd({ pattern: 'apk', alias: ['app', 'playstore', 'application', 'apkdl'], desc: 'APK', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`Usage: .apk whatsapp${FOOT}`);
  await reply(`⏳ *Searching:* ${text}\n⏳ *Downloading APK...*${FOOT}`);
  const { dl, name, size } = await dlApk(text);
  if (!dl) return reply(`APK not found / DavidCyril down\nTry: .apk ${text}${FOOT}`);
  const f = await buf(dl);
  const cap = detailsBox('📱 APK DETAILS', [`📱 App: ${clean(name)}`, `👤 Developer: Unknown`, `💾 Size: ${size || fmtSize(f?.length)}`, `📄 Type: APK (.apk)`, `🔍 Searched: ${text}`]);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${clean(name)}.apk`, caption: cap }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: cap + `\n\n📥 Direct Download:\n${dl}` }, { quoted: mek });
}));

cmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .fb <link>${FOOT}`);
  const dl = await withTimeout(dlFacebook(text), 30000, 'fb timeout');
  if (!dl) return reply(`FB failed. Use clean link${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: detailsBox('📘 FACEBOOK DETAILS', [`📘 Facebook Video`, `💾 Size: ${fmtSize(f.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${text}`]) }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `📘 Facebook Video\n\n📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .facebook <link>${FOOT}`);
  const dl = await withTimeout(dlFacebook(text), 30000, 'fb timeout');
  if (!dl) return reply(`FB failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3' }, { quoted: mek }); await reply(detailsBox('📘 FACEBOOK AUDIO DETAILS', [`📘 Facebook Audio`, `💾 Size: ${fmtSize(f.length)}`, `🎧 Type: Audio (.mp3)`, `🔗 Link: ${text}`])); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'tt', alias: ['tiktokvideo', 'ttdl'], desc: 'TikTok video', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .tt <link>${FOOT}`);
  const { video, data } = await dlTikTok(text);
  if (!video) return reply(`TikTok failed${FOOT}`);
  const f = await buf(video);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: detailsBox('🎥 TIKTOK DETAILS', [`🎵 Title: ${clean(data.title || 'TikTok Video')}`, `👤 Author: ${data.author || 'Unknown'}`, `💾 Size: ${fmtSize(f.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${text}`]) }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `🎵 TikTok\n\n📥 Direct Download:\n${video}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'tiktok', alias: ['tiktokvideo2'], desc: 'TikTok video', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .tiktok <link>${FOOT}`);
  const { video, data } = await dlTikTok(text);
  if (!video) return reply(`TikTok failed${FOOT}`);
  const f = await buf(video);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: detailsBox('🎥 TIKTOK DETAILS', [`🎵 Title: ${clean(data.title || 'TikTok Video')}`, `👤 Author: ${data.author || 'Unknown'}`, `💾 Size: ${fmtSize(f.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${text}`]) }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `🎵 TikTok\n\n📥 Direct Download:\n${video}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'tiktokaudio', alias: ['ttaudio', 'ttmp3', 'tiktokmp3'], desc: 'TikTok audio', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .tiktokaudio <link>${FOOT}`);
  const { audio, data } = await dlTikTok(text);
  if (!audio) return reply(`TikTok audio failed - use .tt for video${FOOT}`);
  const f = await buf(audio);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3' }, { quoted: mek }); await reply(detailsBox('🎵 TIKTOK AUDIO DETAILS', [`🎵 Title: ${clean(data.title || 'TikTok Audio')}`, `👤 Author: ${data.author || 'Unknown'}`, `💾 Size: ${fmtSize(f.length)}`, `🎧 Type: Audio (.mp3)`, `🔗 Link: ${text}`])); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${audio}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .insta <link>${FOOT}`);
  const dl = await withTimeout(dlInstagram(text), 30000, 'ig timeout');
  if (!dl) return reply(`IG failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { video: f, caption: detailsBox('📸 INSTAGRAM DETAILS', [`📸 Instagram Video`, `💾 Size: ${fmtSize(f.length)}`, `📄 Type: Video (.mp4)`, `🔗 Link: ${text}`]) }, { quoted: mek }); return; }
  await conn.sendMessage(jid, { text: `📸 Instagram\n\n📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, safeDl(async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`Usage: .ig <link>${FOOT}`);
  const dl = await withTimeout(dlInstagram(text), 30000, 'ig timeout');
  if (!dl) return reply(`IG failed${FOOT}`);
  const f = await buf(dl);
  if (f && f.length > 1000) { await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3' }, { quoted: mek }); await reply(detailsBox('📸 INSTAGRAM AUDIO DETAILS', [`📸 Instagram Audio`, `💾 Size: ${fmtSize(f.length)}`, `🎧 Type: Audio (.mp3)`, `🔗 Link: ${text}`])); return; }
  await conn.sendMessage(jid, { text: `📥 Direct Download:\n${dl}${FOOT}` }, { quoted: mek });
}));

cmd({ pattern: 'yts', alias: ['ytsearch'], desc: 'YouTube search', category: 'download' }, safeDl(async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`Usage: .yts faded${FOOT}`);
  const v = await getYt(text);
  return reply(detailsBox('🔍 YT SEARCH', [`🎵 Title: ${clean(v.title)}`, `👤 Author: ${v.channel}`, `⏱ Duration: ${fmtDur(v.duration)}`, `👁 Views: ${v.views || 'N/A'}`, `🔗 ${v.url}`]));
}));
console.log('[POUNDZ] plugins/download.js loaded - FINAL - DavidCyril - Play DOC / Song AUD / TT Video / TikTok Video / TikTokAudio Audio - ALL with MORE DETAILS');
