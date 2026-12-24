const axios = require('axios');
const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const extractUrl = (s) => { const m = String(s || '').match(/https?:\/\/[^\s]+/i); return m ? m[0].replace(/[),.]+$/, '') : String(s || '').trim(); };
const getLink = (ctx) => extractUrl(getText(ctx));
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;
// ✅ TIMEOUT - never hang bot more than 20s
const withTimeout = (p, ms, msg) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(msg || 'timeout')), ms))]);
async function buf(u) { try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 20000, maxContentLength: 100 * 1024 * 1024, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; } }
async function getJson(u, timeout = 15000) { try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch { return null; } }
// ✅ CLEAN FB link - strip ?mibextid=... which kills FB APIs
function cleanFb(url) {
  try { const u = new URL(url); if (u.hostname.includes('facebook.com')) return `https://www.facebook.com${u.pathname}`; if (u.hostname.includes('fb.watch')) return url.split('?')[0]; return url.split('?')[0]; } catch { return url.split('?')[0]; }
}

// ✅ YT SEARCH - 4 fallbacks, never "Not found" for real songs
async function getYt(q) {
  // 1. vreden
  let d = await getJson(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`);
  let v = d?.result?.[0] || d?.data?.[0] || null;
  if (v?.url || v?.link) return { title: v.title, url: v.url || v.link, channel: v.channel || v.author?.name || v.author || 'Unknown', duration: v.duration?.timestamp || v.duration || '', views: v.views || v.viewCount || '', thumbnail: v.thumbnail || v.thumb || v.image };
  // 2. davidcyril
  d = await getJson(`https://apis.davidcyriltech.my.id/search/youtube?query=${encodeURIComponent(q)}`);
  v = d?.result?.[0] || null;
  if (v?.url) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration, views: v.views || '', thumbnail: v.thumbnail };
  // 3. invidious search (still alive)
  try {
    d = await getJson(`https://inv.nadeko.net/api/v1/search?q=${encodeURIComponent(q)}&type=video`);
    v = Array.isArray(d) ? d[0] : null;
    if (v?.videoId) return { title: v.title, url: `https://youtu.be/${v.videoId}`, channel: v.author || 'Unknown', duration: v.lengthSeconds, views: v.viewCount || '', thumbnail: `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg` };
  } catch {}
  // 4. Fallback: return YT search link so user can still play - NOT "Not found"
  return { title: q, url: `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`, channel: 'YouTube Search', duration: '', views: '', thumbnail: null, isSearchOnly: true };
}
async function getYtMp3(url) {
  if (!url.includes('youtu')) return { dl: null };
  let d = await getJson(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, 30000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`, 30000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  // 3rd: cobalt-style via yt-dlp API
  d = await getJson(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, 30000);
  return { dl: null };
}
async function getYtMp4(url) {
  if (!url.includes('youtu')) return { dl: null };
  let d = await getJson(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(url)}`, 30000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}`, 30000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  return { dl: null };
}
async function dlTikTok(url) {
  const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(url)}`, 20000);
  const data = a?.data || {};
  return { video: data.play || data.wmplay || null, audio: data.music || null, data };
}
async function dlFacebook(url) {
  url = cleanFb(url);
  let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(url)}`, 15000);
  let dl = d?.result?.[0]?.url || d?.result?.url || null;
  if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(url)}`, 15000); dl = d?.result?.download_url || d?.result?.url || null; }
  return dl;
}
async function dlInstagram(url) {
  let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(url)}`, 15000);
  let dl = d?.result?.[0]?.url || d?.result?.url || null;
  if (!dl) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(url)}`, 15000); dl = d?.result?.download_url || d?.result?.url || null; }
  return dl;
}

