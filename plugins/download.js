const axios = require('axios');
const { cmd } = require('../lib/registry');
const BRAND = '🦋POUNDZ-MD';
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
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Give me a song name, senpai\nUsage: .play Faded');
  try {
    await reply('*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... let me find that banger for you 🔥');
    const v = await getYt(text); if (!v?.url) return reply('*POUNDZ-MD* 😭\n\nNani?! Not found, senpai. Try another name');
    const { dl } = await getYtMp3(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nYamete... link failed\n🎬 *${v.title}*\n🔗 ${v.url}\nTry again in 1 minute, ne?`);
    const f = await buf(dl); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty, baka!');
    const details = `*POUNDZ-MD* 🔥✨\n*SUGOI! CAUGHT THIS BANGER!* 🔥\n\n🎵 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nArigato, senpai! Enjoy it 😤🎶`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3`, caption: details }, { quoted: mek });
    await conn.sendMessage(jid, { audio: f, mimetype: 'audio/mpeg', fileName: `${clean(v.title)}.mp3` }, { quoted: mek });
    await reply('*POUNDZ-MD* ✅✨\n\nDone, senpai! Sugoi banger 😤');
  } catch (e) { console.log('[POUNDZ] play error:', e.message); reply('*POUNDZ-MD* 😭\n\nGomen, senpai... it failed. Try again'); }
});

// 2. VIDEO
cmd({ pattern: 'video', alias: ['mp4', 'ytv', 'movie'], desc: 'Video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Give me a video name\nUsage: .video Faded');
  try {
    await reply('*POUNDZ-MD* 👀✨\n\nChotto matte, senpai... searching video 🔥');
    const v = await getYt(text); if (!v?.url) return reply('*POUNDZ-MD* 😭\n\nNani?! Not found');
    const { dl } = await getYtMp4(v.url);
    if (!dl) return reply(`*POUNDZ-MD* 😭\n\nVideo link failed\n🎬 *${v.title}*\n🔗 ${v.url}`);
    const f = await buf(dl); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty, baka!');
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS VIDEO!* 🔥\n\n🎬 *${clean(v.title)}*\n👤 ${v.channel}\n⏱ ${fmtDur(v.duration)} | 👁 ${v.views || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${v.url}\n\nKawaii video, ne? 😤`;
    if (f.length > 90 * 1024 * 1024) { await conn.sendMessage(jid, { text: details + `\n\n📥 Download: ${dl}` }, { quoted: mek }); return; }
    if (v.thumbnail) { const thumb = await buf(v.thumbnail); if (thumb) await conn.sendMessage(jid, { image: thumb, caption: details }, { quoted: mek }); else await conn.sendMessage(jid, { text: details }, { quoted: mek }); }
    else await conn.sendMessage(jid, { text: details }, { quoted: mek });
    await conn.sendMessage(jid, { video: f, caption: details, fileName: `${clean(v.title)}.mp4` }, { quoted: mek });
    await reply('*POUNDZ-MD* ✅✨\n\nDone, senpai!');
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed. Try again'); }
});

// 3. FACEBOOK AUDIO
cmd({ pattern: 'facebook', desc: 'Facebook audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .facebook <link>');
  try {
    await reply('*POUNDZ-MD* 👀\n\nChotto matte... downloading FB audio 🔥');
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || d?.result?.audio || null; let title = d?.result?.title || 'Facebook Audio';
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public, senpai');
    const f = await buf(url); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty');
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Facebook-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB AUDIO!* 🔥\n\n📘 *${title}*\n💾 ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed'); }
});

// 4. FB VIDEO
cmd({ pattern: 'fb', desc: 'Facebook video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .fb <link>');
  try {
    await reply('*POUNDZ-MD* 👀\n\nChotto matte... FB video loading 🔥');
    let d = await getJson(`https://api.vreden.my.id/api/fbdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/facebook?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('*POUNDZ-MD* 😭\n\nNani?! FB failed. Link must be public');
    const f = await buf(url); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty');
    await conn.sendMessage(jid, { video: f, caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS FB VIDEO!* 🔥\n\n📘 Facebook Video\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nSugoi catch 😤` }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed'); }
});

// 5. TIKTOK AUDIO
cmd({ pattern: 'tiktok', desc: 'TikTok audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Drop link, senpai\nUsage: .tiktok <link>');
  try {
    await reply('*POUNDZ-MD* 👀✨\n\nChotto matte... let me jack that TikTok audio 🔥');
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.music || data.play || null;
    if (!dl) return reply('*POUNDZ-MD* 😭\n\nNani?! TikTok failed. Link must be public');
    const f = await buf(dl); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty');
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK AUDIO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Audio')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | 💬 ${data.comment_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}\n\nBaka, you thought it could hide? 😂✨`;
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'TikTok-Audio.mp3', caption: details }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed'); }
});

// 6. TT VIDEO
cmd({ pattern: 'tt', desc: 'TikTok video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .tt <link>');
  try {
    await reply('*POUNDZ-MD* 👀✨\n\nChotto matte... TikTok video loading 🔥');
    const a = await getJson(`https://tikwm.com/api/?url=${encodeURIComponent(text)}`, 25000);
    const data = a?.data || {}; const dl = data.play || data.wmplay || null;
    if (!dl) return reply('*POUNDZ-MD* 😭\n\nNani?! TikTok failed');
    const f = await buf(dl); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty');
    const details = `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS TIKTOK VIDEO!* 🔥\n\n🎵 *${clean(data.title || 'TikTok Video')}*\n👤 @${data.author?.unique_id || data.author?.nickname || 'Unknown'}\n❤️ ${data.digg_count || 'N/A'} | ▶️ ${data.play_count || 'N/A'}\n💾 ${fmtSize(f.length)}\n🔗 ${text}`;
    await conn.sendMessage(jid, { video: f, caption: details }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed'); }
});

// 7. IG AUDIO
cmd({ pattern: 'ig', desc: 'Instagram audio', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\nBaka! Drop link\nUsage: .ig <link>');
  try {
    await reply('*POUNDZ-MD* 👀\n\nChotto matte... IG audio 🔥');
    let d = await getJson(`https://api.vreden.my.id/api/igdownload?url=${encodeURIComponent(text)}`, 25000);
    let url = d?.result?.[0]?.url || d?.result?.url || null;
    if (!url) { d = await getJson(`https://apis.davidcyriltech.my.id/download/instagram?url=${encodeURIComponent(text)}`, 25000); url = d?.result?.download_url || d?.result?.url || null; }
    if (!url) return reply('*POUNDZ-MD* 😭\n\nNani?! IG failed. Account must be public');
    const f = await buf(url); if (!f) return reply('*POUNDZ-MD* 😭\n\nFile is empty');
    await conn.sendMessage(jid, { document: f, mimetype: 'audio/mpeg', fileName: 'Instagram-Audio.mp3', caption: `*POUNDZ-MD* 🔥✨\n*NANI?! CAUGHT THIS IG AUDIO!* 🔥\n\n📸 Instagram Audio\n💾 ${fmtSize(f.length)}\n🔗 ${text}` }, { quoted: mek });
  } catch { reply('*POUNDZ-MD* 😭\n\nGomen, it failed'); }
});

// 8. INSTA VIDEO
cmd({ pattern: 'insta', desc: 'Instagram video', category: 'download' }, async (ctx) => {
  const { conn, mek, reply } = ctx; const text = getText(ctx); const jid = getJid(ctx);
  if (!text) return reply('*POUNDZ-MD* ✨\n\n
