// plugins/download/download.js - POUNDZ-MD - ALL DOWNLOADS FIXED + LOGS
const axios = require('axios');
const registry = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const { api } = require('../../lib/api');
const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;
function getUrlFromCtx(ctx, needDomain) {
  let url = extractUrl(ctx.text) || extractUrl(ctx.body) || '';
  console.log(`[DOWNLOAD] URL from text: ${url || 'NONE'}`);
  if ((!url || (needDomain && !url.includes(needDomain))) && ctx.quoted) {
    console.log(`[DOWNLOAD] Checking quoted message...`);
    try {
      const q = ctx.quoted.message || ctx.quoted;
      const qText = q?.extendedTextMessage?.text || q?.conversation || q?.imageMessage?.caption || q?.videoMessage?.caption || JSON.stringify(q || {});
      const qUrl = extractUrl(qText) || '';
      console.log(`[DOWNLOAD] URL from quoted: ${qUrl || 'NONE'}`);
      if (qUrl && (!needDomain || qUrl.includes(needDomain))) url = qUrl;
    } catch (e) { console.log(`[DOWNLOAD] Quoted check failed:`, e.message); }
  }
  return url;
}
async function dlBuffer(url, label = 'file') {
  console.log(`[DOWNLOAD] ${label} - Downloading buffer from: ${String(url).slice(0, 120)}...`);
  if (!url) throw new Error('No URL to download');
  try { if (url.includes('%3A')) url = decodeURIComponent(url); } catch {}
  const res = await axios.get(url, { responseType: 'arraybuffer', timeout: 90000, maxContentLength: Infinity, maxBodyLength: Infinity, headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36', 'Referer': 'https://www.tiktok.com/', 'Accept': '*/*' }, maxRedirects: 5 });
  const buf = Buffer.from(res.data);
  console.log(`[DOWNLOAD] ${label} - Buffer OK - Size: ${(buf.length / 1024 / 1024).toFixed(2)} MB - Content-Type: ${res.headers['content-type']}`);
  if (!buf || buf.length < 1000) throw new Error('Empty file from CDN - API gave bad link');
  return buf;
}
async function trySendVideo(ctx, videoUrl, caption, label = 'Video') {
  console.log(`[DOWNLOAD] ${label} - Sending video to ${ctx.from}...`);
  const buf = await dlBuffer(videoUrl, label);
  try {
    await ctx.conn.sendMessage(ctx.from, { video: buf, caption, mimetype: 'video/mp4' }, { quoted: ctx.mek });
    console.log(`[DOWNLOAD] ${label} - SUCCESS - Sent as video`);
  } catch (e) {
    console.log(`[DOWNLOAD] ${label} - Send as video failed: ${e.message} - Trying as document...`);
    await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: 'poundz-video.mp4', caption, mimetype: 'video/mp4' }, { quoted: ctx.mek });
    console.log(`[DOWNLOAD] ${label} - SUCCESS - Sent as document`);
  }
  return true;
}
async function trySendAudio(ctx, audioUrl, caption, label = 'Audio') {
  console.log(`[DOWNLOAD] ${label} - Sending audio to ${ctx.from}...`);
  const buf = await dlBuffer(audioUrl, label);
  try {
    await ctx.conn.sendMessage(ctx.from, { audio: buf, mimetype: 'audio/mpeg', ptt: false }, { quoted: ctx.mek });
    console.log(`[DOWNLOAD] ${label} - SUCCESS - Sent as audio`);
    if (caption) await ctx.reply(caption);
  } catch (e) {
    console.log(`[DOWNLOAD] ${label} - Send as audio failed: ${e.message} - Trying as document...`);
    await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: 'poundz-audio.mp3', caption, mimetype: 'audio/mpeg' }, { quoted: ctx.mek });
    console.log(`[DOWNLOAD] ${label} - SUCCESS - Sent as document`);
  }
  return true;
}
registry.command({
  name: 'tiktok', aliases: ['tt', 'tiktokdl'], desc: 'Download TikTok',
  async run(ctx) {
    console.log(`[DOWNLOAD] TikTok command - From: ${ctx.sender} Text: ${ctx.text}`);
    const url = getUrlFromCtx(ctx, 'tiktok');
    if (!url || !url.includes('tiktok')) {
      console.log(`[DOWNLOAD] TikTok - NO URL FOUND`);
      return ctx.reply(box('🎵 TIKTOK', [`❌ No TikTok link found.`, ``, `📌 Quote TikTok message then send .tt`, `📌 OR: .tiktok https://vt.tiktok.com/xxx/`]));
    }
    console.log(`[DOWNLOAD] TikTok - URL: ${url}`);
    await ctx.reply(box('🎵 TIKTOK', [`⏳ Downloading... please wait.`]));
    try {
      const d = await api('tiktok', { url });
      console.log(`[DOWNLOAD] TikTok - API returned: ${d._api} video: ${d.video ? 'YES' : 'NO'}`);
      const video = d.video || d.download || d.url;
      if (!video) throw new Error('API gave no video URL - see logs above');
      const caption = box('🎵 TIKTOK', [`👤 ${d.author || 'TikTok'}`, d.title ? `📝 ${String(d.title).slice(0, 100)}` : '', `📡 API: ${d._api || 'KHAN'}`]);
      await trySendVideo(ctx, video, caption, 'TikTok');
      console.log(`[DOWNLOAD] TikTok - DONE SUCCESS`);
    } catch (e) { console.log(`[DOWNLOAD] TikTok - FAILED:`, e.message); return ctx.reply(box('❌ TIKTOK FAILED', [`❌ ${e.message}`, `🔁 Try again or another link.`])); }
  }
});
registry.command({
  name: 'play', aliases: ['song', 'mp3', 'ytmp3'], desc: 'Download song',
  async run(ctx) {
    console.log(`[DOWNLOAD] Play command - Text: ${ctx.text}`);
    if (!ctx.text) return ctx.reply(box('🎵 PLAY', [`❌ Send song name.`, `📌 Ex: .play Faded Alan Walker`]));
    await ctx.reply(box('🎵 PLAY', [`⏳ Searching "${ctx.text}"...`]));
    try {
      const d = await api('play', { q: ctx.text });
      console.log(`[DOWNLOAD] Play - API: ${d._api} audio: ${d.audio ? 'YES' : 'NO'}`);
      const audio = d.audio || d.url || d.download;
      if (!audio) throw new Error('API gave no audio URL');
      const caption = box('🎵 PLAY', [`🎵 ${d.title || ctx.text}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]);
      await trySendAudio(ctx, audio, caption, 'Play');
      console.log(`[DOWNLOAD] Play - DONE SUCCESS`);
    } catch (e) { console.log(`[DOWNLOAD] Play - FAILED:`, e.message); return ctx.reply(box('❌ PLAY FAILED', [`❌ ${e.message}`])); }
  }
});
registry.command({
  name: 'video', aliases: ['mp4', 'ytv', 'ytmp4'], desc: 'Download YT video',
  async run(ctx) {
    console.log(`[DOWNLOAD] Video command - Text: ${ctx.text}`);
    if (!ctx.text) return ctx.reply(box('🎬 VIDEO', [`❌ Send video name or YT link.`]));
    await ctx.reply(box('🎬 VIDEO', [`⏳ Downloading "${ctx.text}"...`]));
    try {
      const d = await api('video', { q: ctx.text });
      console.log(`[DOWNLOAD] Video - API: ${d._api} video: ${d.video ? 'YES' : 'NO'}`);
      const video = d.video || d.url || d.download;
      if (!video) throw new Error('API gave no video URL');
      await trySendVideo(ctx, video, box('🎬 VIDEO', [`🎬 ${d.title || ctx.text}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]), 'Video');
      console.log(`[DOWNLOAD] Video - DONE SUCCESS`);
    } catch (e) { console.log(`[DOWNLOAD] Video - FAILED:`, e.message); return ctx.reply(box('❌ VIDEO FAILED', [`❌ ${e.message}`, `🔁 Try .play for audio.`])); }
  }
});
registry.command({
  name: 'fb', aliases: ['facebook'], desc: 'Download FB video',
  async run(ctx) {
    console.log(`[DOWNLOAD] FB command - Text: ${ctx.text}`);
    const url = getUrlFromCtx(ctx, 'facebook') || getUrlFromCtx(ctx, 'fb');
    if (!url) return ctx.reply(box('📘 FB', [`❌ Send FB link.`, `📌 Quote FB message then send .fb`]));
    await ctx.reply(box('📘 FB', [`⏳ Downloading...`]));
    try { const d = await api('fb', { url }); const video = d.video || d.url || d.download; if (!video) throw new Error('No video URL'); await trySendVideo(ctx, video, box('📘 FB', [`📡 API: ${d._api || 'KHAN'}`]), 'FB'); console.log(`[DOWNLOAD] FB - DONE SUCCESS`); }
    catch (e) { console.log(`[DOWNLOAD] FB - FAILED:`, e.message); return ctx.reply(box('❌ FB FAILED', [`❌ ${e.message}`])); }
  }
});
registry.command({
  name: 'ig', aliases: ['insta', 'instagram'], desc: 'Download IG',
  async run(ctx) {
    console.log(`[DOWNLOAD] IG command - Text: ${ctx.text}`);
    const url = getUrlFromCtx(ctx, 'instagram') || getUrlFromCtx(ctx, 'instagr');
    if (!url) return ctx.reply(box('📸 IG', [`❌ Send IG link.`, `📌 Quote IG message then send .ig`]));
    await ctx.reply(box('📸 IG', [`⏳ Downloading...`]));
    try {
      const d = await api('ig', { url });
      const video = d.video || d.url || d.download;
      const image = d.image || d.thumbnail;
      if (video) { await trySendVideo(ctx, video, box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]), 'IG'); console.log(`[DOWNLOAD] IG - DONE SUCCESS`); return; }
      if (image) { const buf = await dlBuffer(image, 'IG-Image'); await ctx.conn.sendMessage(ctx.from, { image: buf, caption: box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]) }, { quoted: ctx.mek }); console.log(`[DOWNLOAD] IG - DONE SUCCESS (image)`); return; }
      throw new Error('No media URL');
    } catch (e) { console.log(`[DOWNLOAD] IG - FAILED:`, e.message); return ctx.reply(box('❌ IG FAILED', [`❌ ${e.message}`])); }
  }
});
registry.command({
  name: 'x', aliases: ['twitter'], desc: 'Download X video',
  async run(ctx) {
    console.log(`[DOWNLOAD] X command - Text: ${ctx.text}`);
    const url = getUrlFromCtx(ctx, 'x.com') || getUrlFromCtx(ctx, 'twitter');
    if (!url) return ctx.reply(box('🐦 X', [`❌ Send X link.`]));
    await ctx.reply(box('🐦 X', [`⏳ Downloading...`]));
    try { const d = await api('x', { url }); const video = d.video || d.url || d.download; if (!video) throw new Error('No video URL'); await trySendVideo(ctx, video, box('🐦 X', [`📡 API: ${d._api || 'KHAN'}`]), 'X'); console.log(`[DOWNLOAD] X - DONE SUCCESS`); }
    catch (e) { console.log(`[DOWNLOAD] X - FAILED:`, e.message); return ctx.reply(box('❌ X FAILED', [`❌ ${e.message}`])); }
  }
});
registry.command({
  name: 'apk', aliases: ['app', 'playstore', 'apkdl'], desc: 'Download APK',
  async run(ctx) {
    console.log(`[DOWNLOAD] APK command - Text: ${ctx.text}`);
    if (!ctx.text) return ctx.reply(box('📦 APK', [`❌ Send app name.`, `📌 Ex: .apk WhatsApp`]));
    await ctx.reply(box('📦 APK', [`⏳ Searching "${ctx.text}"...`]));
    try {
      const d = await api('apk', { q: ctx.text });
      const dl = d.download || d.url || d.apk;
      if (!dl) throw new Error('No APK URL');
      const buf = await dlBuffer(dl, 'APK');
      await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: `${(d.name || ctx.text).replace(/[^a-z0-9]/gi, '_')}.apk`, caption: box('📦 APK', [`📦 ${d.name || ctx.text}`, d.version ? `🔢 v${d.version}` : '', `📡 API: ${d._api || 'KHAN'}`]), mimetype: 'application/vnd.android.package-archive' }, { quoted: ctx.mek });
      console.log(`[DOWNLOAD] APK - DONE SUCCESS`);
    } catch (e) { console.log(`[DOWNLOAD] APK - FAILED:`, e.message); return ctx.reply(box('❌ APK FAILED', [`❌ ${e.message}`])); }
  }
});
module.exports = { dlBuffer, trySendVideo, trySendAudio, getUrlFromCtx };