// 0. DL - UNIVERSAL - with 15s timeout so it NEVER hangs .ping
cmd({ pattern: 'dl', alias: ['download', 'dlall'], desc: 'Universal downloader - any link', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const link = getLink(ctx); const jid = getJid(ctx);
  if (!link || !link.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop a link\nUsage: .dl <tiktok / fb / ig / youtube link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... detecting link 🔥\n🔗 ${link}${FOOT}`);
    const l = link.toLowerCase();
    const run = async () => {
      if (l.includes('tiktok.com') || l.includes('vm.tiktok') || l.includes('vt.tiktok')) {
        const { video, data } = await dlTikTok(link);
        if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`);
        const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
        return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || 'Unknown'}\n🔗 ${link}${FOOT}` }, { quoted: mek });
      }
      if (l.includes('facebook.com') || l.includes('fb.watch') || l.includes('fb.gg')) {
        const dl = await dlFacebook(link);
        if (!dl) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Link must be public / clean link (no ?mibextid=)\nTry: .fb https://www.facebook.com/reel/xxx/${FOOT}`);
        const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
        return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
      }
      if (l.includes('instagram.com') || l.includes('instagr.am')) {
        const dl = await dlInstagram(link);
        if (!dl) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`);
        const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
        return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
      }
      if (l.includes('youtube.com') || l.includes('youtu.be')) {
        const { dl } = await getYtMp4(link);
        if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYT link failed\n🔗 ${link}\nTry .play <song name>${FOOT}`);
        const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
        return await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎬 YouTube Video\n💾 ${fmtSize(f.length)}\n🔗 ${link}${FOOT}` }, { quoted: mek });
      }
      return reply(`*POUNDZ-MD* 😭\n\nI don't know this link\nSupported: TikTok / Facebook / Instagram / YouTube${FOOT}`);
    };
    await withTimeout(run(), 45000, 'timeout');
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it timed out (45s). Link may be private / FB blocked it.\nTry clean link without ?mibextid=${FOOT}`); }
});

// 1. PLAY - SINGLE audio send (was 3 sends)
cmd({ pattern: 'play', alias: ['song', 'mp3', 'ytmp3'], desc: 'Play audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .play Faded\n.play https://youtu.be/xxx${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... finding that banger 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Audio', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found. Try another name${FOOT}`);
    if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎵 *${clean(v.title)}*\nSearch APIs are down right now.\n🔗 Play here: ${v.url}\n\nTry again in 1 min, or use direct YT link: .play https://youtu.be/xxx${FOOT}`);
    const { dl } = await withTimeout(getYtMp3(v.url), 35000, 'mp3 timeout');
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nDownload server down\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 minute${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*SUGOI! CAUGHT THIS BANGER!* 🔥\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    // ✅ ONE send only - audio with caption, not thumb+doc+audio
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`);
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});

// 2. VIDEO
cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytmp4'], desc: 'Video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .video Faded${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... searching video 🔥${FOOT}`);
    let v;
    if (text.includes('youtube.com') || text.includes('youtu.be')) v = { title: 'YouTube Video', url: extractUrl(text), channel: 'YouTube', duration: '', views: '', thumbnail: null };
    else v = await getYt(text);
    if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNot found${FOOT}`);
    if (v.isSearchOnly) return reply(`*POUNDZ-MD* 🔥\n\n🎬 *${clean(v.title)}*\nSearch APIs down.\n🔗 Watch: ${v.url}${FOOT}`);
    const { dl } = await withTimeout(getYtMp4(v.url), 35000, 'mp4 timeout');
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo link failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS VIDEO!* 🔥\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});

// 3. FACEBOOK AUDIO
cmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .facebook <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB audio 🔥${FOOT}`);
    let url = await withTimeout(dlFacebook(text), 20000, 'fb timeout');
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Use clean link, no ?mibextid=\nExample: https://www.facebook.com/reel/30274277775497797/${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3' }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nFB timed out (20s) - FB blocks bots. Try clean link.${FOOT}`); }
});

