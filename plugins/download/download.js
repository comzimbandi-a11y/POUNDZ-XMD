const axios = require('axios');
const registry = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const { api } = require('../../lib/api');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
function getUrlFromCtx(ctx, needDomain) {
  let url = extractUrl(ctx.text) || extractUrl(ctx.body) || '';
  if ((!url || (needDomain && !url.includes(needDomain))) && ctx.quoted) {
    try {
      const q = ctx.quoted.message || ctx.quoted;
      const qText = q?.extendedTextMessage?.text || q?.conversation || q?.imageMessage?.caption || q?.videoMessage?.caption || JSON.stringify(q || {});
      const qUrl = extractUrl(qText) || '';
      if (qUrl && (!needDomain || qUrl.includes(needDomain))) url = qUrl;
    } catch {}
  }
  return url;
}
function isImageUrl(u) { return /\.(jpg|jpeg|png|webp)(\?|$)/i.test(String(u)); }
function isMediaUrl(u) { return typeof u === 'string' && u.startsWith('http') && !isImageUrl(u); }
async function dlBuffer(url, label = 'file') {
  if (!url) throw new Error('No URL to download');
  try { if (url.includes('%3A')) url = decodeURIComponent(url); } catch {}
  const headersList = [
    { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', 'Referer': 'https://www.tiktok.com/', 'Accept': 'video/*,audio/*,*/*' },
    { 'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', 'Referer': 'https://www.tiktok.com/', 'Accept': '*/*' },
  ];
  let lastErr = null;
  for (const headers of headersList) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 90000, maxContentLength: Infinity, maxBodyLength: Infinity, headers, maxRedirects: 5, validateStatus: s => s < 400 });
      const ctype = String(res.headers['content-type'] || '');
      if (ctype.includes('text/html') || ctype.includes('application/json')) throw new Error('CDN gave HTML page');
      const buf = Buffer.from(res.data);
      if (!buf || buf.length < 5000) throw new Error('Empty file from CDN');
      return buf;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Empty file from CDN');
}
async function trySendVideo(ctx, videoUrl, caption, label = 'Video') {
  try {
    const buf = await dlBuffer(videoUrl, label);
    try { await ctx.conn.sendMessage(ctx.from, { video: buf, caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
    catch { await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: 'poundz-video.mp4', caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
  } catch (e) { console.log(`[DOWNLOAD] ${label} buffer failed: ${e.message} - trying URL send`); }
  try { await ctx.conn.sendMessage(ctx.from, { video: { url: videoUrl }, caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
  catch (e2) { await ctx.conn.sendMessage(ctx.from, { document: { url: videoUrl }, fileName: 'poundz-video.mp4', caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
}
async function trySendAudio(ctx, audioUrl, caption, label = 'Audio') {
  try {
    const buf = await dlBuffer(audioUrl, label);
    try { await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', ptt: false }, { quoted: ctx.mek }); if (caption) await ctx.reply(caption); return true; }
    catch { await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: 'poundz-audio.mp3', caption, mimetype: 'audio/mpeg' }, { quoted: ctx.mek }); return true; }
  } catch (e) { console.log(`[DOWNLOAD] ${label} buffer failed: ${e.message} - trying URL send`); }
  try { await ctx.conn.sendMessage(ctx.from, { audio: { url: audioUrl }, mimetype: 'audio/mpeg', ptt: false }, { quoted: ctx.mek }); if (caption) await ctx.reply(caption); return true; }
  catch { await ctx.conn.sendMessage(ctx.from, { document: { url: audioUrl }, fileName: 'poundz-audio.mp3', caption, mimetype: 'audio/mpeg' }, { quoted: ctx.mek }); return true; }
}
async function adultSearch(type, query) {
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const tries = [
    `https://apis-keith.vercel.app/search/${type}?query=${encodeURIComponent(query)}`,
    `https://apis-keith.vercel.app/search/${type}?q=${encodeURIComponent(query)}`,
    `https://apis.davidcyril.name.ng/search/${type}?query=${encodeURIComponent(query)}`,
    `https://apis.davidcyril.name.ng/search/${type}?q=${encodeURIComponent(query)}`,
    `https://delirius-apiofc.vercel.app/search/${type}?query=${encodeURIComponent(query)}`,
  ];
  for (const u of tries) {
    try {
      const { data } = await axios.get(u, { timeout: 30000, headers: { 'User-Agent': UA } });
      const list = data?.result || data?.data || data?.results || [];
      if (Array.isArray(list) && list.length) {
        const first = list[0];
        const url = first?.url || first?.link || first;
        if (typeof url === 'string' && url.includes(type)) return { url, title: first?.title || query };
      }
      if (typeof data?.url === 'string') return { url: data.url, title: data.title || query };
    } catch {}
  }
  throw new Error('Search failed - try a direct link instead');
}
async function adultDl(type, url) {
  try { const d = await api(type, { url }); const v = [d.video, d.download, d.url].filter(isMediaUrl); if (v.length) return { video: v[0], title: d.title || '', api: d._api || 'KHAN' }; } catch {}
  const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';
  const tries = [
    `https://apis-keith.vercel.app/download/${type}?url=${encodeURIComponent(url)}`,
    `https://apis.davidcyril.name.ng/download/${type}?url=${encodeURIComponent(url)}`,
    `https://delirius-apiofc.vercel.app/download/${type}?url=${encodeURIComponent(url)}`,
  ];
  for (const u of tries) {
    try {
      const { data } = await axios.get(u, { timeout: 30000, headers: { 'User-Agent': UA } });
      const m = data?.result || data?.data || data || {};
      const v = [m.video, m.download, m.url, m.link, m.hd, m.sd].filter(isMediaUrl);
      if (v.length) return { video: v[0], title: m.title || '', api: 'API' };
    } catch {}
  }
  throw new Error('All adult APIs failed - try another link');
}
async function adultRun(ctx, type, label) {
  if (ctx.isGroup) return ctx.reply(box(`🔞 18+ ONLY`, [`❌ ${label} is 18+ only.`, `📌 Use in DM, not in groups.`]));
  const link = getUrlFromCtx(ctx, type) || getUrlFromCtx(ctx, type + 's');
  if (link && link.includes(type)) {
    await ctx.reply(box(`🔞 ${label}`, [`⏳ Downloading link... 18+ only.`]));
    try { const d = await adultDl(type, link); await trySendVideo(ctx, d.video, box(`🔞 ${label}`, [d.title ? `🎬 ${String(d.title).slice(0, 80)}` : '', `🔞 18+ ONLY`, `📡 API: ${d.api}`]), label); }
    catch (e) { return ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e.message}`, `🔁 Try another link.`])); }
    return;
  }
  if (!ctx.text) return ctx.reply(box(`🔞 ${label}`, [`❌ Send name OR link.`, `📌 Ex: .${type} big tits`, `📌 Ex: .${type} https://www.${type}.com/video...`]));
  await ctx.reply(box(`🔞 ${label}`, [`⏳ Searching "${ctx.text}"... 18+ only.`]));
  try {
    const found = await adultSearch(type, ctx.text);
    await ctx.reply(box(`🔞 ${label}`, [`🎬 Found: ${String(found.title).slice(0, 80)}`, `⏳ Downloading...`]));
    const d = await adultDl(type, found.url);
    await trySendVideo(ctx, d.video, box(`🔞 ${label}`, [`🎬 ${String(found.title).slice(0, 80)}`, `🔞 18+ ONLY`, `📡 API: ${d.api}`]), label);
  } catch (e) { return ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e.message}`, `🔁 Try a direct link instead.`])); }
}
// ===== GENERIC DOWNLOADER - all new downloads use this, same style =====
async function genericDl(ctx, key, label, needText = true) {
  if (needText && !ctx.text && !getUrlFromCtx(ctx)) return ctx.reply(box(label, [`❌ Send name or link.`, `📌 Ex: .${key} ${key === 'spotify' ? 'faded' : 'https://...'}`]));
  const q = getUrlFromCtx(ctx) || ctx.text;
  await ctx.reply(box(label, [`⏳ Downloading "${String(q).slice(0,60)}"...`]));
  try {
    const d = await api(key, { url: q, q });
    const video = [d.video, d.url, d.download].find(isMediaUrl);
    const audio = [d.audio, d.url, d.download].find(u => typeof u === 'string' && u.startsWith('http'));
    const image = d.image || d.thumbnail;
    const doc = d.document || d.apk;
    const caption = box(label, [`${d.title ? `🎬 ${String(d.title).slice(0,80)}` : ''}`, `📡 API: ${d._api || 'KHAN'}`]);
    if (key.includes('mp3') || key === 'spotify' || key === 'soundcloud' || key === 'shazam') {
      if (!audio) throw new Error('No audio URL');
      return await trySendAudio(ctx, audio, caption, label);
    }
    if (video) return await trySendVideo(ctx, video, caption, label);
    if (image) { try { const buf = await dlBuffer(image, label); await ctx.conn.sendMessage(ctx.from, { image: buf, caption }, { quoted: ctx.mek }); } catch { await ctx.conn.sendMessage(ctx.from, { image: { url: image }, caption }, { quoted: ctx.mek }); } return; }
    if (doc) { await ctx.conn.sendMessage(ctx.from, { document: { url: doc }, fileName: 'poundz-file', caption }, { quoted: ctx.mek }); return; }
    if (audio) return await trySendAudio(ctx, audio, caption, label);
    throw new Error('No media URL');
  } catch (e) { return ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e.message}`])); }
}
registry.command({ name: 'tiktok', aliases: ['tt', 'tiktokdl'], desc: 'Download TikTok', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'tiktok');
  if (!url || !url.includes('tiktok')) return ctx.reply(box('🎵 TIKTOK', [`❌ No TikTok link found.`, ``, `📌 Quote TikTok message then send .tt`, `📌 OR: .tiktok https://vt.tiktok.com/xxx/`]));
  await ctx.reply(box('🎵 TIKTOK', [`⏳ Downloading... please wait.`]));
  try {
    const d = await api('tiktok', { url });
    const candidates = [d.video, d.download, d.url].filter(isMediaUrl);
    if (!candidates.length) throw new Error('API gave no video URL');
    const caption = box('🎵 TIKTOK', [`👤 ${d.author || 'TikTok'}`, d.title ? `📝 ${String(d.title).slice(0, 100)}` : '', `📡 API: ${d._api || 'KHAN'}`]);
    let ok = false; let lastErr = null;
    for (const v of candidates) { try { await trySendVideo(ctx, v, caption, 'TikTok'); ok = true; break; } catch (e) { lastErr = e; } }
    if (!ok) throw lastErr || new Error('Send failed');
  } catch (e) { return ctx.reply(box('❌ TIKTOK FAILED', [`❌ ${e.message}`, `🔁 Try again or another link.`])); }
}});
registry.command({ name: 'play', aliases: ['song', 'mp3', 'ytmp3'], desc: 'Download song', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎵 PLAY', [`❌ Send song name.`, `📌 Ex: .play Faded Alan Walker`]));
  await ctx.reply(box('🎵 PLAY', [`⏳ Searching "${ctx.text}"...`]));
  try {
    const d = await api('play', { q: ctx.text });
    const candidates = [d.audio, d.url, d.download].filter(u => typeof u === 'string' && u.startsWith('http'));
    if (!candidates.length) throw new Error('API gave no audio URL');
    const caption = box('🎵 PLAY', [`🎵 ${d.title || ctx.text}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]);
    let ok = false; let lastErr = null;
    for (const a of candidates) { try { await trySendAudio(ctx, a, caption, 'Play'); ok = true; break; } catch (e) { lastErr = e; } }
    if (!ok) throw lastErr || new Error('Send failed');
  } catch (e) { return ctx.reply(box('❌ PLAY FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'video', aliases: ['mp4', 'ytv', 'ytmp4'], desc: 'Download YT video', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎬 VIDEO', [`❌ Send video name or YT link.`]));
  await ctx.reply(box('🎬 VIDEO', [`⏳ Downloading "${ctx.text}"...`]));
  try {
    const d = await api('video', { q: ctx.text });
    const candidates = [d.video, d.url, d.download].filter(isMediaUrl);
    if (!candidates.length) throw new Error('API gave no video URL');
    const caption = box('🎬 VIDEO', [`🎬 ${d.title || ctx.text}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]);
    let ok = false; let lastErr = null;
    for (const v of candidates) { try { await trySendVideo(ctx, v, caption, 'Video'); ok = true; break; } catch (e) { lastErr = e; } }
    if (!ok) throw lastErr || new Error('Send failed');
  } catch (e) { return ctx.reply(box('❌ VIDEO FAILED', [`❌ ${e.message}`, `🔁 Try .play for audio.`])); }
}});
registry.command({ name: 'fb', aliases: ['facebook'], desc: 'Download FB video', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'facebook') || getUrlFromCtx(ctx, 'fb');
  if (!url) return ctx.reply(box('📘 FB', [`❌ Send FB link.`, `📌 Quote FB message then send .fb`]));
  await ctx.reply(box('📘 FB', [`⏳ Downloading...`]));
  try { const d = await api('fb', { url }); const candidates = [d.video, d.url, d.download].filter(isMediaUrl); if (!candidates.length) throw new Error('No video URL'); await trySendVideo(ctx, candidates[0], box('📘 FB', [`📡 API: ${d._api || 'KHAN'}`]), 'FB'); }
  catch (e) { return ctx.reply(box('❌ FB FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'ig', aliases: ['insta', 'instagram'], desc: 'Download IG', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'instagram') || getUrlFromCtx(ctx, 'instagr');
  if (!url) return ctx.reply(box('📸 IG', [`❌ Send IG link.`, `📌 Quote IG message then send .ig`]));
  await ctx.reply(box('📸 IG', [`⏳ Downloading...`]));
  try {
    const d = await api('ig', { url });
    const video = [d.video, d.url, d.download].find(isMediaUrl);
    const image = d.image || d.thumbnail;
    if (video) { await trySendVideo(ctx, video, box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]), 'IG'); return; }
    if (image) { try { const buf = await dlBuffer(image, 'IG-Image'); await ctx.conn.sendMessage(ctx.from, { image: buf, caption: box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]) }, { quoted: ctx.mek }); } catch { await ctx.conn.sendMessage(ctx.from, { image: { url: image }, caption: box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]) }, { quoted: ctx.mek }); } return; }
    throw new Error('No media URL');
  } catch (e) { return ctx.reply(box('❌ IG FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'x', aliases: ['twitter'], desc: 'Download X video', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'x.com') || getUrlFromCtx(ctx, 'twitter');
  if (!url) return ctx.reply(box('🐦 X', [`❌ Send X link.`]));
  await ctx.reply(box('🐦 X', [`⏳ Downloading...`]));
  try { const d = await api('x', { url }); const candidates = [d.video, d.url, d.download].filter(isMediaUrl); if (!candidates.length) throw new Error('No video URL'); await trySendVideo(ctx, candidates[0], box('🐦 X', [`📡 API: ${d._api || 'KHAN'}`]), 'X'); }
  catch (e) { return ctx.reply(box('❌ X FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'apk', aliases: ['app', 'playstore', 'apkdl'], desc: 'Download APK', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('📦 APK', [`❌ Send app name.`, `📌 Ex: .apk WhatsApp`]));
  await ctx.reply(box('📦 APK', [`⏳ Searching "${ctx.text}"...`]));
  try {
    const d = await api('apk', { q: ctx.text });
    const dl = d.download || d.url || d.apk;
    if (!dl) throw new Error('No APK URL');
    try { const buf = await dlBuffer(dl, 'APK'); await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: `${(d.name || ctx.text).replace(/[^a-z0-9]/gi, '_')}.apk`, caption: box('📦 APK', [`📦 ${d.name || ctx.text}`, d.version ? `🔢 v${d.version}` : '', `📡 API: ${d._api || 'KHAN'}`]), mimetype: 'application/vnd.android.package-archive' }, { quoted: ctx.mek }); }
    catch { await ctx.conn.sendMessage(ctx.from, { document: { url: dl }, fileName: `${(d.name || ctx.text).replace(/[^a-z0-9]/gi, '_')}.apk`, caption: box('📦 APK', [`📦 ${d.name || ctx.text}`, d.version ? `🔢 v${d.version}` : '', `📡 API: ${d._api || 'KHAN'}`]), mimetype: 'application/vnd.android.package-archive' }, { quoted: ctx.mek }); }
  } catch (e) { return ctx.reply(box('❌ APK FAILED', [`❌ ${e.message}`])); }
}});
// ===== ALL OTHER DOWNLOADS - SAME FILE, SAME STYLE =====
registry.command({ name: 'spotify', aliases: ['spot', 'spdl'], desc: 'Download Spotify', async run(ctx) { return genericDl(ctx, 'spotify', '🎧 SPOTIFY'); }});
registry.command({ name: 'pinterest', aliases: ['pin', 'pindl'], desc: 'Download Pinterest', async run(ctx) { return genericDl(ctx, 'pinterest', '📌 PINTEREST'); }});
registry.command({ name: 'mediafire', aliases: ['mf', 'mfdl'], desc: 'Download Mediafire', async run(ctx) { return genericDl(ctx, 'mediafire', '📁 MEDIAFIRE'); }});
registry.command({ name: 'gdrive', aliases: ['drive', 'gd'], desc: 'Download GDrive', async run(ctx) { return genericDl(ctx, 'gdrive', '💾 GDRIVE'); }});
registry.command({ name: 'terabox', aliases: ['tb'], desc: 'Download Terabox', async run(ctx) { return genericDl(ctx, 'terabox', '📦 TERABOX'); }});
registry.command({ name: 'capcut', aliases: ['cc'], desc: 'Download CapCut template', async run(ctx) { return genericDl(ctx, 'capcut', '✂️ CAPCUT'); }});
registry.command({ name: 'threads', aliases: ['threadsdl'], desc: 'Download Threads', async run(ctx) { return genericDl(ctx, 'threads', '🧵 THREADS'); }});
registry.command({ name: 'reddit', aliases: ['redditdl'], desc: 'Download Reddit', async run(ctx) { return genericDl(ctx, 'reddit', '🟠 REDDIT'); }});
registry.command({ name: 'soundcloud', aliases: ['scdl', 'sounddl'], desc: 'Download SoundCloud', async run(ctx) { return genericDl(ctx, 'soundcloud', '🎧 SOUNDCLOUD'); }});
registry.command({ name: 'ytmp3', aliases: ['ytmp3dl'], desc: 'YT link to MP3', async run(ctx) { return genericDl(ctx, 'ytmp3', '🎵 YTMP3'); }});
registry.command({ name: 'ytmp4', aliases: ['ytmp4dl'], desc: 'YT link to MP4', async run(ctx) { return genericDl(ctx, 'ytmp4', '🎬 YTMP4'); }});
registry.command({ name: 'ytshorts', aliases: ['shorts'], desc: 'Download YT Shorts', async run(ctx) { return genericDl(ctx, 'ytshorts', '📱 YT SHORTS'); }});
registry.command({ name: 'shazam', aliases: ['findsong'], desc: 'Shazam / find song', async run(ctx) { return genericDl(ctx, 'shazam', '🎵 SHAZAM'); }});
registry.command({ name: 'lyrics', aliases: ['lyric'], desc: 'Get lyrics', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎤 LYRICS', [`❌ Ex: .lyrics faded`]));
  try { const d = await api('lyrics', { q: ctx.text }); const txt = d.lyrics || d.result || d.text; if (!txt) throw new Error('No lyrics'); return ctx.reply(box('🎤 LYRICS', [String(txt).slice(0, 3000)])); }
  catch (e) { return ctx.reply(box('❌ LYRICS FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'wallpaper', aliases: ['wall'], desc: 'Wallpaper', async run(ctx) { return genericDl(ctx, 'wallpaper', '🖼️ WALLPAPER'); }});
registry.command({ name: 'xvideo', aliases: ['xv', 'xvid'], desc: 'XVideo by name or link (18+)', async run(ctx) { await adultRun(ctx, 'xvideo', 'XVIDEO'); }});
registry.command({ name: 'xnxx', aliases: ['xn'], desc: 'XNXX by name or link (18+)', async run(ctx) { await adultRun(ctx, 'xnxx', 'XNXX'); }});
module.exports = { dlBuffer, trySendVideo, trySendAudio, getUrlFromCtx };
