const axios = require('axios');
const { execFile } = require('child_process');
const fs2 = require('fs');
const registry = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const { api } = require('../../lib/api');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
function getUrlFromCtx(ctx, needDomain) {
  let url = extractUrl(ctx.text) || extractUrl(ctx.body) || '';
  if ((!url || (needDomain && !url.includes(needDomain))) && ctx.quoted) {
    try { const q = ctx.quoted.message || ctx.quoted; const qText = q?.extendedTextMessage?.text || q?.conversation || q?.imageMessage?.caption || q?.videoMessage?.caption || JSON.stringify(q || {}); const qUrl = extractUrl(qText) || ''; if (qUrl && (!needDomain || qUrl.includes(needDomain))) url = qUrl; } catch {}
  }
  return url;
}
function isImageUrl(u) { return /\.(jpg|jpeg|png|webp)(\?|$)/i.test(String(u)); }
function isMediaUrl(u) { return typeof u === 'string' && u.startsWith('http') && !isImageUrl(u); }
async function dlBuffer(url, label = 'file') {
  if (!url) throw new Error('No URL');
  try { if (url.includes('%3A')) url = decodeURIComponent(url); } catch {}
  const headersList = [{ 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', 'Accept': 'video/*,audio/*,*/*' }];
  let lastErr = null;
  for (const headers of headersList) {
    try {
      const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 90000, maxContentLength: Infinity, maxBodyLength: Infinity, headers, maxRedirects: 5, validateStatus: s => s < 400 });
      const ctype = String(res.headers['content-type'] || '');
      if (ctype.includes('text/html')) throw new Error('CDN gave HTML');
      const buf = Buffer.from(res.data);
      if (!buf || buf.length < 5000) throw new Error('Empty file');
      return buf;
    } catch (e) { lastErr = e; }
  }
  throw lastErr || new Error('Empty file');
}
async function trySendVideo(ctx, videoUrl, caption, label = 'Video') {
  try { const buf = await dlBuffer(videoUrl, label); await ctx.conn.sendMessage(ctx.from, { video: buf, caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
  catch { await ctx.conn.sendMessage(ctx.from, { video: { url: videoUrl }, caption, mimetype: 'video/mp4' }, { quoted: ctx.mek }); return true; }
}
async function trySendAudio(ctx, audioUrl, caption, label = 'Audio') {
  try { const buf = await dlBuffer(audioUrl, label); await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg' }, { quoted: ctx.mek }); if (caption) await ctx.reply(caption); return true; }
  catch { await ctx.conn.sendMessage(ctx.from, { audio: { url: audioUrl }, mimetype: 'audio/mpeg' }, { quoted: ctx.mek }); if (caption) await ctx.reply(caption); return true; }
}
async function genericDl(ctx, key, label) {
  const q = getUrlFromCtx(ctx) || ctx.text;
  if (!q) return ctx.reply(box(label, [`❌ Send name or link.`]));
  await ctx.reply(box(label, [`⏳ Downloading "${String(q).slice(0,60)}"...`]));
  try {
    const d = await api(key, { url: q, q });
    let video = [d.video, d.url, d.download].find(isMediaUrl) || null;
    let audio = [d.audio, d.url, d.download].find(u => typeof u === 'string' && u.startsWith('http')) || null;
    let image = d.image || d.thumbnail || null;
    let title = d.title || '';
    const AUDIO_KEYS = ['mp3','spotify','soundcloud','shazam','tiktokmp3','fbmp3','ytaudio','audio','play2','deezer','applemusic','jiosaavn','audiomack','boomplay','mixcloud','memeaudio','ringtone'];
    if (AUDIO_KEYS.includes(key) || key.includes('mp3')) {
      if (!audio && video) audio = video;
      if (!audio) { const fb = await api('play', { q }).catch(() => null); audio = fb ? [fb.audio, fb.url, fb.download].find(u => typeof u === 'string' && u.startsWith('http')) : null; if (fb?.title) title = fb.title; }
      if (audio) return await trySendAudio(ctx, audio, box(label, [`🎵 ${title || q}`, `📡 API`]), label);
    }
    if (video) return await trySendVideo(ctx, video, box(label, [title ? `🎬 ${String(title).slice(0,80)}` : '', `📡 API`]), label);
    if (image) { await ctx.conn.sendMessage(ctx.from, { image: { url: image }, caption: box(label, [`🖼️ ${q}`]) }, { quoted: ctx.mek }); return; }
    if (audio) return await trySendAudio(ctx, audio, box(label, [`🎵 ${title || q}`]), label);
  } catch (e) { console.log(`[DL] API failed for ${key}, trying yt-dlp: ${e.message}`); }
  // yt-dlp fallback - REAL download from link / search
  const isAudio = ['play','spotify','soundcloud','deezer','applemusic','boomplay','audiomack','tiktokmp3','fbmp3','ytaudio','audio','play2','ytmp3','shazam','ringtone','memeaudio','mixcloud','jiosaavn'].includes(key) || key.includes('mp3');
  const outFile = `/tmp/poundz_${Date.now()}.${isAudio ? 'mp3' : 'mp4'}`;
  const searchQ = q.startsWith('http') ? q : `ytsearch1:${q}`;
  const args = isAudio ? ['-x', '--audio-format', 'mp3', '--audio-quality', '0', '-o', outFile, searchQ] : ['-f', 'mp4/best[height<=720]/best', '-o', outFile, searchQ];
  execFile('yt-dlp', args, { timeout: 120000 }, async (err) => {
    if (err || !fs2.existsSync(outFile)) return ctx.reply(box(`❌ ${label} FAILED`, [`❌ yt-dlp could not download`, `📌 Link may be private / DRM / needs login`, `🔁 Try .play for audio`])); 
    try {
      const buf = fs2.readFileSync(outFile);
      if (isAudio) await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg' }, { quoted: ctx.mek });
      else await ctx.conn.sendMessage(ctx.from, { video: buf, caption: box(label, [`✅ Downloaded via yt-dlp`]), mimetype: 'video/mp4' }, { quoted: ctx.mek });
      await ctx.reply(box(label, [`✅ Sent via yt-dlp`])); 
    } catch (e) { await ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e.message}`])); }
    try { fs2.unlinkSync(outFile); } catch {}
  });
}
registry.command({ name: 'play', aliases: ['song', 'mp3'], desc: 'Download song', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎵 PLAY', [`❌ Ex: .play Faded`]));
  await ctx.reply(box('🎵 PLAY', [`⏳ Searching "${ctx.text}"...`]));
  try { const d = await api('play', { q: ctx.text }); const c = [d.audio, d.url, d.download].filter(u => typeof u === 'string' && u.startsWith('http')); if (!c.length) throw new Error('No audio'); await trySendAudio(ctx, c[0], box('🎵 PLAY', [`🎵 ${d.title || ctx.text}`]), 'Play'); } catch { return genericDl(ctx, 'play', '🎵 PLAY'); }
}});
registry.command({ name: 'video', aliases: ['mp4', 'ytv'], desc: 'Download YT video', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎬 VIDEO', [`❌ Ex: .video faded`]));
  return genericDl(ctx, 'video', '🎬 VIDEO');
}});
registry.command({ name: 'tiktok', aliases: ['tt', 'tiktokdl'], desc: 'TikTok', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'tiktok');
  if (!url || !url.includes('tiktok')) return ctx.reply(box('🎵 TIKTOK', [`❌ Send TikTok link.`]));
  return genericDl(ctx, 'tiktok', '🎵 TIKTOK');
}});
registry.command({ name: 'fb', aliases: ['facebook'], desc: 'FB', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'facebook') || getUrlFromCtx(ctx, 'fb');
  if (!url) return ctx.reply(box('📘 FB', [`❌ Send FB link.`]));
  return genericDl(ctx, 'fb', '📘 FB');
}});
registry.command({ name: 'ig', aliases: ['insta', 'instagram'], desc: 'IG', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'instagram') || getUrlFromCtx(ctx, 'instagr');
  if (!url) return ctx.reply(box('📸 IG', [`❌ Send IG link.`]));
  return genericDl(ctx, 'ig', '📸 IG');
}});
registry.command({ name: 'x', aliases: ['twitter'], desc: 'X', async run(ctx) {
  const url = getUrlFromCtx(ctx, 'x.com') || getUrlFromCtx(ctx, 'twitter');
  if (!url) return ctx.reply(box('🐦 X', [`❌ Send X link.`]));
  return genericDl(ctx, 'x', '🐦 X');
}});
registry.command({ name: 'apk', aliases: ['app', 'playstore', 'apkdl'], desc: 'APK', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('📦 APK', [`❌ Ex: .apk WhatsApp`]));
  await ctx.reply(box('📦 APK', [`⏳ Searching "${ctx.text}"...`]));
  try { const d = await api('apk', { q: ctx.text }); const dl = d.download || d.url || d.apk; if (!dl) throw new Error('No APK'); await ctx.conn.sendMessage(ctx.from, { document: { url: dl }, fileName: `${ctx.text}.apk`, caption: box('📦 APK', [`📦 ${ctx.text}`]), mimetype: 'application/vnd.android.package-archive' }, { quoted: ctx.mek }); } catch (e) { return ctx.reply(box('❌ APK FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'spotify', aliases: ['spot', 'spdl'], desc: 'Spotify', async run(ctx) { return genericDl(ctx, 'spotify', '🎧 SPOTIFY'); }});
registry.command({ name: 'pinterest', aliases: ['pin', 'pindl'], desc: 'Pinterest', async run(ctx) { return genericDl(ctx, 'pinterest', '📌 PINTEREST'); }});
registry.command({ name: 'mediafire', aliases: ['mf', 'mfdl'], desc: 'Mediafire', async run(ctx) { return genericDl(ctx, 'mediafire', '📁 MEDIAFIRE'); }});
registry.command({ name: 'gdrive', aliases: ['drive', 'gd'], desc: 'GDrive', async run(ctx) { return genericDl(ctx, 'gdrive', '💾 GDRIVE'); }});
registry.command({ name: 'threads', aliases: ['threadsdl'], desc: 'Threads', async run(ctx) { return genericDl(ctx, 'threads', '🧵 THREADS'); }});
registry.command({ name: 'reddit', aliases: ['redditdl'], desc: 'Reddit', async run(ctx) { return genericDl(ctx, 'reddit', '🟠 REDDIT'); }});
registry.command({ name: 'soundcloud', aliases: ['scdl', 'sounddl'], desc: 'SoundCloud', async run(ctx) { return genericDl(ctx, 'soundcloud', '🎧 SOUNDCLOUD'); }});
registry.command({ name: 'ytmp3', aliases: ['ytmp3dl'], desc: 'YT to MP3', async run(ctx) { return genericDl(ctx, 'ytmp3', '🎵 YTMP3'); }});
registry.command({ name: 'ytmp4', aliases: ['ytmp4dl'], desc: 'YT to MP4', async run(ctx) { return genericDl(ctx, 'ytmp4', '🎬 YTMP4'); }});
registry.command({ name: 'ytshorts', aliases: ['shorts'], desc: 'YT Shorts', async run(ctx) { return genericDl(ctx, 'ytshorts', '📱 YT SHORTS'); }});
registry.command({ name: 'lyrics', aliases: ['lyric'], desc: 'Lyrics', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🎤 LYRICS', [`❌ Ex: .lyrics faded`]));
  try { const d = await api('lyrics', { q: ctx.text }); const txt = d.lyrics || d.result || d.text; if (!txt) throw new Error('No lyrics'); return ctx.reply(box('🎤 LYRICS', [String(txt).slice(0,3000)])); } catch (e) { return ctx.reply(box('❌ LYRICS FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'ytaudio', aliases: ['yta'], desc: 'YT Audio', async run(ctx) { return genericDl(ctx, 'ytaudio', '🎵 YT AUDIO'); }});
registry.command({ name: 'ytsearch', aliases: ['yts','ytsrch'], desc: 'YT Search', async run(ctx) {
  if (!ctx.text) return ctx.reply(box('🔍 YT SEARCH', [`❌ Ex: .ytsearch faded`]));
  try { const d = await api('ytsearch', { q: ctx.text }); const list = d.results || d.result || []; if (!Array.isArray(list) || !list.length) throw new Error('No results'); return ctx.reply(box('🔍 YT SEARCH', list.slice(0,5).map((v,i)=>`${i+1}. ${v.title || v} - ${v.url || ''}`))); } catch(e){ return ctx.reply(box('❌ YT SEARCH FAILED', [`❌ ${e.message}`])); }
}});
registry.command({ name: 'play2', aliases: ['song2','mp32'], desc: 'Play backup', async run(ctx) { return genericDl(ctx, 'play2', '🎵 PLAY 2'); }});
registry.command({ name: 'video2', aliases: ['mp42'], desc: 'Video backup', async run(ctx) { return genericDl(ctx, 'video2', '🎬 VIDEO 2'); }});
registry.command({ name: 'audio', aliases: ['audiodl'], desc: 'Audio', async run(ctx) { return genericDl(ctx, 'audio', '🎵 AUDIO'); }});
registry.command({ name: 'twitch', aliases: ['twitchdl'], desc: 'Twitch', async run(ctx) { return genericDl(ctx, 'twitch', '🟣 TWITCH'); }});
registry.command({ name: 'vimeo', aliases: ['vimeodl'], desc: 'Vimeo', async run(ctx) { return genericDl(ctx, 'vimeo', '🎬 VIMEO'); }});
registry.command({ name: 'dailymotion', aliases: ['dm','dmdll'], desc: 'Dailymotion', async run(ctx) { return genericDl(ctx, 'dailymotion', '🎬 DAILYMOTION'); }});
registry.command({ name: 'mixcloud', aliases: ['mixdl'], desc: 'Mixcloud', async run(ctx) { return genericDl(ctx, 'mixcloud', '🎧 MIXCLOUD'); }});
registry.command({ name: 'audiomack', aliases: ['amdl'], desc: 'Audiomack', async run(ctx) { return genericDl(ctx, 'audiomack', '🎵 AUDIOMACK'); }});
registry.command({ name: 'boomplay', aliases: ['bpdl'], desc: 'Boomplay', async run(ctx) { return genericDl(ctx, 'boomplay', '🎵 BOOMPLAY'); }});
registry.command({ name: 'deezer', aliases: ['dzdl'], desc: 'Deezer', async run(ctx) { return genericDl(ctx, 'deezer', '🎵 DEEZER'); }});
registry.command({ name: 'applemusic', aliases: ['amusic','appledl'], desc: 'Apple Music', async run(ctx) { return genericDl(ctx, 'applemusic', '🍎 APPLE MUSIC'); }});
registry.command({ name: 'jiosaavn', aliases: ['saavn'], desc: 'JioSaavn', async run(ctx) { return genericDl(ctx, 'jiosaavn', '🎵 JIOSAAVN'); }});
registry.command({ name: 'ringtone', aliases: ['tone'], desc: 'Ringtone', async run(ctx) { return genericDl(ctx, 'ringtone', '🔔 RINGTONE'); }});
registry.command({ name: 'memeaudio', aliases: ['memesound'], desc: 'Meme sound', async run(ctx) { return genericDl(ctx, 'memeaudio', '😂 MEME SOUND'); }});
registry.command({ name: 'tiktokmp3', aliases: ['ttmp3','ttaudio'], desc: 'TikTok MP3', async run(ctx) { return genericDl(ctx, 'tiktokmp3', '🎵 TIKTOK MP3'); }});
registry.command({ name: 'tiktokmp4', aliases: ['ttmp4','ttvideo'], desc: 'TikTok MP4', async run(ctx) { return genericDl(ctx, 'tiktokmp4', '🎬 TIKTOK MP4'); }});
registry.command({ name: 'igreel', aliases: ['reel','reels'], desc: 'IG Reel', async run(ctx) { return genericDl(ctx, 'igreel', '🎬 IG REEL'); }});
registry.command({ name: 'fbmp3', aliases: ['fbaudio'], desc: 'FB MP3', async run(ctx) { return genericDl(ctx, 'fbmp3', '🎵 FB MP3'); }});
registry.command({ name: 'tiktokdl2', aliases: ['tt2'], desc: 'TikTok backup', async run(ctx) { return genericDl(ctx, 'tiktok', '🎵 TIKTOK 2'); }});
registry.command({ name: 'ytdl', aliases: ['ytdownload'], desc: 'YT Downloader', async run(ctx) { return genericDl(ctx, 'ytdl', '🎬 YTDL'); }});
module.exports = { dlBuffer, trySendVideo, trySendAudio, getUrlFromCtx };