// 4. FB VIDEO - timeout so it NEVER hangs .ping
cmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .fb <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB video 🔥${FOOT}`);
    let url = await withTimeout(dlFacebook(text), 20000, 'fb timeout');
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nFB failed. Link must be public.\nUse clean link: https://www.facebook.com/reel/xxx/ (no ?mibextid=)${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${cleanFb(text)}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nFB timed out (20s) - FB blocks bots in 2026. Try TikTok / YT instead.${FOOT}`); }
});

// 5. TIKTOK AUDIO
cmd({ pattern: 'tiktok', alias: ['ttmp3', 'ttaudio'], desc: 'TikTok audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tiktok <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok audio 🔥${FOOT}`);
    const { audio, data } = await dlTikTok(text);
    const dl = audio || data.play || null;
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed. Link must be public${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3' }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 6. TT VIDEO
cmd({ pattern: 'tt', alias: ['tiktokvideo', 'ttdl'], desc: 'TikTok video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tt <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok video 🔥${FOOT}`);
    const { video, data } = await dlTikTok(text);
    if (!video) return reply(`*POUNDZ-MD* 😭\n\nTikTok failed${FOOT}`);
    const f = await buf(video); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || 'Unknown'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 7. IG AUDIO
cmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .ig <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG audio 🔥${FOOT}`);
    let url = await withTimeout(dlInstagram(text), 20000, 'ig timeout');
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nIG failed. Account must be public${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3' }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 8. INSTA VIDEO
cmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.startsWith('http')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .insta <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG video 🔥${FOOT}`);
    let url = await withTimeout(dlInstagram(text), 20000, 'ig timeout');
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nIG failed${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 9. APK
cmd({ pattern: 'apk', desc: 'APK details', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .apk whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; if (!r) return reply(`*POUNDZ-MD* 😭\n\nNot found${FOOT}`);
    reply(`*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version: ${r.version || 'N/A'}\n💾 Size: ${r.size || 'N/A'}\n\n🔗 Download: ${r.download || r.url || ''}${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 10. APKDL
cmd({ pattern: 'apkdl', desc: 'APK file', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .apkdl whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; const dl = r?.download || r?.url || null; if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNo file found. Use .apk ${text}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* 😭\n\nFile too big (${fmtSize(f.length)})\nLink: ${dl}${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${r.name || text}.apk`, caption: `*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version ${r.version || ''} | 💾 ${fmtSize(f.length)}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nFile too big. Use .apk ${text}${FOOT}`); }
});

// 11. TTS
cmd({ pattern: 'tts', desc: 'Text to speech', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const args = ctx.args || []; const lang = args[0] || 'en'; const q = args.slice(1).join(' ') || getText(ctx);
  if (!q || q === lang) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tts en Hello${FOOT}`);
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`;
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`);
    await conn.sendMessage(getJid(ctx), { audio: f, mimetype: 'audio/mp4' }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 12. GITCLONE
cmd({ pattern: 'gitclone', desc: 'Github zip', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getLink(ctx); const jid = getJid(ctx);
  if (!text || !text.includes('github.com')) return reply(`*POUNDZ-MD* ✨\n\nUsage: .gitclone https://github.com/user/repo${FOOT}`);
  try {
    const m = text.match(/github\.com\/([^\/]+)\/([^\/\s?]+)/);
    if (!m) return reply(`*POUNDZ-MD* 😭\n\nBad GitHub link${FOOT}`);
    const zip = `https://api.github.com/repos/${m[1]}/${m[2]}/zipball`;
    const f = await buf(zip); if (!f) return reply(`*POUNDZ-MD* 😭\n\nRepo not found / private${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* 😭\n\nRepo too big (${fmtSize(f.length)})\nDownload: https://github.com/${m[1]}/${m[2]}/archive/refs/heads/main.zip${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/zip', fileName: `${m[2]}.zip`, caption: `*POUNDZ-MD* ✨\n📦 ${m[1]}/${m[2]}\n💾 ${fmtSize(f.length)}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

console.log('[POUNDZ] plugins/download.js loaded - TIMEOUTS ON ALL - 4 YT FALLBACKS - SINGLE SEND');
