const axios = require('axios');
const { cmd } = require('../lib/registry');
const FOOT = `\n\n> *🤖Powered by 🔥POUNDZ-MD 🔥*`;
const clean = (s) => String(s || 'file').replace(/[\\/:*?"<>|]/g, '').slice(0, 60) || 'file';
const fmtSize = (b) => !b ? 'N/A' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : (b / 1024).toFixed(0) + ' KB';
const fmtDur = (s) => { if (!s) return 'N/A'; s = Number(s); if (isNaN(s)) return String(s); const m = Math.floor(s / 60), sec = Math.floor(s % 60); return `${m}:${String(sec).padStart(2, '0')}`; };
const getText = (ctx) => (ctx.text || (ctx.args ? ctx.args.join(' ').trim() : '') || '').trim();
const getJid = (ctx) => ctx.from || ctx.mek?.key?.remoteJid;
async function buf(u) { try { const { data } = await axios.get(u, { responseType: 'arraybuffer', timeout: 120000, headers: { 'User-Agent': 'Mozilla/5.0' } }); return Buffer.from(data); } catch { return null; } }
async function getJson(u, timeout = 20000) { try { const { data } = await axios.get(u, { timeout, headers: { 'User-Agent': 'Mozilla/5.0' } }); return data; } catch { return null; } }
async function getYt(q) {
  let d = await getJson(`https://api.vreden.my.id/api/ytsearch?query=${encodeURIComponent(q)}`);
  let v = d?.result?.[0] || d?.data?.[0] || null;
  if (v) return { title: v.title, url: v.url || v.link, channel: v.channel || v.author?.name || v.author || 'Unknown', duration: v.duration?.timestamp || v.duration || v.length, views: v.views || v.viewCount || '', thumbnail: v.thumbnail || v.thumb || v.image };
  d = await getJson(`https://apis.davidcyriltech.my.id/search/youtube?query=${encodeURIComponent(q)}`);
  v = d?.result?.[0] || null;
  if (v) return { title: v.title, url: v.url, channel: v.author || 'Unknown', duration: v.duration, views: v.views || '', thumbnail: v.thumbnail };
  return null;
}
async function getYtMp3(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp3?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  return { dl: null };
}
async function getYtMp4(url) {
  let d = await getJson(`https://api.vreden.my.id/api/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  let dl = d?.result?.download?.url || d?.result?.url || d?.result?.downloadUrl || null;
  if (dl) return { dl };
  d = await getJson(`https://apis.davidcyriltech.my.id/download/ytmp4?url=${encodeURIComponent(url)}`, 40000);
  dl = d?.result?.download_url || d?.result?.url || null;
  if (dl) return { dl };
  return { dl: null };
}

// 1. PLAY
cmd({ pattern: 'play', alias: ['song', 'mp3'], desc: 'Play audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me a song name, senpai\nUsage: .play Faded${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... let me find that banger for you 🔥${FOOT}`);
    const v = await getYt(text); if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found, senpai. Try another name${FOOT}`);
    const { dl } = await getYtMp3(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYamete... link failed\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 minute, ne?${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty, baka!${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*SUGOI! CAUGHT THIS BANGER!* 🔥\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nArigato, senpai! Enjoy it 😤🎶${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅✨\n\nDone, senpai! Sugoi banger 😤${FOOT}`);
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply(`*POUNDZ-MD* 😭\n\nGomen, senpai... it failed. Try again${FOOT}`); }
});

// 2. VIDEO
cmd({ pattern: 'video', alias: ['mp4', 'ytv'], desc: 'Video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me a video name\nUsage: .video Faded${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... searching video 🔥${FOOT}`);
    const v = await getYt(text); if (!v?.url) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found${FOOT}`);
    const { dl } = await getYtMp4(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo link failed\n🎬 *${v.title}*\n🔗 ${v.url}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty, baka!${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS VIDEO!* 🔥\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nKawaii video, ne? 😤${FOOT}`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅✨\n\nDone, senpai!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed. Try again${FOOT}`); }
});

// 3. FACEBOOK AUDIO
cmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .facebook <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... downloading FB audio 🔥${FOOT}`);
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || d?.result?.audio || null; let title = d?.result?.title || 'Facebook Audio';
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public, senpai${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB AUDIO!* 🔥\n\n📘 *${title}*\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 4. FB VIDEO
cmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .fb <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... FB video loading 🔥${FOOT}`);
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB VIDEO!* 🔥\n\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nSugoi catch 😤${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 5. TIKTOK AUDIO
cmd({ pattern: 'tiktok', desc: 'TikTok audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .tiktok <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... let me jack that TikTok audio 🔥${FOOT}`);
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.music || data.play || null;
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNani?! TikTok failed. Link must be public${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK AUDIO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Audio')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | 💬 ${data.comment_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nBaka, you thought it could hide? 😂✨${FOOT}`;
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3', caption: details }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 6. TT VIDEO
cmd({ pattern: 'tt', desc: 'TikTok video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .tt <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok video loading 🔥${FOOT}`);
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.play || data.wmplay || null;
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNani?! TikTok failed${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK VIDEO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | ▶️ ${data.play_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}`;
    await conn.sendMessage(jid, { video: f, caption: details }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 7. IG AUDIO
cmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .ig <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG audio 🔥${FOOT}`);
    let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! IG failed. Account must be public${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS IG AUDIO!* 🔥\n\n📸 Instagram Audio\n💾 ${fmtSize(f.length)}\n🔗 ${text}${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 8. INSTA VIDEO
cmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .insta <link>${FOOT}`);
  try {
    await reply(`*POUNDZ-MD* 👀\n\nChotto matte... IG video 🔥${FOOT}`);
    let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! IG failed${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS IG VIDEO!* 🔥\n\n📸 Instagram Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nKawaii, ne? ✨${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 9. APK
cmd({ pattern: 'apk', desc: 'APK details', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give me app name\nUsage: .apk whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; if (!r) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found, senpai${FOOT}`);
    reply(`*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version: ${r.version || 'N/A'}\n💾 Size: ${r.size || 'N/A'}\n⭐ Rating: ${r.rating || 'N/A'}\n📝 ${r.description ? r.description.slice(0, 200) : ''}\n\n🔗 Download: ${r.download || r.url || ''}\nUse .apkdl ${text} for file, ne?${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 10. APKDL
cmd({ pattern: 'apkdl', desc: 'APK file', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .apkdl whatsapp${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/apk?query=${encodeURIComponent(text)}`);
    const r = d?.result || null; const dl = r?.download || r?.url || null; if (!dl) return reply(`*POUNDZ-MD* 😭\n\nNo file found. Use .apk ${text}${FOOT}`);
    const f = await buf(dl); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty. Use .apk ${text}${FOOT}`);
    if (f.length > 90 * 1024 * 1024) return reply(`*POUNDZ-MD* 😭\n\nFile too big (${fmtSize(f.length)}), senpai\nLink: ${dl}${FOOT}`);
    await conn.sendMessage(jid, { document: f, mimetype: 'application/vnd.android.package-archive', fileName: `${r.name || text}.apk`, caption: `*POUNDZ-MD* ✨\n📱 *${r.name || text}*\n📦 Version ${r.version || ''} | 💾 ${fmtSize(f.length)}\n\nSugoi! Enjoy, senpai 😤${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nFile too big. Use .apk ${text}${FOOT}`); }
});

// 11. MOVIE
cmd({ pattern: 'movie', desc: 'Movie details', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nBaka! Give movie name\nUsage: .movie Avengers${FOOT}`);
  try {
    const d = await getJson(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=1`);
    const m = d?.data?.movies?.[0]; if (!m) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found${FOOT}`);
    reply(`*POUNDZ-MD* ✨\n🎬 *${m.title} (${m.year})*\n⭐ Rating: ${m.rating}/10 | ⏱ ${m.runtime} mins\n🎭 ${(m.genres || []).join(', ')}\n🌍 ${m.language} | 📅 ${m.date_uploaded || ''}\n\n📝 ${String(m.summary || '').slice(0, 400)}\n\n🔗 https://yts.mx/movies/${m.slug}\n📥 ${(m.torrents || []).map(t => `${t.quality} (${t.size})`).join(' | ')}${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 12. YTS
cmd({ pattern: 'yts', desc: 'YTS list', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .yts Avengers${FOOT}`);
  try {
    const d = await getJson(`https://yts.mx/api/v2/list_movies.json?query_term=${encodeURIComponent(text)}&limit=3`);
    const ms = d?.data?.movies || []; if (!ms.length) return reply(`*POUNDZ-MD* 😭\n\nNani?! Not found${FOOT}`);
    reply(ms.map(m => `🎬 *${m.title} (${m.year})* ⭐${m.rating} | ${m.runtime} mins\n🎭 ${(m.genres || []).join(', ')}\n🔗 https://yts.mx/movies/${m.slug}`).join('\n\n') + FOOT);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 13. PINDL
cmd({ pattern: 'pindl', desc: 'Pinterest', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .pindl <link>${FOOT}`);
  try {
    const d = await getJson(`https://api.vreden.my.id/api/pinterest?url=${encodeURIComponent(text)}`);
    const url = d?.result?.url || null; if (!url) return reply(`*POUNDZ-MD* 😭\n\nNani?! Failed${FOOT}`);
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nFile is empty${FOOT}`);
    await conn.sendMessage(jid, { image: f, caption: `*POUNDZ-MD* ✨\n📌 Pinterest\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nKawaii, ne? ✨${FOOT}` }, { quoted: mek });
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 14. SURAH
cmd({ pattern: 'surah', desc: 'Quran', category: 'download' }, async (ctx) => {
  const { reply } = ctx; const text = getText(ctx); const n = text || '1';
  try {
    const d = await getJson(`https://api.alquran.cloud/v1/surah/${n}`);
    const s = d?.data; if (!s) return reply(`*POUNDZ-MD* ✨\n\nUse .surah 1 to 114, senpai${FOOT}`);
    reply(`*POUNDZ-MD* ✨\n🕌 *${s.englishName} (${s.name})*\n📖 Meaning: ${s.englishNameTranslation}\n📍 ${s.revelationType} | Ayahs: ${s.numberOfAyahs}\n\nFirst Ayah:\n${s.ayahs?.[0]?.text || ''}${FOOT}`);
  } catch { reply(`*POUNDZ-MD* ✨\n\nUse .surah 1 to 114, senpai${FOOT}`); }
});

// 15. TTS
cmd({ pattern: 'tts', desc: 'Text to speech', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const args = ctx.args || []; const lang = args[0] || 'en'; const q = args.slice(1).join(' ') || getText(ctx);
  if (!q || q === lang) return reply(`*POUNDZ-MD* ✨\n\nUsage: .tts en Hello, senpai${FOOT}`);
  try {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(q)}&tl=${lang}&client=tw-ob`;
    const f = await buf(url); if (!f) return reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`);
    await conn.sendMessage(getJid(ctx), { audio: f, mimetype: 'audio/mp4' }, { quoted: mek });
    await reply(`*POUNDZ-MD* ✅ Done, senpai!${FOOT}`);
  } catch { reply(`*POUNDZ-MD* 😭\n\nGomen, it failed${FOOT}`); }
});

// 16. GITCLONE - FIXED ✅
cmd({ pattern: 'gitclone', desc: 'Github zip', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply(`*POUNDZ-MD* ✨\n\nUsage: .gitclone https://github.com/user/repo${FOOT}`);
  try {
