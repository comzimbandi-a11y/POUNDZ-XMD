// plugins/download/download.js - POUNDZ-MD - KHAN FIRST - FIXED - Sends file, not link
const axios = require('axios');
const registry = require('../../lib/registry');
const { extractUrl } = require('../../lib/utils');
const { api } = require('../../lib/api');

const FOOT = `\n\n> *🦋 𝙿𝙾𝚄𝙽𝙳𝚉-𝙼𝙳 𝚃𝙴𝙲𝙷 𝚂𝚄𝙿𝙿𝙾𝚁𝚃 🦋*\n> *📢 Channel: https://whatsapp.com/channel/0029VbEMhNYDOQITJQow2r2t*`;
const box = (t, lines) => `╭━━━〔 ${t} 〕━━━┈⊷\n${lines.map(l => `┃ ${l}`).join('\n')}\n╰━━━━━━━━━━━━━━━┈⊷${FOOT}`;

// ✅ Download buffer with proper headers - TikTok / YT need UA + Referer
async function dlBuffer(url) {
  if (!url) throw new Error('No URL');
  try { if (url.includes('%3A')) url = decodeURIComponent(url); } catch {}
  const res = await axios.get(url, {
    responseType: 'arraybuffer',
    timeout: 90000,
    maxContentLength: Infinity,
    maxBodyLength: Infinity,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Referer': 'https://www.tiktok.com/',
      'Accept': '*/*',
    },
    maxRedirects: 5,
  });
  if (!res.data || res.data.length < 1000) throw new Error('Empty file from CDN');
  return Buffer.from(res.data);
}

async function trySendVideo(ctx, videoUrl, caption) {
  const { conn, from, mek } = ctx;
  const buf = await dlBuffer(videoUrl);
  try {
    await conn.sendMessage(from, { video: buf, caption, mimetype: 'video/mp4' }, { quoted: mek });
  } catch (e) {
    console.log('[POUNDZ] Send as video failed, trying document:', e.message);
    await conn.sendMessage(from, { document: buf, fileName: 'poundz-video.mp4', caption, mimetype: 'video/mp4' }, { quoted: mek });
  }
  return true;
}

async function trySendAudio(ctx, audioUrl, caption) {
  const { conn, from, mek } = ctx;
  const buf = await dlBuffer(audioUrl);
  try {
    await conn.sendMessage(from, { audio: buf, mimetype: 'audio/mpeg', ptt: false }, { quoted: mek });
    if (caption) await ctx.reply(caption);
  } catch (e) {
    await conn.sendMessage(from, { document: buf, fileName: 'poundz-audio.mp3', caption, mimetype: 'audio/mpeg' }, { quoted: mek });
  }
  return true;
}

// ============ TIKTOK ============
registry.command({
  name: 'tiktok', aliases: ['tt', 'tiktokdl'],
  desc: 'Download TikTok video (no watermark)',
  async run(ctx) {
    const { reply, text } = ctx;
    const url = extractUrl(text) || text.trim();
    if (!url || !url.includes('tiktok')) return reply(box('🎵 TIKTOK', [`❌ Send TikTok link.`, `📌 Ex: .tiktok https://vt.tiktok.com/xxx/`]));
    await reply(box('🎵 TIKTOK', [`⏳ Downloading... please wait.`]));
    try {
      const d = await api('tiktok', { url });
      const video = d.video || d.download || d.url || d.play || d.wmplay || d.nowm;
      const author = d.author || d.nickname || 'TikTok';
      const title = d.title || d.desc || '';
      const caption = box('🎵 TIKTOK', [`👤 ${author}`, title ? `📝 ${String(title).slice(0, 100)}` : '', `📡 API: ${d._api || 'KHAN'}`]);
      if (!video) throw new Error('No video URL from API');
      await trySendVideo(ctx, video, caption);
    } catch (e) {
      console.log('[POUNDZ] TikTok failed:', e.message);
      return reply(box('❌ TIKTOK FAILED', [`❌ ${e.message}`, `🔁 Try again or try another link.`, `📌 Link may be private / deleted.`]));
    }
  }
});

