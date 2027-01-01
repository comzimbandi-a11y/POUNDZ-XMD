// plugins/download/download.js - POUNDZ-MD - FIXED - yt-dlp PRIMARY - NO DEAD API
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);
const { cmd } = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');

const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 🦋*\n> *📢 https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
const TMP = path.join(__dirname, '../../tmp');
if (!fs.existsSync(TMP)) fs.mkdirSync(TMP, { recursive: true });

function getUrlFromCtx(ctx) {
  let url = extractUrl(ctx.body || '') || extractUrl(ctx.args ? ctx.args.join(' ') : '') || '';
  if (!url && ctx.m) {
    try {
      const q = ctx.m.message?.extendedTextMessage?.contextInfo?.quotedMessage;
      const qText = q?.extendedTextMessage?.text || q?.conversation || q?.imageMessage?.caption || q?.videoMessage?.caption || '';
      url = extractUrl(qText) || '';
    } catch {}
  }
  return url;
}
const esc = (s) => String(s || '').replace(/"/g, '').replace(/`/g, '').replace(/\$/g, '');
const YTDLP = 'yt-dlp'; // Katabump: in $HOME/.local/bin - if not found, use full path

// --- CORE: yt-dlp download, returns { file, title, size } or throws ---
async function ytdlpDl(queryOrUrl, isAudio) {
  const outBase = path.join(TMP, `dl_${Date.now()}`);
  const isUrl = /^https?:\/\//i.test(queryOrUrl);
  const target = isUrl ? queryOrUrl : `ytsearch1:${queryOrUrl}`;
  const args = isAudio
    ? `-x --audio-format mp3 --audio-quality 128K --no-playlist --no-warnings --quiet -o "${outBase}.%(ext)s" "${esc(target)}"`
    : `-f "mp4[height<=720]/best[height<=720]/best" --no-playlist --no-warnings --quiet --merge-output-format mp4 -o "${outBase}.%(ext)s" "${esc(target)}"`;
  await execAsync(`${YTDLP} ${args}`, { timeout: 120000, maxBuffer: 1024 * 1024 * 50 });
  const files = fs.readdirSync(TMP).filter(f => f.startsWith(path.basename(outBase)));
  if (!files.length) throw new Error('yt-dlp produced no file');
  const file = path.join(TMP, files[0]);
  const size = fs.statSync(file).size;
  if (size < 10000) { try { fs.unlinkSync(file); } catch {} throw new Error('Downloaded file is 0MB - blocked'); }
  return { file, title: queryOrUrl, size };
}

async function sendFile(ctx, file, isAudio, title, label) {
  const buf = fs.readFileSync(file);
  try { fs.unlinkSync(file); } catch {}
  if (isAudio) {
    await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', fileName: `${String(title).slice(0, 50)}.mp3` }, { quoted: ctx.m });
  } else {
    await ctx.conn.sendMessage(ctx.from, { video: buf, caption: box(label, [`✅ ${title}`]), mimetype: 'video/mp4' }, { quoted: ctx.m });
  }
}

// Fallback API - only if yt-dlp fails
async function apiFallback(q, isAudio) {
  try {
    const { data } = await axios.get(`https://api.siputzx.my.id/api/d/youtube/${isAudio ? 'mp3' : 'mp4'}?query=${encodeURIComponent(q)}`, { timeout: 25000 });
    if (data?.data?.dl) return data.data.dl;
  } catch {}
  return null;
}

async function directDl(ctx, label, q, isAudio) {
  if (!q) return ctx.reply(box(label, [`❌ Send a name or link`]));
  await ctx.reply(box(label, [`⏳ Downloading "${String(q).slice(0, 60)}" - Please wait...`]));
  try {
    // 1. yt-dlp FIRST - works for search + all links
    const { file, title } = await ytdlpDl(q, isAudio);
    await sendFile(ctx, file, isAudio, title, label);
  } catch (e1) {
    console.log(`[${label}] yt-dlp failed:`, e1.message);
    // 2. API fallback - download to BUFFER and check size (fixes 0MB)
    try {
      const dlUrl = await apiFallback(q, isAudio);
      if (!dlUrl) throw new Error('No results - try another name/link');
      const r = await axios.get(dlUrl, { responseType: 'arraybuffer', timeout: 90000, headers: { 'User-Agent': 'Mozilla/5.0' } });
      const buf = Buffer.from(r.data);
      if (buf.length < 10000) throw new Error('File is 0MB');
      if (isAudio) await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', fileName: `${String(q).slice(0, 50)}.mp3` }, { quoted: ctx.m });
      else await ctx.conn.sendMessage(ctx.from, { video: buf, caption: box(label, [`✅ ${q}`]) }, { quoted: ctx.m });
    } catch (e2) {
      return ctx.reply(box(`❌ ${label} FAILED`, [`❌ ${e2.message}`, `❌ Try: .play Faded - Alan Walker`]));
    }
  }
}

// --- SUNO FIXED: extract real cdn1.suno.ai mp3 ---
async function sunoDl(ctx, url) {
  await ctx.reply(box('🎵 SUNOAI', [`⏳ Downloading Suno...`]));
  try {
    const id = url.split('/').filter(Boolean).pop();
    let audioUrl = null, title = 'Suno Song';
    try {
      const r = await axios.get(`https://suno.com/api/clip/${id}`, { headers: { 'User-Agent': 'Mozilla/5.0' }, timeout: 15000 });
      audioUrl = r.data?.clip?.audio_url || r.data?.audio_url;
      title = r.data?.clip?.title || title;
    } catch {}
    if (!audioUrl) {
      const r = await axios.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 Chrome/120' }, timeout: 15000 });
      const m = String(r.data).match(/https:\/\/cdn\d?\.suno\.ai\/[^"\\'\s]+\.mp3/g);
      if (m?.[0]) audioUrl = m[0];
    }
    if (!audioUrl) throw new Error('Could not find audio - use a PUBLIC Suno link');
    const dl = await axios.get(audioUrl, { responseType: 'arraybuffer', timeout: 60000, headers: { 'User-Agent': 'Mozilla/5.0' } });
    const buf = Buffer.from(dl.data);
    if (buf.length < 10000) throw new Error('File is 0MB - Suno blocked');
    await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: ctx.m });
  } catch (e) { return ctx.reply(box('❌ SUNOAI FAILED', [`❌ ${e.message}`])); }
}

// --- COMMANDS - same names as before ---
cmd({ pattern: 'play', alias: ['song', 'mp3'], desc: 'Download song', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎵 PLAY', [`❌ .play Faded - Alan Walker`])); await directDl(ctx, '🎵 PLAY', ctx.args.join(' '), true); });
cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'ytdl', 'ytdownload'], desc: 'Download YT video', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎬 VIDEO', [`❌ .video Faded`])); await directDl(ctx, '🎬 VIDEO', ctx.args.join(' '), false); });
cmd({ pattern: 'ytmp3', alias: ['ytmp3dl', 'ytaudio', 'yta'], desc: 'YT to MP3', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎵 YTMP3', [`❌ .ytmp3 <name/link>`])); await directDl(ctx, '🎵 YTMP3', ctx.args.join(' '), true); });
cmd({ pattern: 'ytmp4', alias: ['ytmp4dl'], desc: 'YT to MP4', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎬 YTMP4', [`❌ .ytmp4 <name/link>`])); await directDl(ctx, '🎬 YTMP4', ctx.args.join(' '), false); });
cmd({ pattern: 'audio', alias: ['audiodl'], desc: 'Audio', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎵 AUDIO', [`❌ .audio <name>`])); await directDl(ctx, '🎵 AUDIO', ctx.args.join(' '), true); });
cmd({ pattern: 'tiktok', alias: ['tt', 'tiktokdl', 'tiktokmp4', 'ttmp4', 'ttvideo'], desc: 'TikTok', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🎵 TIKTOK', [`❌ .tiktok https://vm.tiktok.com/...`])); await directDl(ctx, '🎵 TIKTOK', url, false); });
cmd({ pattern: 'tiktokmp3', alias: ['ttmp3', 'ttaudio'], desc: 'TikTok MP3', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🎵 TIKTOK MP3', [`❌ .tiktokmp3 <link>`])); await directDl(ctx, '🎵 TIKTOK MP3', url, true); });
cmd({ pattern: 'fb', alias: ['facebook', 'fbmp3', 'fbaudio'], desc: 'FB', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('📘 FB', [`❌ .fb https://fb.watch/...`])); await directDl(ctx, '📘 FB', url, false); });
cmd({ pattern: 'ig', alias: ['insta', 'instagram', 'igreel', 'reel', 'reels'], desc: 'IG', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('📸 IG', [`❌ .ig https://instagram.com/reel/...`])); await directDl(ctx, '📸 IG', url, false); });
cmd({ pattern: 'x', alias: ['twitter'], desc: 'X', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🐦 X', [`❌ .x https://x.com/...`])); await directDl(ctx, '🐦 X', url, false); });
cmd({ pattern: 'ytshorts', alias: ['shorts'], desc: 'YT Shorts', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx) || ctx.args.join(' '); if (!url) return ctx.reply(box('📱 YT SHORTS', [`❌ .ytshorts <link>`])); await directDl(ctx, '📱 YT SHORTS', url, false); });
cmd({ pattern: 'threads', alias: ['threadsdl'], desc: 'Threads', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🧵 THREADS', [`❌ .threads <link>`])); await directDl(ctx, '🧵 THREADS', url, false); });
cmd({ pattern: 'reddit', alias: ['redditdl'], desc: 'Reddit', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🟠 REDDIT', [`❌ .reddit <link>`])); await directDl(ctx, '🟠 REDDIT', url, false); });
cmd({ pattern: 'twitch', alias: ['twitchdl'], desc: 'Twitch', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🟣 TWITCH', [`❌ .twitch <link>`])); await directDl(ctx, '🟣 TWITCH', url, false); });
cmd({ pattern: 'vimeo', alias: ['vimeodl'], desc: 'Vimeo', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🎬 VIMEO', [`❌ .vimeo <link>`])); await directDl(ctx, '🎬 VIMEO', url, false); });
cmd({ pattern: 'dailymotion', alias: ['dm', 'dmdll'], desc: 'Dailymotion', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🎬 DAILYMOTION', [`❌ .dailymotion <link>`])); await directDl(ctx, '🎬 DAILYMOTION', url, false); });
cmd({ pattern: 'spotify', alias: ['spot', 'spdl'], desc: 'Spotify - via YouTube', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎧 SPOTIFY', [`❌ .spotify Faded`])); await directDl(ctx, '🎧 SPOTIFY', ctx.args.join(' '), true); });
cmd({ pattern: 'soundcloud', alias: ['scdl', 'sounddl'], desc: 'SoundCloud', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎧 SOUNDCLOUD', [`❌ .soundcloud <name>`])); await directDl(ctx, '🎧 SOUNDCLOUD', ctx.args.join(' '), true); });
cmd({ pattern: 'sunoai', alias: ['suno', 'sunodl'], desc: 'Suno AI', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('🎵 SUNOAI', [`❌ .sunoai https://suno.com/s/xxxx`])); await sunoDl(ctx, url); });
cmd({ pattern: 'apk', alias: ['app', 'playstore', 'apkdl'], desc: 'APK download', category: 'download' }, async (ctx) => {
  if (!ctx.args.length) return ctx.reply(box('📦 APK', [`❌ .apk WhatsApp`]));
  try {
    const q = ctx.args.join(' '); await ctx.reply(box('📦 APK', [`⏳ Searching APK for "${q}"...`]));
    const { data } = await axios.get(`https://api.siputzx.my.id/api/d/apk?query=${encodeURIComponent(q)}`, { timeout: 30000 });
    const dl = data?.data?.dl || data?.dl; if (!dl) throw new Error('Not found');
    await ctx.conn.sendMessage(ctx.from, { document: { url: dl }, fileName: `${q}.apk`, mimetype: 'application/vnd.android.package-archive', caption: box('📦 APK DONE', [`📦 ${q}`]) }, { quoted: ctx.m });
  } catch { await ctx.reply(box('📦 APK', [`📦 APK for "${ctx.args.join(' ')}" - Download: https://apkpure.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); }
});
cmd({ pattern: 'mediafire', alias: ['mf', 'mfdl'], desc: 'Mediafire', category: 'download' }, async (ctx) => {
  const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('📁 MEDIAFIRE', [`❌ .mediafire <link>`]));
  try { const { data } = await axios.get(`https://api.siputzx.my.id/api/d/mediafire?url=${encodeURIComponent(url)}`, { timeout: 30000 }); const dl = data?.data?.dl || data?.dl; if (!dl) throw new Error('No link'); await ctx.conn.sendMessage(ctx.from, { document: { url: dl }, fileName: data?.data?.filename || 'file', caption: box('📁 MEDIAFIRE DONE', [`✅ Downloaded`]) }, { quoted: ctx.m }); } catch (e) { await ctx.reply(box('❌ MEDIAFIRE FAILED', [`❌ ${e.message}`])); }
});
cmd({ pattern: 'gdrive', alias: ['drive', 'gd'], desc: 'GDrive', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx); if (!url) return ctx.reply(box('💾 GDRIVE', [`❌ .gdrive <link>`])); const id = url.match(/\/d\/([^\/]+)/)?.[1] || url.match(/id=([^&]+)/)?.[1]; if (!id) return ctx.reply(box('❌ GDRIVE FAILED', [`❌ Invalid Drive link`])); await ctx.conn.sendMessage(ctx.from, { document: { url: `https://drive.google.com/uc?export=download&id=${id}` }, fileName: 'drive-file', caption: box('💾 GDRIVE DONE', [`✅ Downloaded`]) }, { quoted: ctx.m }); });
cmd({ pattern: 'lyrics', alias: ['lyric'], desc: 'Lyrics', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🎤 LYRICS', [`❌ .lyrics Faded`])); try { const q = ctx.args.join(' '); const { data } = await axios.get(`https://lrclib.net/api/search?track_name=${encodeURIComponent(q)}`, { timeout: 15000 }); const hit = data && data[0]; if (!hit?.plainLyrics) throw new Error('No lyrics'); await ctx.reply(box('🎤 LYRICS', [String(hit.plainLyrics).slice(0, 3000)])); } catch { await ctx.reply(box('🎤 LYRICS', [`🎤 Search: https://genius.com/search?q=${encodeURIComponent(ctx.args.join(' '))}`])); } });
cmd({ pattern: 'ytsearch', alias: ['yts', 'ytsrch'], desc: 'YT Search', category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box('🔍 YT SEARCH', [`❌ .ytsearch Faded`])); try { const { stdout } = await execAsync(`${YTDLP} "ytsearch5:${esc(ctx.args.join(' '))}" --get-title --get-id --no-warnings --quiet`, { timeout: 30000 }); const lines = stdout.trim().split('\n'); const out = []; for (let i = 0; i < lines.length; i += 2) if (lines[i]) out.push(`${out.length + 1}. ${lines[i]} - https://youtu.be/${lines[i + 1] || ''}`); await ctx.reply(box('🔍 YT SEARCH', out.length ? out : ['No results'])); } catch (e) { await ctx.reply(box('❌ YT SEARCH FAILED', [`❌ ${e.message}`])); } });
// Music platforms -> search on YouTube via yt-dlp (no dead API)
for (const [pat, al, lbl] of [['mixcloud', ['mixdl'], '🎧 MIXCLOUD'], ['audiomack', ['amdl'], '🎵 AUDIOMACK'], ['boomplay', ['bpdl'], '🎵 BOOMPLAY'], ['deezer', ['dzdl'], '🎵 DEEZER'], ['applemusic', ['amusic', 'appledl'], '🍎 APPLE MUSIC'], ['jiosaavn', ['saavn'], '🎵 JIOSAAVN'], ['ringtone', ['tone'], '🔔 RINGTONE'], ['memeaudio', ['memesound'], '😂 MEME SOUND']]) {
  cmd({ pattern: pat, alias: al, desc: lbl, category: 'download' }, async (ctx) => { if (!ctx.args.length) return ctx.reply(box(lbl, [`❌ .${pat} <name>`])); await directDl(ctx, lbl, ctx.args.join(' '), true); });
}
// Pinterest - yt-dlp handles pinterest links
cmd({ pattern: 'pinterest', alias: ['pin', 'pindl'], desc: 'Pinterest', category: 'download' }, async (ctx) => { const url = getUrlFromCtx(ctx) || ctx.args.join(' '); if (!url) return ctx.reply(box('📌 PINTEREST', [`❌ .pinterest <link>`])); await directDl(ctx, '📌 PINTEREST', url, false); });

console.log('✅ download.js loaded - FIXED - yt-dlp primary');
