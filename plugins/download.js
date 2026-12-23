const axios = require('axios');
const { cmd } = require('../lib/registry');

const BRAND = '🦋POUNDZ-MD';
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;

async function buf(u) {
  try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 120000, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; }
}
async function getJson(u, timeout = 20000) {
  try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch { return null; }
}

// ===== YOUTUBE SEARCH - 2 fallbacks =====
async function getYt(q) {
  let d = await getJson(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`);
  let v = d?.result?.[0] || d?.data?.[0] || null;
  if (v) return { title: v.title, url: v.url || v.link, channel: v.channel || v.author?.name || v.author || 'Unknown', duration: v.duration?.timestamp || v.duration || v.length, views: v.views || v.viewCount || '', thumbnail: v.thumbnail || v.thumb || v.image };
  d = await getJson(`https://apis.davidcyriltech.my.id/search/youtube?query=${encodeURIComponent(q)}`);
  v = d?.result?.[0] || null;
  if (v) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration, views: v.views || '', thumbnail: v.thumbnail };
  return null;
}
// ===== YT MP3 - 3 fallbacks =====
async function getYtMp3(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  let meta = d?.result || {};
  if (dl) return { dl, meta };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null; meta = d?.result || {};
  if (dl) return { dl, meta };
  d = await getJson(`https://api.savetube.me/download?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.download || null;
  if (dl) return { dl, meta: {} };
  return { dl: null, meta: {} };
}
async function getYtMp4(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  let meta = d?.result || {};
  if (dl) return { dl, meta };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null; meta = d?.result || {};
  if (dl) return { dl, meta };
  return { dl: null, meta: {} };
}
async function sendDetails(conn, jid, mek, title, extra) {
  try { await conn.sendMessage(jid, { text: `*${BRAND}*\n${title}\n${extra}` }, { quoted: mek }); } catch {}
}

// 1 PLAY - WITH DOC - Display + Document + Audio - IN ORDER
cmd({ pattern: 'play', alias: ['song', 'mp3'], desc: 'Play audio + details + doc', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .play Faded');
  try {
    await reply('🎵 Searching...');
    const v = await getYt(text); if (!v?.url) return reply('❌ Not found - try another name');
    const { dl } = await getYtMp3(v.url);
    if (!dl) return reply(`❌ Download link failed\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 min`);
    const f = await buf(dl); if (!f) return reply('❌ Empty file');
    const details = `🎵 *${clean(v.title)}*\n👤 Channel: ${v.channel}\n⏱ Duration: ${fmtDur(v.duration)}\n👁 Views: ${v.views || 'N/A'}\n💾 Size: ${fmtSize(f.length)}\n🔗 ${v.url}`;
    if (f.length > 90 * 1024 * 1024) { await sendDetails(conn, jid, mek, '🎵 AUDIO TOO BIG - LINK:', details + `\n\n📥 Download: ${dl}`); return; }
    // 1. DISPLAY
    if (v.thumbnail) {
      const thumb = await buf(v.thumbnail);
      if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek });
      else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    } else {
      await conn.sendMessage(jid, { text: details }, { quoted: mek });
    }
    // 2. DOCUMENT - PLAY MUST HAVE DOC
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    // 3. AUDIO - plays directly
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3` }, { quoted: mek });
    await reply('✅ Done: ' + clean(v.title));
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply('❌ Failed - try again'); }
});

// 2 VIDEO - NO DOCUMENT - Display + Video ONLY
cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'movie'], desc: 'Video + details - NO doc', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .video Faded');
  try {
    await reply('🎬 Searching...');
    const v = await getYt(text); if (!v?.url) return reply('❌ Not found');
    const { dl } = await getYtMp4(v.url);
    if (!dl) return reply(`❌ Video link failed\n🎬 *${v.title}*\n🔗 ${v.url}`);
    const f = await buf(dl); if (!f) return reply('❌ Empty file');
    const details = `🎬 *${clean(v.title)}*\n👤 Channel: ${v.channel}\n⏱ Duration: ${fmtDur(v.duration)}\n👁 Views: ${v.views || 'N/A'}\n💾 Size: ${fmtSize(f.length)}\n🔗 ${v.url}`;
    if (f.length > 90 * 1024 * 1024) { await sendDetails(conn, jid, mek, '🎬 VIDEO TOO BIG - LINK:', details + `\n\n📥 Download: ${dl}`); return; }
    // 1. DISPLAY
    if (v.thumbnail) {
      const thumb = await buf(v.thumbnail);
      if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek });
      else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    } else {
      await conn.sendMessage(jid, { text: details }, { quoted: mek });
    }
    // 2. VIDEO ONLY - NO DOCUMENT
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply('✅ Done: ' + clean(v.title));
  } catch (e) { reply('❌ Failed'); }
});