// ============ PLAY / YTMP3 ============
registry.command({
  name: 'play', aliases: ['song', 'mp3', 'ytmp3'],
  desc: 'Download song from YouTube',
  async run(ctx) {
    const { reply, text } = ctx;
    if (!text) return reply(box('🎵 PLAY', [`❌ Send song name.`, `📌 Ex: .play Faded Alan Walker`]));
    await reply(box('🎵 PLAY', [`⏳ Searching "${text}"...`]));
    try {
      const d = await api('play', { q: text });
      const audio = d.audio || d.url || d.download;
      const title = d.title || text;
      const caption = box('🎵 PLAY', [`🎵 ${title}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]);
      if (!audio) throw new Error('No audio URL');
      await trySendAudio(ctx, audio, caption);
    } catch (e) {
      console.log('[POUNDZ] Play failed:', e.message);
      return reply(box('❌ PLAY FAILED', [`❌ ${e.message}`, `🔁 Try again with different song name.`]));
    }
  }
});

// ============ VIDEO / YTMP4 ============
registry.command({
  name: 'video', aliases: ['mp4', 'ytv', 'ytmp4'],
  desc: 'Download YouTube video',
  async run(ctx) {
    const { reply, text } = ctx;
    if (!text) return reply(box('🎬 VIDEO', [`❌ Send video name or YT link.`, `📌 Ex: .video Faded Alan Walker`]));
    await reply(box('🎬 VIDEO', [`⏳ Downloading "${text}"...`]));
    try {
      const d = await api('video', { q: text });
      const video = d.video || d.url || d.download;
      const caption = box('🎬 VIDEO', [`🎬 ${d.title || text}`, d.duration ? `⏱️ ${d.duration}` : '', `📡 API: ${d._api || 'KHAN'}`]);
      if (!video) throw new Error('No video URL');
      await trySendVideo(ctx, video, caption);
    } catch (e) {
      console.log('[POUNDZ] Video failed:', e.message);
      return reply(box('❌ VIDEO FAILED', [`❌ ${e.message}`, `🔁 Try .play for audio version.`]));
    }
  }
});

// ============ FB / IG / X ============
registry.command({
  name: 'fb', aliases: ['facebook'],
  desc: 'Download Facebook video',
  async run(ctx) {
    const { reply, text } = ctx;
    const url = extractUrl(text);
    if (!url) return reply(box('📘 FB', [`❌ Send FB video link.`]));
    await reply(box('📘 FB', [`⏳ Downloading...`]));
    try {
      const d = await api('fb', { url });
      const video = d.video || d.url || d.download;
      if (!video) throw new Error('No video URL');
      await trySendVideo(ctx, video, box('📘 FB', [`📡 API: ${d._api || 'KHAN'}`]));
    } catch (e) { return reply(box('❌ FB FAILED', [`❌ ${e.message}`])); }
  }
});

registry.command({
  name: 'ig', aliases: ['insta', 'instagram'],
  desc: 'Download Instagram reel/post',
  async run(ctx) {
    const { reply, text } = ctx;
    const url = extractUrl(text);
    if (!url) return reply(box('📸 IG', [`❌ Send IG link.`]));
    await reply(box('📸 IG', [`⏳ Downloading...`]));
    try {
      const d = await api('ig', { url });
      const video = d.video || d.url || d.download;
      const image = d.image || d.thumbnail;
      if (video) return await trySendVideo(ctx, video, box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]));
      if (image) {
        const buf = await dlBuffer(image);
        return await ctx.conn.sendMessage(ctx.from, { image: buf, caption: box('📸 IG', [`📡 API: ${d._api || 'KHAN'}`]) }, { quoted: ctx.mek });
      }
      throw new Error('No media URL');
    } catch (e) { return reply(box('❌ IG FAILED', [`❌ ${e.message}`])); }
  }
});

registry.command({
  name: 'x', aliases: ['twitter'],
  desc: 'Download X / Twitter video',
  async run(ctx) {
    const { reply, text } = ctx;
    const url = extractUrl(text);
    if (!url) return reply(box('🐦 X', [`❌ Send X link.`]));
    await reply(box('🐦 X', [`⏳ Downloading...`]));
    try {
      const d = await api('x', { url });
      const video = d.video || d.url || d.download;
      if (!video) throw new Error('No video URL');
      await trySendVideo(ctx, video, box('🐦 X', [`📡 API: ${d._api || 'KHAN'}`]));
    } catch (e) { return reply(box('❌ X FAILED', [`❌ ${e.message}`])); }
  }
});

// ============ APK ============
registry.command({
  name: 'apk', aliases: ['app', 'playstore', 'apkdl'],
  desc: 'Download APK',
  async run(ctx) {
    const { reply, text } = ctx;
    if (!text) return reply(box('📦 APK', [`❌ Send app name.`, `📌 Ex: .apk WhatsApp`]));
    await reply(box('📦 APK', [`⏳ Searching "${text}"...`]));
    try {
      const d = await api('apk', { q: text });
      const dl = d.download || d.url || d.apk;
      if (!dl) throw new Error('No APK URL');
      const buf = await dlBuffer(dl);
      await ctx.conn.sendMessage(ctx.from, { document: buf, fileName: `${(d.name || text).replace(/[^a-z0-9]/gi, '_')}.apk`, caption: box('📦 APK', [`📦 ${d.name || text}`, d.version ? `🔢 v${d.version}` : '', `📡 API: ${d._api || 'KHAN'}`]), mimetype: 'application/vnd.android.package-archive' }, { quoted: ctx.mek });
    } catch (e) { return reply(box('❌ APK FAILED', [`❌ ${e.message}`])); }
  }
});

module.exports = { dlBuffer, trySendVideo, trySendAudio };