// 3 FACEBOOK audio + details - DOC
cmd({ pattern: 'facebook', desc: 'FB audio + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .facebook <link>');
  try {
    await reply('📘 Downloading FB...');
    let url = null, title = 'FB Audio';
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    url = d?.result?.[0]?.url || d?.result?.url || d?.result?.audio || null; title = d?.result?.title || title;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('❌ FB failed - make sure link is public');
    const f = await buf(url); if (!f) return reply('❌ Empty');
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `FB-Audio.mp3`, caption: `*${BRAND}*\n📘 *${title}*\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 4 FB video + details - VIDEO ONLY
cmd({ pattern: 'fb', desc: 'FB video + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .fb <link>');
  try {
    await reply('📘 Downloading FB video...');
    let url = null;
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('❌ FB failed - link must be public');
    const f = await buf(url); if (!f) return reply('❌ Empty');
    await conn.sendMessage(jid, { video: f, caption: `*${BRAND}*\n📘 FB Video\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 5 TIKTOK audio + details - DOC
cmd({ pattern: 'tiktok', desc: 'TikTok audio + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .tiktok <link>');
  try {
    await reply('🎵 Downloading TikTok audio...');
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.music || data.play || null;
    if (!dl) return reply('❌ TikTok failed - link must be public');
    const f = await buf(dl); if (!f) return reply('❌ Empty');
    const details = `*${BRAND}*\n🎵 *${clean(data.title || 'TikTok Audio')}*\n👤 Author: @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ Likes: ${data.digg_count || 'N/A'} | 💬 ${data.comment_count || 'N/A'}\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}`;
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `TikTok-Audio.mp3`, caption: details }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 6 TT video + details - VIDEO ONLY
cmd({ pattern: 'tt', desc: 'TikTok video + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .tt <link>');
  try {
    await reply('🎵 Downloading TikTok...');
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.play || data.wmplay || null;
    if (!dl) return reply('❌ TikTok failed - link must be public');
    const f = await buf(dl); if (!f) return reply('❌ Empty');
    const details = `*${BRAND}*\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 Author: @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ Likes: ${data.digg_count || 'N/A'} | ▶️ Plays: ${data.play_count || 'N/A'} | 💬 ${data.comment_count || 'N/A'}\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}`;
    await conn.sendMessage(jid, { video: f, caption: details }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 7 IG audio + details - DOC
cmd({ pattern: 'ig', desc: 'IG audio + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .ig <link>');
  try {
    await reply('📸 Downloading IG audio...');
    let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('❌ IG failed - account must be public');
    const f = await buf(url); if (!f) return reply('❌ Empty');
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `IG-Audio.mp3`, caption: `*${BRAND}*\n📸 IG Audio\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 8 INSTA video + details - VIDEO ONLY
cmd({ pattern: 'insta', desc: 'IG video + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .insta <link>');
  try {
    await reply('📸 Downloading IG...');
    let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('❌ IG failed - account must be public');
    const f = await buf(url); if (!f) return reply('❌ Empty');
    await conn.sendMessage(jid, { video: f, caption: `*${BRAND}*\n📸 IG Video\n💾 Size: ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 9 APK + details
cmd({ pattern: 'apk', desc: 'APK details + link', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .apk whatsapp');
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; if (!r) return reply('❌ Not found');
    reply(`📱 *${r.name || text}*\n📦 Version: ${r.version || 'N/A'}\n💾 Size: ${r.size || 'N/A'}\n⭐ Rating: ${r.rating || 'N/A'}\n📝 ${r.description ? r.description.slice(0, 200) : ''}\n\n🔗 Download: ${r.download || r.url || ''}\nUse .apkdl ${text} for file`);
  } catch { reply('❌ Failed'); }
});

// 10 APKDL - DOC
cmd({ pattern: 'apkdl', desc: 'APK file', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .apkdl whatsapp');
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; const dl = r?.download || r?.url || null; if (!dl) return reply('❌ No file. Use .apk ' + text);
    const f = await buf(dl); if (!f) return reply('❌ Empty. Use .apk ' + text);
    if (f.length > 90 * 1024 * 1024) return reply(`📱 *${r.name}*\nToo big (${fmtSize(f.length)}) - use link:\n${dl}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${r.name || text}.apk`, caption: `*${BRAND}*\n📱 *${r.name || text}*\n📦 v${r.version || ''} | 💾 ${fmtSize(f.length)}` }, { quoted: mek });
  } catch { reply('❌ Too big. Use .apk ' + text); }
});

// 11 MOVIE + full details
cmd({ pattern: 'movie', desc: 'Movie + full details', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .movie Avengers');
  try {
    const d = await getJson(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=1`);
    const m = d?.data?.movies?.[0]; if (!m) return reply('❌ Not found');
    reply(`🎬 *${m.title} (${m.year})*\n⭐ Rating: ${m.rating}/10 | ⏱ Runtime: ${m.runtime} min\n🎭 Genres: ${(m.genres || []).join(', ')}\n🌍 Language: ${m.language} | 📅 ${m.date_uploaded || ''}\n\n📝 ${String(m.summary || '').slice(0, 400)}\n\n🔗 https://yts.mx/movies/${m.slug}\n📥 Torrents: ${(m.torrents || []).map(t => `${t.quality} (${t.size})`).join(' | ')}`);
  } catch { reply('❌ Failed'); }
});

// 12 YTS
cmd({ pattern: 'yts', desc: 'YTS list + details', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .yts Avengers');
  try {
    const d = await getJson(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=3`);
    const ms = d?.data?.movies || []; if (!ms.length) return reply('❌ Not found');
    reply(ms.map(m => `🎬 *${m.title} (${m.year})* ⭐${m.rating} | ${m.runtime}min\n🎭 ${(m.genres || []).join(', ')}\n🔗 https://yts.mx/movies/${m.slug}`).join('\n\n'));
  } catch { reply('❌ Failed'); }
});

// 13 PINDL + details
cmd({ pattern: 'pindl', desc: 'Pinterest + details', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const text = getText(ctx);
  const jid = getJid(ctx);
  if (!text) return reply('Usage: .pindl <link>');
  try {
    const d = await getJson(`https://api.vreden.my.id/api/pinterest?url=${encodeURIComponent(text)}`);
    const url = d?.result?.url || null; if (!url) return reply('❌ Failed');
    const f = await buf(url); if (!f) return reply('❌ Empty');
    await conn.sendMessage(jid, { image: f, caption: `*${BRAND}*\n📌 Pinterest\n💾 ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 14 SURAH + details
cmd({ pattern: 'surah', desc: 'Quran + details', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  const n = text || '1';
  try {
    const d = await getJson(`https://api.alquran.cloud/v1/surah/${n}`);
    const s = d?.data; if (!s) return reply('❌ Use .surah 1-114');
    reply(`🕌 *${s.englishName} (${s.name})*\n📖 Meaning: ${s.englishNameTranslation}\n📍 Revelation: ${s.revelationType} | Ayahs: ${s.numberOfAyahs}\n\nFirst Ayah:\n${s.ayahs?.[0]?.text || ''}`);
  } catch { reply('❌ Use .surah 1-114'); }
});

// 15 TTS + details
cmd({ pattern: 'tts', desc: 'TTS', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx;
  const args = ctx.args || [];
  const lang = args[0] || 'en'; const q = args.slice(1).join(' ') || getText(ctx);
  if (!q || q === lang) return reply('Usage: .tts en Hello');
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`;
    const f = await buf(url); if (!f) return reply('❌ Failed');
    await conn.sendMessage(getJid(ctx), { audio: f, mimetype: 'audio/mp4' }, { quoted: mek });
  } catch { reply('❌ Failed'); }
});

// 16 GITCLONE + details
cmd({ pattern: 'gitclone', desc: 'Github zip + details', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .gitclone https://github.com/user/repo');
  const c = text.replace(/\/$/, '').replace('.git', '');
  const parts = c.split('/'); const user = parts[3] || '', repo = parts[4] || '';
  reply(`📦 *Git Clone - ${repo}*\n👤 User: ${user}\n🔗 Repo: ${c}\n📥 ZIP (main): ${c}/archive/refs/heads/main.zip\n📥 ZIP (master): ${c}/archive/refs/heads/master.zip\n💻 Clone: git clone ${c}.git`);
});

// 17 DL universal
cmd({ pattern: 'dl', desc: 'Universal', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .dl <link>');
  if (text.includes('tiktok')) return reply('Use .tt ' + text);
  if (text.includes('instagram')) return reply('Use .insta ' + text);
  if (text.includes('facebook') || text.includes('fb.watch')) return reply('Use .fb ' + text);
  if (text.includes('youtube') || text.includes('youtu.be')) return reply('Use .play ' + text);
  if (text.includes('twitter') || text.includes('x.com')) return reply('Use .twitter ' + text);
  reply('❌ Use TikTok / IG / FB / YT / X link');
});

// 18 SPOTIFY + details
cmd({ pattern: 'spotify', desc: 'Spotify details', category: 'download' }, async (ctx) => {
  const { reply } = ctx;
  const text = getText(ctx);
  if (!text) return reply('Usage: .spotify <link or name>');
  try {
    const d = await getJson(`https://api.vreden.my.id/api/spotify?url=${encodeURIComponent(text)}`);
    const r = d?.result || null;
    if (r?.title) return reply(`🎵 *${r.title}*\n👤 Artist: ${r.artist || 'N/A'}\n💿 Album: ${r.album || 'N/A'} | ⏱ ${fmtDur(r.duration)}\n🔗 ${r.url || text}\n\nSearch: https://open.spotify.com/search/${encodeURIComponent(text)}`);
    reply(`🎵 Spotify: ${text}\n🔗 https://open.sp
